/**
 * CONTRACTS DB - Operações de banco de dados para Contratos
 */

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
  deleteDoc
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { CONTRACTS_COLLECTION } from "./contracts.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getContractsCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, CONTRACTS_COLLECTION)
}

/**
 * Busca todos os contratos
 */
export const fetchContracts = async () => {
  const contractsCol = getContractsCollection()
  const contractsQuery = query(contractsCol, orderBy("createdAt", "desc"))
  const snapshot = await getDocs(contractsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    ...docSnap.data(),
    id: docSnap.id,
  }))
}

/**
 * Busca um contrato por ID
 */
export const fetchContractById = async contractId => {
  if (!contractId) {
    throw new Error("ID do contrato é obrigatório")
  }

  const contractsCol = getContractsCollection()
  const contractRef = doc(contractsCol, contractId)
  const snapshot = await getDoc(contractRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  }
}

/**
 * Cria um novo contrato
 */
export const createContract = async payload => {
  const contractsCol = getContractsCollection()

  const { id, ...dataToSave } = payload

  const docRef = await addDoc(contractsCol, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return docRef.id
}

/**
 * Atualiza um contrato
 */
export const updateContract = async (contractId, payload) => {
  if (!contractId) {
    throw new Error("ID do contrato é obrigatório")
  }

  const contractsCol = getContractsCollection()
  const contractRef = doc(contractsCol, contractId)

  const { id, ...dataToSave } = payload

  await setDoc(
    contractRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

/**
 * Deleta um contrato
 */
export const deleteContract = async contractId => {
  if (!contractId) {
    throw new Error("ID do contrato é obrigatório")
  }

  const contractsCol = getContractsCollection()
  const contractRef = doc(contractsCol, contractId)

  await deleteDoc(contractRef)
}
