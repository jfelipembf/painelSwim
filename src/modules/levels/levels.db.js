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
  deleteDoc,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { LEVEL_COLLECTION } from "./levels.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getLevelsCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, LEVEL_COLLECTION)
}

// Buscar todos os níveis
export const fetchLevels = async () => {
  const levelsCol = getLevelsCollection()
  const levelsQuery = query(levelsCol, orderBy("order", "asc"), orderBy("value", "asc"))
  const snapshot = await getDocs(levelsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

// Buscar nível por ID
export const fetchLevelById = async levelId => {
  if (!levelId) {
    throw new Error("ID do nível é obrigatório")
  }

  const levelsCol = getLevelsCollection()
  const levelRef = doc(levelsCol, levelId)
  const snapshot = await getDoc(levelRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  }
}

// Criar nível
export const createLevel = async payload => {
  const levelsCol = getLevelsCollection()
  const { id, ...dataToSave } = payload

  const docRef = await addDoc(levelsCol, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

// Atualizar nível
export const updateLevel = async (levelId, payload) => {
  if (!levelId) {
    throw new Error("ID do nível é obrigatório")
  }

  const levelsCol = getLevelsCollection()
  const levelRef = doc(levelsCol, levelId)
  const { id, ...dataToSave } = payload

  await setDoc(
    levelRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Deletar nível
export const deleteLevel = async levelId => {
  if (!levelId) {
    throw new Error("ID do nível é obrigatório")
  }

  const levelsCol = getLevelsCollection()
  const levelRef = doc(levelsCol, levelId)
  await deleteDoc(levelRef)
}
