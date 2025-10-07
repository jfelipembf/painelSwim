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
import { mapSnapshotToEntries } from "./schedule.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Certifique-se de chamar initFirebaseBackend(config).");
  }
  return backend.db
}

export const listenScheduleWeek = ({
  academyId,
  collection: collectionName = "sessions",
  filters = {},
  onError,
  onData,
}) => {
  const db = getDb()
  const constraints = []

  if (academyId) {
    constraints.push(where("academyId", "==", academyId))
  }

  if (filters.teacherId) {
    constraints.push(where("teacherId", "==", filters.teacherId))
  }

  if (filters.activityId) {
    constraints.push(where("activityId", "==", filters.activityId))
  }

  const colRef = collection(db, collectionName)
  const composedQuery = query(colRef, ...constraints)

  return onSnapshot(
    composedQuery,
    (snapshot) => onData(mapSnapshotToEntries(snapshot)),
    (error) => {
      console.error("Schedule listener error", error)
      if (onError) onError(error)
    }
  )
}

export const createScheduleItem = async ({ academyId, collection: collectionName = "sessions", data }) => {
  const db = getDb()
  const colRef = collection(db, collectionName)

  const payload = {
    ...data,
    academyId: data.academyId || academyId || null,
    startDate: data.startDate || null,
    endDate: data.endDate || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  }

  const docRef = await addDoc(colRef, payload)
  return docRef.id
}

export const updateScheduleItem = async ({ id, data, collection: collectionName = "sessions" }) => {
  if (!id) throw new Error("É necessário informar o ID do item da grade.")
  const db = getDb()
  const docRef = doc(db, collectionName, id)

  await updateDoc(docRef, {
    ...data,
    startDate: data.startDate || null,
    endDate: data.endDate || null,
    updatedAt: serverTimestamp(),
  })
  return id
}

export const deleteScheduleItem = async (id, collectionName = "sessions") => {
  if (!id) throw new Error("É necessário informar o ID do item da grade.")
  const db = getDb()
  const docRef = doc(db, collectionName, id)
  await updateDoc(docRef, {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}
