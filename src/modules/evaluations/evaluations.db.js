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
import { EVALUATION_COLLECTION } from "./evaluations.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getEvaluationsCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, EVALUATION_COLLECTION)
}

// Buscar avaliações por turma
export const fetchEvaluationsByClass = async (idConfiguration) => {
  const evaluationsCol = getEvaluationsCollection()
  const evaluationsQuery = query(
    evaluationsCol,
    where("idConfiguration", "==", idConfiguration),
    where("active", "==", true)
  )

  const snapshot = await getDocs(evaluationsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

// Buscar avaliação de um aluno em uma turma
export const fetchEvaluationByMemberAndClass = async (idMember, idConfiguration) => {
  const evaluationsCol = getEvaluationsCollection()
  const evaluationsQuery = query(
    evaluationsCol,
    where("idMember", "==", idMember),
    where("idConfiguration", "==", idConfiguration),
    where("active", "==", true)
  )

  const snapshot = await getDocs(evaluationsQuery)

  if (snapshot.empty) {
    return null
  }

  return {
    id: snapshot.docs[0].id,
    ...snapshot.docs[0].data(),
  }
}

// Buscar histórico de avaliações de um aluno
export const fetchEvaluationsByMember = async (idMember) => {
  const evaluationsCol = getEvaluationsCollection()
  const evaluationsQuery = query(
    evaluationsCol,
    where("idMember", "==", idMember),
    where("active", "==", true)
  )

  const snapshot = await getDocs(evaluationsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

// Criar ou atualizar avaliação
export const saveEvaluation = async (payload) => {
  const evaluationsCol = getEvaluationsCollection()
  
  if (payload.id) {
    // Atualizar existente
    const evaluationRef = doc(evaluationsCol, payload.id)
    const { id, ...dataToSave } = payload
    
    await setDoc(
      evaluationRef,
      {
        ...dataToSave,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )
    
    return payload.id
  } else {
    // Criar novo
    const { id, ...dataToSave } = payload
    
    const docRef = await addDoc(evaluationsCol, {
      ...dataToSave,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    
    return docRef.id
  }
}

// Adicionar avaliação de um tópico
export const addTopicEvaluation = async (evaluationId, topicEvaluation) => {
  const evaluationsCol = getEvaluationsCollection()
  const evaluationRef = doc(evaluationsCol, evaluationId)
  
  // Buscar avaliação atual
  const snapshot = await getDoc(evaluationRef)
  
  if (!snapshot.exists()) {
    throw new Error("Avaliação não encontrada")
  }
  
  const currentData = snapshot.data()
  const topicEvaluations = currentData.topicEvaluations || []
  
  // Adicionar nova avaliação do tópico
  topicEvaluations.push({
    ...topicEvaluation,
    evaluationDate: new Date().toISOString(),
  })
  
  // Atualizar documento
  await setDoc(
    evaluationRef,
    {
      topicEvaluations,
      lastEvaluationDate: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}
