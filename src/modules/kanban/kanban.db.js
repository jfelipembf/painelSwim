import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { KANBAN_COLUMNS_COLLECTION, KANBAN_CARDS_COLLECTION } from "./kanban.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

// ==================== COLUMNS ====================

export const fetchKanbanColumns = async () => {
  const { firestore } = getBackend()
  const columnsCol = collection(firestore, KANBAN_COLUMNS_COLLECTION)
  const columnsQuery = query(columnsCol, orderBy("order", "asc"))
  const snapshot = await getDocs(columnsQuery)

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

export const createKanbanColumn = async (columnData) => {
  const { firestore } = getBackend()
  const columnsCol = collection(firestore, KANBAN_COLUMNS_COLLECTION)
  
  const docRef = await addDoc(columnsCol, {
    ...columnData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return docRef.id
}

export const updateKanbanColumn = async (columnId, columnData) => {
  const { firestore } = getBackend()
  const columnRef = doc(firestore, KANBAN_COLUMNS_COLLECTION, columnId)
  
  await updateDoc(columnRef, {
    ...columnData,
    updatedAt: serverTimestamp(),
  })
}

export const deleteKanbanColumn = async (columnId) => {
  const { firestore } = getBackend()
  const batch = writeBatch(firestore)
  
  // Deletar a coluna
  const columnRef = doc(firestore, KANBAN_COLUMNS_COLLECTION, columnId)
  batch.delete(columnRef)
  
  // Deletar todos os cards da coluna
  const cardsQuery = query(
    collection(firestore, KANBAN_CARDS_COLLECTION),
    where("columnId", "==", columnId)
  )
  const cardsSnapshot = await getDocs(cardsQuery)
  
  cardsSnapshot.docs.forEach(cardDoc => {
    batch.delete(cardDoc.ref)
  })
  
  await batch.commit()
}

// ==================== CARDS ====================

export const fetchKanbanCards = async () => {
  const { firestore } = getBackend()
  const cardsCol = collection(firestore, KANBAN_CARDS_COLLECTION)
  const cardsQuery = query(cardsCol, orderBy("order", "asc"))
  
  const snapshot = await getDocs(cardsQuery)

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

export const fetchKanbanCardById = async (cardId) => {
  const { firestore } = getBackend()
  const cardRef = doc(firestore, KANBAN_CARDS_COLLECTION, cardId)
  const snapshot = await getDoc(cardRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  }
}

export const createKanbanCard = async (cardData) => {
  const { firestore } = getBackend()
  const cardsCol = collection(firestore, KANBAN_CARDS_COLLECTION)
  
  const docRef = await addDoc(cardsCol, {
    ...cardData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return docRef.id
}

export const updateKanbanCard = async (cardId, cardData) => {
  const { firestore } = getBackend()
  const cardRef = doc(firestore, KANBAN_CARDS_COLLECTION, cardId)
  
  await updateDoc(cardRef, {
    ...cardData,
    updatedAt: serverTimestamp(),
  })
}

export const deleteKanbanCard = async (cardId) => {
  const { firestore } = getBackend()
  const cardRef = doc(firestore, KANBAN_CARDS_COLLECTION, cardId)
  
  await deleteDoc(cardRef)
}

// ==================== DRAG & DROP ====================

export const reorderCards = async (updates) => {
  const { firestore } = getBackend()
  const batch = writeBatch(firestore)
  
  updates.forEach(({ cardId, order, columnId }) => {
    const cardRef = doc(firestore, KANBAN_CARDS_COLLECTION, cardId)
    batch.update(cardRef, {
      order,
      ...(columnId && { columnId }),
      updatedAt: serverTimestamp(),
    })
  })
  
  await batch.commit()
}
