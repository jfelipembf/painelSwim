import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { EVALUATION_PERIODS_COLLECTION } from "./evaluationPeriods.types"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

const buildDocRef = (db, id) => doc(db, EVALUATION_PERIODS_COLLECTION, id)

const buildCreatePayload = (data = {}) => ({
  ...data,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
})

const buildUpdatePayload = (data = {}) => ({
  ...data,
  updatedAt: serverTimestamp(),
})

export const createEvaluationPeriodDoc = async ({ data }) => {
  const db = getDb()
  const colRef = collection(db, EVALUATION_PERIODS_COLLECTION)
  const docRef = await addDoc(colRef, buildCreatePayload(data))
  return docRef.id
}

export const updateEvaluationPeriodDoc = async ({ id, data }) => {
  const db = getDb()
  const docRef = buildDocRef(db, id)
  await updateDoc(docRef, buildUpdatePayload(data))
  return getEvaluationPeriodDoc(id)
}

export const getEvaluationPeriodDoc = async (id) => {
  if (!id) return null
  const db = getDb()
  const docRef = buildDocRef(db, id)
  const snapshot = await getDoc(docRef)
  if (!snapshot.exists()) return null
  return { id: snapshot.id, ...snapshot.data() }
}

export const listEvaluationPeriods = async ({ academyId, status, limitResults = 20 }) => {
  const db = getDb()
  const filters = []

  if (academyId) filters.push(where("academyId", "==", academyId))
  if (status) filters.push(where("status", "==", status))

  const q = query(
    collection(db, EVALUATION_PERIODS_COLLECTION),
    ...filters,
    orderBy("startDate", "desc"),
    limit(limitResults)
  )

  const snapshot = await getDocs(q)
  return snapshot.docs.map((docSnapshot) => ({ id: docSnapshot.id, ...docSnapshot.data() }))
}

export const listenEvaluationPeriods = ({ academyId, status, limitResults = 20, onData, onError }) => {
  const db = getDb()
  const filters = []

  if (academyId) filters.push(where("academyId", "==", academyId))
  if (status) filters.push(where("status", "==", status))

  const q = query(
    collection(db, EVALUATION_PERIODS_COLLECTION),
    ...filters,
    orderBy("startDate", "desc"),
    limit(limitResults)
  )

  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((docSnapshot) => ({ id: docSnapshot.id, ...docSnapshot.data() }))
    if (onData) onData(items)
  }, (error) => {
    console.error("listenEvaluationPeriods", error)
    if (onError) onError(error)
  })
}
