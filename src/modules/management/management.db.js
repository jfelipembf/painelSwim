/**
 * MANAGEMENT MODULE - Database Operations
 * APENAS operações CRUD - sem validações ou regras de negócio
 */

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { MANAGEMENT_COLLECTIONS } from "./management.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getCollectionRef = collectionKey => {
  const { firestore } = getBackend()
  const collectionName = MANAGEMENT_COLLECTIONS[collectionKey]
  if (!collectionName) {
    throw new Error(`Coleção inválida: ${collectionKey}`)
  }
  return collection(firestore, collectionName)
}

// ============================================
// GENERIC CRUD OPERATIONS
// ============================================

const listDocuments = async collectionKey => {
  const colRef = getCollectionRef(collectionKey)

  try {
    const q = query(colRef, orderBy("startDate", "desc"))
    const snapshot = await getDocs(q)

    if (snapshot.empty) {
      return []
    }

    const results = snapshot.docs.map(docSnap => {
      const data = docSnap.data()
      return {
        ...data,
        id: docSnap.id,
      }
    })
    return results
  } catch (error) {
    // Se falhar por falta de índice, busca sem ordenação
    const snapshot = await getDocs(colRef)

    if (snapshot.empty) {
      return []
    }

    const results = snapshot.docs.map(docSnap => {
      const data = docSnap.data()
      return {
        ...data,
        id: docSnap.id,
      }
    })
    return results
  }
}

const getDocument = async (collectionKey, documentId) => {
  if (!documentId) return null
  const colRef = getCollectionRef(collectionKey)
  const docRef = doc(colRef, documentId)
  const snapshot = await getDoc(docRef)

  if (!snapshot.exists()) {
    return null
  }

  const data = snapshot.data()
  return {
    ...data,
    id: snapshot.id,
  }
}

const createDocument = async (collectionKey, payload) => {
  const colRef = getCollectionRef(collectionKey)
  const { id, ...dataToSave } = payload || {}
  
  const dataWithTimestamps = {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  
  const docRef = await addDoc(colRef, dataWithTimestamps)
  return docRef.id
}

const updateDocument = async (collectionKey, documentId, payload) => {
  if (!documentId) {
    throw new Error("ID do documento é obrigatório")
  }

  const colRef = getCollectionRef(collectionKey)
  const docRef = doc(colRef, documentId)
  const { id, ...dataToSave } = payload || {}

  await setDoc(
    docRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

const deactivateDocument = async (collectionKey, documentId) => {
  if (!documentId) {
    throw new Error("ID do documento é obrigatório")
  }

  const colRef = getCollectionRef(collectionKey)
  const docRef = doc(colRef, documentId)

  await setDoc(
    docRef,
    {
      active: false,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

const deleteDocument = async (collectionKey, documentId) => {
  if (!documentId) {
    throw new Error("ID do documento é obrigatório")
  }

  const colRef = getCollectionRef(collectionKey)
  const docRef = doc(colRef, documentId)
  await deleteDoc(docRef)
}

export const managementDb = {
  listDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deactivateDocument,
  deleteDocument,
}
