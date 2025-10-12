import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  deleteDoc,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { CLASS_SESSION_COLLECTION } from "./classSessions.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getSessionsCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, CLASS_SESSION_COLLECTION)
}

// Buscar todas as sessões
export const fetchSessions = async (filters = {}) => {
  const sessionsCol = getSessionsCollection()
  let sessionsQuery = query(sessionsCol, orderBy("activityDate", "desc"))

  // Filtros opcionais
  if (filters.idConfiguration) {
    sessionsQuery = query(
      sessionsCol,
      where("idConfiguration", "==", filters.idConfiguration),
      orderBy("activityDate", "desc")
    )
  }

  if (filters.startDate && filters.endDate) {
    sessionsQuery = query(
      sessionsCol,
      where("activityDate", ">=", filters.startDate),
      where("activityDate", "<=", filters.endDate),
      orderBy("activityDate", "desc")
    )
  }

  const snapshot = await getDocs(sessionsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

// Buscar sessão por ID
export const fetchSessionById = async sessionId => {
  if (!sessionId) {
    throw new Error("ID da sessão é obrigatório")
  }

  const sessionsCol = getSessionsCollection()
  const sessionRef = doc(sessionsCol, sessionId)
  const snapshot = await getDoc(sessionRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  }
}

// Criar sessão
export const createSession = async payload => {
  const sessionsCol = getSessionsCollection()
  const { id, ...dataToSave } = payload

  const docRef = await addDoc(sessionsCol, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

// Atualizar sessão
export const updateSession = async (sessionId, payload) => {
  if (!sessionId) {
    throw new Error("ID da sessão é obrigatório")
  }

  const sessionsCol = getSessionsCollection()
  const sessionRef = doc(sessionsCol, sessionId)
  const { id, ...dataToSave } = payload

  await setDoc(
    sessionRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Deletar sessão
export const deleteSession = async sessionId => {
  if (!sessionId) {
    throw new Error("ID da sessão é obrigatório")
  }

  const sessionsCol = getSessionsCollection()
  const sessionRef = doc(sessionsCol, sessionId)
  await deleteDoc(sessionRef)
}

// Cancelar sessão
export const cancelSession = async (sessionId, reason = "") => {
  if (!sessionId) {
    throw new Error("ID da sessão é obrigatório")
  }

  const sessionsCol = getSessionsCollection()
  const sessionRef = doc(sessionsCol, sessionId)

  await setDoc(
    sessionRef,
    {
      cancelled: true,
      cancelReason: reason,
      status: 7, // CANCELLED
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Atualizar ocupação da sessão
export const updateSessionOcupation = async (sessionId, ocupation) => {
  if (!sessionId) {
    throw new Error("ID da sessão é obrigatório")
  }

  const sessionsCol = getSessionsCollection()
  const sessionRef = doc(sessionsCol, sessionId)

  await setDoc(
    sessionRef,
    {
      ocupation,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}
