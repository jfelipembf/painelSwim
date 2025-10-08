import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { STAFF_COLLECTION } from "./staff.types"
import { mapStaffSnapshot, normalizeStaffDoc } from "./staff.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

export const listenStaff = ({ academyId, onData, onError }) => {
  const db = getDb()
  const filters = academyId ? [where("academyId", "==", academyId)] : []
  const q = query(collection(db, STAFF_COLLECTION), ...filters)

  return onSnapshot(
    q,
    (snapshot) => onData(mapStaffSnapshot(snapshot)),
    (error) => {
      console.error("listenStaff", error)
      if (onError) onError(error)
    }
  )
}

export const createStaffDoc = async ({ academyId, data, id }) => {
  const db = getDb()
  const payload = {
    ...data,
    academyId: data.academyId || academyId || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  }
  if (id) {
    const docRef = doc(db, STAFF_COLLECTION, id)
    await setDoc(docRef, payload)
    return id
  }
  const col = collection(db, STAFF_COLLECTION)
  const docRef = await addDoc(col, payload)
  return docRef.id
}

export const updateStaffDoc = async ({ id, data }) => {
  if (!id) throw new Error("É necessário informar o ID do funcionário.")
  const db = getDb()
  const docRef = doc(db, STAFF_COLLECTION, id)
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
  return id
}

export const deleteStaffDoc = async (id) => {
  if (!id) throw new Error("É necessário informar o ID do funcionário.")
  const db = getDb()
  const docRef = doc(db, STAFF_COLLECTION, id)
  await updateDoc(docRef, {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}

export const getStaffDoc = async (id) => {
  if (!id) return null
  const db = getDb()
  const docRef = doc(db, STAFF_COLLECTION, id)
  const snapshot = await getDoc(docRef)
  if (!snapshot.exists()) return null
  return normalizeStaffDoc(snapshot)
}
