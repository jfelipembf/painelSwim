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
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { ACTIVITY_COLLECTION } from "./activities.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getActivitiesCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, ACTIVITY_COLLECTION)
}

export const fetchActivities = async (filters = {}) => {
  const activitiesCol = getActivitiesCollection()
  let activitiesQuery = query(activitiesCol, orderBy("name", "asc"))

  if (filters.idBranch) {
    activitiesQuery = query(
      activitiesCol,
      where("idBranch", "==", filters.idBranch),
      orderBy("name", "asc")
    )
  }

  const snapshot = await getDocs(activitiesQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => {
    const docData = docSnap.data()
    return {
      ...docData,
      id: docSnap.id,
    }
  })
}

export const fetchActivityById = async activityId => {
  if (!activityId) {
    throw new Error("ID da atividade é obrigatório")
  }

  const activitiesCol = getActivitiesCollection()
  const activityRef = doc(activitiesCol, activityId)
  const snapshot = await getDoc(activityRef)

  if (!snapshot.exists()) {
    return null
  }

  const docData = snapshot.data()
  return {
    ...docData,
    id: snapshot.id,
  }
}

export const createActivity = async payload => {
  const activitiesCol = getActivitiesCollection()

  // Remove o campo 'id' do payload se existir
  const { id, ...dataToSave } = payload

  const docRef = await addDoc(activitiesCol, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export const updateActivity = async (activityId, payload) => {
  if (!activityId) {
    throw new Error("ID da atividade é obrigatório")
  }

  const activitiesCol = getActivitiesCollection()
  const activityRef = doc(activitiesCol, activityId)

  // Remove o campo 'id' do payload se existir
  const { id, ...dataToSave } = payload

  await setDoc(
    activityRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

export const deleteActivity = async activityId => {
  if (!activityId) {
    throw new Error("ID da atividade é obrigatório")
  }

  const activitiesCol = getActivitiesCollection()
  const activityRef = doc(activitiesCol, activityId)

  await setDoc(
    activityRef,
    {
      inactive: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}
