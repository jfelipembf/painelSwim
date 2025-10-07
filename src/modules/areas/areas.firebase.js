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
import { AREAS_COLLECTION } from "./areas.types"
import { mapAreasSnapshot } from "./areas.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

export const listenAreas = ({ academyId, onData, onError }) => {
  const db = getDb()
  const filters = academyId ? [where("academyId", "==", academyId)] : []
  const q = query(collection(db, AREAS_COLLECTION), ...filters)

  return onSnapshot(
    q,
    (snapshot) => onData(mapAreasSnapshot(snapshot)),
    (error) => {
      console.error("listenAreas", error)
      if (onError) onError(error)
    }
  )
}

export const createAreaDoc = async ({ academyId, data }) => {
  const db = getDb()
  const payload = {
    ...data,
    academyId: data.academyId || academyId || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  }

  const colRef = collection(db, AREAS_COLLECTION)
  const docRef = await addDoc(colRef, payload)
  return docRef.id
}

export const updateAreaDoc = async ({ id, data }) => {
  if (!id) throw new Error("É necessário informar o ID da área.")
  const db = getDb()
  const docRef = doc(db, AREAS_COLLECTION, id)

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
  return id
}

export const deleteAreaDoc = async (id) => {
  if (!id) throw new Error("É necessário informar o ID da área.")
  const db = getDb()
  const docRef = doc(db, AREAS_COLLECTION, id)

  await updateDoc(docRef, {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}
