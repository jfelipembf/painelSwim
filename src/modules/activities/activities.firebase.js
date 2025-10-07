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
import { ACTIVITIES_COLLECTION } from "./activities.types"
import { mapActivitiesSnapshot } from "./activities.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

export const listenActivities = ({ academyId, onData, onError }) => {
  const db = getDb()
  const filters = academyId ? [where("academyId", "==", academyId)] : []

  const q = query(collection(db, ACTIVITIES_COLLECTION), ...filters)

  return onSnapshot(
    q,
    (snapshot) => onData(mapActivitiesSnapshot(snapshot)),
    (error) => {
      console.error("listenActivities", error)
      if (onError) onError(error)
    }
  )
}

export const createActivityDoc = async ({ academyId, data }) => {
  const db = getDb()
  const payload = {
    ...data,
    academyId: data.academyId || academyId || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  }
  const col = collection(db, ACTIVITIES_COLLECTION)
  const docRef = await addDoc(col, payload)
  return docRef.id
}

export const updateActivityDoc = async ({ id, data }) => {
  if (!id) throw new Error("É necessário informar o ID da atividade.")
  const db = getDb()
  const docRef = doc(db, ACTIVITIES_COLLECTION, id)
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
  return id
}

export const deleteActivityDoc = async (id) => {
  if (!id) throw new Error("É necessário informar o ID da atividade.")
  const db = getDb()
  const docRef = doc(db, ACTIVITIES_COLLECTION, id)
  await updateDoc(docRef, {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}
