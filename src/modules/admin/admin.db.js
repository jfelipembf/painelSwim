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
import { ADMIN_COLLECTIONS } from "./admin.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getCollectionRef = collectionKey => {
  const { firestore } = getBackend()
  const collectionName = ADMIN_COLLECTIONS[collectionKey]
  if (!collectionName) {
    throw new Error(`Coleção inválida: ${collectionKey}`)
  }
  return collection(firestore, collectionName)
}

const listDocuments = async collectionKey => {
  const colRef = getCollectionRef(collectionKey)
  
  try {
    // Classes não têm campo "name", então ordena por createdAt
    const orderField = collectionKey === "CLASSES" ? "createdAt" : "name"
    const orderDirection = collectionKey === "CLASSES" ? "desc" : "asc"
    const q = query(colRef, orderBy(orderField, orderDirection))
    const snapshot = await getDocs(q)

    if (snapshot.empty) {
      return []
    }

    return snapshot.docs.map(docSnap => {
      const data = docSnap.data()
      return {
        ...data,
        id: docSnap.id,
      }
    })
  } catch (error) {
    // Se falhar por falta de índice, busca sem ordenação
    console.warn("Fetching without ordering:", error.message)
    const snapshot = await getDocs(colRef)
    
    if (snapshot.empty) {
      return []
    }

    return snapshot.docs.map(docSnap => {
      const data = docSnap.data()
      return {
        ...data,
        id: docSnap.id,
      }
    })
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
  const docRef = await addDoc(colRef, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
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

/**
 * Garante que o cargo Super Admin existe e está configurado corretamente
 */
const ensureSuperAdminRole = async () => {
  try {
    const { firestore } = getBackend()
    const superAdminRef = doc(firestore, ADMIN_COLLECTIONS.ROLES, "super-admin")
    const superAdminSnap = await getDoc(superAdminRef)
    
    const superAdminData = {
      name: "Super Admin",
      description: "Acesso total ao sistema",
      isSuperAdmin: true,
      active: true,
      permissions: [], // Super admin não precisa de permissões explícitas
      updatedAt: serverTimestamp()
    }
    
    if (!superAdminSnap.exists()) {
      // Criar Super Admin se não existir
      await setDoc(superAdminRef, {
        ...superAdminData,
        createdAt: serverTimestamp()
      })
    } else {
      // Sempre atualizar para garantir que isSuperAdmin = true
      await setDoc(superAdminRef, superAdminData, { merge: true })
    }
  } catch (error) {
    console.error("❌ Erro ao garantir Super Admin:", error)
  }
}

export const adminDb = {
  listDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deactivateDocument,
  deleteDocument,
  ensureSuperAdminRole,
}
