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

const buildPayload = (data = {}) => ({
  ...data,
  evaluatedAt: data.evaluatedAt || serverTimestamp(),
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
})

export const createEvaluationDoc = async ({ data }) => {
  const db = getDb()
  const colRef = collection(db, EVALUATIONS_COLLECTION)
  const docRef = await addDoc(colRef, buildPayload(data))
  return docRef.id
}

export const createEvaluationsBatchDoc = async ({ evaluations = [] }) => {
  if (!Array.isArray(evaluations) || evaluations.length === 0) return []

  const db = getDb()
  const batch = writeBatch(db)
  const colRef = collection(db, EVALUATIONS_COLLECTION)
  const createdIds = []

  evaluations.forEach((data) => {
    const docRef = doc(colRef)
    batch.set(docRef, buildPayload(data))
    createdIds.push(docRef.id)
  })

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
