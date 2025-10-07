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
import { ENROLLMENTS_COLLECTION, EnrollmentStatus } from "./enrollments.types"
import { mapEnrollmentsSnapshot } from "./enrollments.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

const buildFilters = ({ academyId, clientId, clientIds, scheduleId, scheduleIds }) => {
  const filters = []
  if (academyId) filters.push(where("academyId", "==", academyId))
  if (clientId) filters.push(where("clientId", "==", clientId))
  if (Array.isArray(clientIds) && clientIds.length > 0) {
    const values = Array.from(new Set(clientIds.map(String))).filter(Boolean)
    if (values.length === 1) {
      filters.push(where("clientId", "==", values[0]))
    } else if (values.length > 1) {
      if (values.length > 10) {
        throw new Error("Firebase 'in' queries support up to 10 clientIds por consulta.")
      }
      filters.push(where("clientId", "in", values))
    }
  }
  if (scheduleId) filters.push(where("scheduleId", "==", scheduleId))
  if (Array.isArray(scheduleIds) && scheduleIds.length > 0) {
    const values = Array.from(new Set(scheduleIds.map(String))).filter(Boolean)
    if (values.length === 1 && !scheduleId) {
      filters.push(where("scheduleId", "==", values[0]))
    } else if (values.length > 1) {
      if (values.length > 10) {
        throw new Error("Firebase 'in' queries support up to 10 scheduleIds por consulta.")
      }
      filters.push(where("scheduleId", "in", values))
    }
  }
  return filters
}

export const listenEnrollments = ({
  academyId,
  clientId,
  clientIds,
  scheduleId,
  scheduleIds,
  onData,
  onError,
}) => {
  const db = getDb()

  try {
    const filters = buildFilters({ academyId, clientId, clientIds, scheduleId, scheduleIds })
    const q = query(collection(db, ENROLLMENTS_COLLECTION), ...filters)

    return onSnapshot(
      q,
      (snapshot) => onData(mapEnrollmentsSnapshot(snapshot)),
      (error) => {
        console.error("listenEnrollments", error)
        if (onError) onError(error)
      }
    )
  } catch (error) {
    console.error("listenEnrollments", error)
    if (onError) onError(error)
    return () => {}
  }
}

export const createEnrollmentDoc = async ({ data }) => {
  const db = getDb()
  const payload = {
    ...data,
    enrolledAt: data.enrolledAt || serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    status: data.status || EnrollmentStatus.ACTIVE,
    lastEvaluations: data.lastEvaluations || {},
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

export const cancelEnrollmentDoc = async (id) => {
  if (!id) throw new Error("É necessário informar o ID da matrícula.")
  const db = getDb()
  const docRef = doc(db, ENROLLMENTS_COLLECTION, id)
  await updateDoc(docRef, {
    status: EnrollmentStatus.CANCELED,
    canceledAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}
