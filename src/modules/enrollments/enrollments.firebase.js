import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { ENROLLMENTS_COLLECTION } from "./enrollments.types"
import { mapEnrollmentsSnapshot } from "./enrollments.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

export const listenEnrollments = ({ academyId, clientId, scheduleId, onData, onError }) => {
  const db = getDb()
  const filters = []
  if (academyId) filters.push(where("academyId", "==", academyId))
  if (clientId) filters.push(where("clientId", "==", clientId))
  if (scheduleId) filters.push(where("scheduleId", "==", scheduleId))

  const q = query(collection(db, ENROLLMENTS_COLLECTION), ...filters)

  return onSnapshot(
    q,
    (snapshot) => onData(mapEnrollmentsSnapshot(snapshot)),
    (error) => {
      console.error("listenEnrollments", error)
      if (onError) onError(error)
    }
  )
}

export const createEnrollmentDoc = async ({ data }) => {
  const db = getDb()
  const payload = {
    ...data,
    enrolledAt: data.enrolledAt || serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  }

  const colRef = collection(db, ENROLLMENTS_COLLECTION)
  const docRef = await addDoc(colRef, payload)
  return docRef.id
}

export const updateEnrollmentDoc = async ({ id, data }) => {
  if (!id) throw new Error("É necessário informar o ID da matrícula.")
  const db = getDb()
  const docRef = doc(db, ENROLLMENTS_COLLECTION, id)
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
  return id
}

export const softDeleteEnrollmentDoc = async (id) => {
  if (!id) throw new Error("É necessário informar o ID da matrícula.")
  const db = getDb()
  const docRef = doc(db, ENROLLMENTS_COLLECTION, id)
  await updateDoc(docRef, {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}
