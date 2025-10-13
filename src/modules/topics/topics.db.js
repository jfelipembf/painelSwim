import { collection, getDocs, orderBy, query, where } from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { TOPIC_COLLECTION } from "./topics.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getTopicsCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, TOPIC_COLLECTION)
}

export const fetchAllTopics = async () => {
  const topicsCol = getTopicsCollection()
  
  try {
    // Tentar com todos os filtros primeiro
    const topicsQuery = query(
      topicsCol,
      where("active", "==", true),
      orderBy("idObjective", "asc"),
      orderBy("order", "asc")
    )
    const snapshot = await getDocs(topicsQuery)
    
    if (snapshot.empty) {
      // Tentar sem filtros como fallback
      const allTopicsSnapshot = await getDocs(topicsCol)
      const allTopics = allTopicsSnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data(),
      }))
      
      // Retornar apenas os ativos manualmente
      return allTopics.filter(t => t.active !== false)
    }

    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data(),
    }))
  } catch (error) {
    throw error
  }
}

