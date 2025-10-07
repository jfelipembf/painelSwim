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
import { CLIENTS_COLLECTION } from "./clients.types"
import { mapClientsSnapshot } from "./clients.transform"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

export const listenClients = ({ academyId, onData, onError }) => {
  const db = getDb()
  const filters = academyId ? [where("academyId", "==", academyId)] : []
  const q = query(collection(db, CLIENTS_COLLECTION), ...filters)

  return onSnapshot(
    q,
    (snapshot) => onData(mapClientsSnapshot(snapshot)),
    (error) => {
      console.error("listenClients", error)
      if (onError) onError(error)
    }
  )
}

export const createClientDoc = async ({ academyId, data }) => {
  const db = getDb()
  const payload = {
    ...data,
    academyId: data.academyId || academyId || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  }

  const colRef = collection(db, CLIENTS_COLLECTION)
  const docRef = await addDoc(colRef, payload)
  return docRef.id
}

export const updateClientDoc = async ({ id, data }) => {
  if (!id) throw new Error("É necessário informar o ID do cliente.")
  const db = getDb()
  const docRef = doc(db, CLIENTS_COLLECTION, id)

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
  return id
}

export const deleteClientDoc = async (id) => {
  if (!id) throw new Error("É necessário informar o ID do cliente.")
  const db = getDb()
  const docRef = doc(db, CLIENTS_COLLECTION, id)

  await updateDoc(docRef, {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}
