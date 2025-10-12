/**
 * EVALUATION HISTORY MODULE - Database Operations
 * APENAS operações CRUD - sem validações ou regras de negócio
 */

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { EVALUATION_HISTORY_COLLECTIONS } from "./evaluationHistory.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getCollectionRef = () => {
  const { firestore } = getBackend()
  return collection(firestore, EVALUATION_HISTORY_COLLECTIONS.EVALUATION_HISTORY)
}

// ============================================
// CRUD OPERATIONS
// ============================================

/**
 * Buscar histórico de avaliação por aluno, turma e período
 */
export const fetchEvaluationHistory = async (idMember, idConfiguration, idEvaluationReport) => {
  const colRef = getCollectionRef()
  const q = query(
    colRef,
    where("idMember", "==", idMember),
    where("idConfiguration", "==", idConfiguration),
    where("idEvaluationReport", "==", idEvaluationReport)
  )

  const snapshot = await getDocs(q)

  if (snapshot.empty) {
    return null
  }

  const docSnap = snapshot.docs[0]
  return {
    id: docSnap.id,
    ...docSnap.data(),
  }
}

/**
 * Buscar última avaliação de um aluno em uma turma
 */
export const fetchLastEvaluationHistory = async (idMember, idConfiguration) => {
  const colRef = getCollectionRef()
  const q = query(
    colRef,
    where("idMember", "==", idMember),
    where("idConfiguration", "==", idConfiguration)
  )

  const snapshot = await getDocs(q)

  if (snapshot.empty) {
    return null
  }

  // Ordenar por data de atualização (mais recente primeiro)
  const docs = snapshot.docs
    .map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data(),
    }))
    .sort((a, b) => {
      const dateA = a.updatedAt?.toDate?.() || new Date(0)
      const dateB = b.updatedAt?.toDate?.() || new Date(0)
      return dateB - dateA
    })

  return docs[0]
}

/**
 * Buscar todas avaliações de um aluno em uma turma
 */
export const fetchAllEvaluationHistory = async (idMember, idConfiguration) => {
  const colRef = getCollectionRef()
  const q = query(
    colRef,
    where("idMember", "==", idMember),
    where("idConfiguration", "==", idConfiguration)
  )

  const snapshot = await getDocs(q)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

/**
 * Criar novo histórico de avaliação
 */
export const createEvaluationHistory = async payload => {
  const colRef = getCollectionRef()
  const { id, ...dataToSave } = payload || {}

  const dataWithTimestamps = {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  const docRef = await addDoc(colRef, dataWithTimestamps)
  return docRef.id
}

/**
 * Atualizar histórico de avaliação existente
 */
export const updateEvaluationHistory = async (documentId, payload) => {
  if (!documentId) {
    throw new Error("ID do documento é obrigatório")
  }

  const colRef = getCollectionRef()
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

/**
 * Buscar documento por ID
 */
export const getEvaluationHistoryById = async documentId => {
  if (!documentId) return null

  const colRef = getCollectionRef()
  const docRef = doc(colRef, documentId)
  const snapshot = await getDoc(docRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  }
}
