import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
  getDoc,
  setDoc,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { EVALUATIONS_COLLECTION } from "./evaluations.types"
import { mapEvaluationsSnapshot } from "./evaluations.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

const buildPayload = (data = {}) => {
  const now = serverTimestamp()
  const evaluatedAt = data.evaluatedAt || now
  return {
    ...data,
    evaluatedAt,
    createdAt: now,
    updatedAt: now,
  }
}

const resolveObjectiveKey = (objective = {}) => {
  const key =
    objective.id
    || objective.objectiveId
    || objective.value
    || objective.key
    || "__default__"
  return String(key)
}

const resolveTopicKey = (topic = {}) => {
  const key =
    topic.topicKey
    || topic.key
    || topic.topicId
    || topic.id
    || topic.value
    || "__default__"
  return String(key)
}

const mergeAggregatedObjectives = (existing = [], incoming = []) => {
  const map = new Map()

  const upsertObjective = (source = {}) => {
    const key = resolveObjectiveKey(source)

    const base = map.get(key) || {
      ...source,
      id: source.id || source.objectiveId || key,
      objectiveId: source.objectiveId || source.id || key,
      topics: [],
    }

    const existingTopics = Array.isArray(base.topics) ? base.topics : []
    const topicsMap = new Map(existingTopics.map((topic) => [resolveTopicKey(topic), { ...topic }]))

    const sourceTopics = Array.isArray(source.topics) ? source.topics : []
    sourceTopics.forEach((topic) => {
      const topicKey = resolveTopicKey(topic)
      topicsMap.set(topicKey, {
        ...topic,
        id: topic.id || topic.topicId || topicKey,
        key: topic.key || topic.topicKey || topicKey,
      })
    })

    map.set(key, {
      ...base,
      ...source,
      id: source.id || base.id || key,
      objectiveId: source.objectiveId || base.objectiveId || key,
      topics: Array.from(topicsMap.values()),
    })
  }

  existing.forEach((objective) => upsertObjective(objective))
  incoming.forEach((objective) => upsertObjective(objective))

  return Array.from(map.values()).map((objective) => ({
    ...objective,
    topics: Array.isArray(objective.topics)
      ? objective.topics.map((topic) => ({
        ...topic,
        id: topic.id || topic.topicId || topic.key || resolveTopicKey(topic),
        key: topic.key || topic.topicKey || topic.id || resolveTopicKey(topic),
      }))
      : [],
  }))
}

const mergeAggregatedPayload = (existing = {}, incoming = {}) => {
  const mergedObjectives = mergeAggregatedObjectives(
    Array.isArray(existing.objectives) ? existing.objectives : [],
    Array.isArray(incoming.objectives) ? incoming.objectives : []
  )

  return {
    ...existing,
    ...incoming,
    objectives: mergedObjectives,
    evaluatedAt: incoming.evaluatedAt || existing.evaluatedAt,
  }
}

export const createEvaluationDoc = async ({ data }) => {
  const db = getDb()
  const colRef = collection(db, EVALUATIONS_COLLECTION)
  const docRef = await addDoc(colRef, buildPayload(data))
  return docRef.id
}

export const createEvaluationsBatchDoc = async ({ evaluations = [] }) => {
  if (!Array.isArray(evaluations) || evaluations.length === 0) return []

  const db = getDb()
  const colRef = collection(db, EVALUATIONS_COLLECTION)
  const createdIds = []

  const batch = writeBatch(db)

  await Promise.all(evaluations.map(async (data) => {
    const payload = buildPayload(data)
    const evaluationPeriodId = data.evaluationPeriodId || data.periodId || null
    const studentId = data.studentId || data.clientId || null

    let docRef

    if (evaluationPeriodId && studentId) {
      const compositeId = `${evaluationPeriodId}::${studentId}`
      docRef = doc(colRef, compositeId)
      const existingSnap = await getDoc(docRef)

      if (existingSnap.exists()) {
        const existingData = existingSnap.data() || {}
        const payloadCreatedAt = payload.createdAt
        const payloadWithoutTimestamps = { ...payload }
        delete payloadWithoutTimestamps.createdAt
        delete payloadWithoutTimestamps.updatedAt

        const mergedPayload = mergeAggregatedPayload(existingData, payloadWithoutTimestamps)

        batch.set(docRef, {
          ...mergedPayload,
          createdAt: existingData.createdAt || payloadCreatedAt,
          updatedAt: serverTimestamp(),
          isLatest: true,
        })
        createdIds.push(docRef.id)
        return
      }

      batch.set(docRef, {
        ...payload,
        isLatest: true,
      })
      createdIds.push(docRef.id)
      return
    }

    docRef = doc(colRef)
    batch.set(docRef, {
      ...payload,
      isLatest: true,
    })
    createdIds.push(docRef.id)
  }))

  await batch.commit()
  return createdIds
}

export const listenEvaluations = ({
  academyId,
  clientId,
  scheduleId,
  objectiveId,
  onData,
  onError,
}) => {
  const db = getDb()
  const filters = []

  if (academyId) filters.push(where("academyId", "==", academyId))
  if (clientId) filters.push(where("clientId", "==", clientId))
  if (scheduleId) filters.push(where("scheduleId", "==", scheduleId))
  // objectiveId filtering is handled client-side since documents agora
  // armazenam objetivos apenas dentro da estrutura aninhada.

  const q = query(
    collection(db, EVALUATIONS_COLLECTION),
    ...filters,
    orderBy("evaluatedAt", "desc")
  )

  return onSnapshot(
    q,
    (snapshot) => onData(mapEvaluationsSnapshot(snapshot)),
    (error) => {
      console.error("listenEvaluations", error)
      if (onError) onError(error)
    }
  )
}
