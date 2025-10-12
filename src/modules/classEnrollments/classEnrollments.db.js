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
import { CLASS_ENROLLMENT_COLLECTION } from "./classEnrollments.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getEnrollmentsCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, CLASS_ENROLLMENT_COLLECTION)
}

// Buscar todas as matrículas
export const fetchEnrollments = async (filters = {}) => {
  const enrollmentsCol = getEnrollmentsCollection()
  let enrollmentsQuery = query(enrollmentsCol, orderBy("enrollmentDate", "desc"))

  // Filtros opcionais
  if (filters.idSession) {
    enrollmentsQuery = query(
      enrollmentsCol,
      where("idSession", "==", filters.idSession),
      orderBy("enrollmentDate", "desc")
    )
  }

  if (filters.idMember) {
    enrollmentsQuery = query(
      enrollmentsCol,
      where("idMember", "==", filters.idMember),
      orderBy("enrollmentDate", "desc")
    )
  }

  if (filters.idConfiguration) {
    enrollmentsQuery = query(
      enrollmentsCol,
      where("idConfiguration", "==", filters.idConfiguration),
      orderBy("enrollmentDate", "desc")
    )
  }

  const snapshot = await getDocs(enrollmentsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    id: docSnap.id,
    ...docSnap.data(),
  }))
}

// Buscar matrícula por ID
export const fetchEnrollmentById = async enrollmentId => {
  if (!enrollmentId) {
    throw new Error("ID da matrícula é obrigatório")
  }

  const enrollmentsCol = getEnrollmentsCollection()
  const enrollmentRef = doc(enrollmentsCol, enrollmentId)
  const snapshot = await getDoc(enrollmentRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  }
}

// Criar matrícula
export const createEnrollment = async payload => {
  const enrollmentsCol = getEnrollmentsCollection()
  const { id, ...dataToSave } = payload

  const docRef = await addDoc(enrollmentsCol, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

// Atualizar matrícula
export const updateEnrollment = async (enrollmentId, payload) => {
  if (!enrollmentId) {
    throw new Error("ID da matrícula é obrigatório")
  }

  const enrollmentsCol = getEnrollmentsCollection()
  const enrollmentRef = doc(enrollmentsCol, enrollmentId)
  const { id, ...dataToSave } = payload

  await setDoc(
    enrollmentRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Deletar matrícula
export const deleteEnrollment = async enrollmentId => {
  if (!enrollmentId) {
    throw new Error("ID da matrícula é obrigatório")
  }

  const enrollmentsCol = getEnrollmentsCollection()
  const enrollmentRef = doc(enrollmentsCol, enrollmentId)
  await deleteDoc(enrollmentRef)
}

// Cancelar matrícula
export const cancelEnrollment = async enrollmentId => {
  if (!enrollmentId) {
    throw new Error("ID da matrícula é obrigatório")
  }

  const enrollmentsCol = getEnrollmentsCollection()
  const enrollmentRef = doc(enrollmentsCol, enrollmentId)

  await setDoc(
    enrollmentRef,
    {
      status: "cancelled",
      removed: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Marcar presença
export const markAttendance = async (enrollmentId, attended = true) => {
  if (!enrollmentId) {
    throw new Error("ID da matrícula é obrigatório")
  }

  const enrollmentsCol = getEnrollmentsCollection()
  const enrollmentRef = doc(enrollmentsCol, enrollmentId)

  await setDoc(
    enrollmentRef,
    {
      status: attended ? "completed" : "no_show",
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Justificar falta
export const justifyAbsence = async enrollmentId => {
  if (!enrollmentId) {
    throw new Error("ID da matrícula é obrigatório")
  }

  const enrollmentsCol = getEnrollmentsCollection()
  const enrollmentRef = doc(enrollmentsCol, enrollmentId)

  await setDoc(
    enrollmentRef,
    {
      justifiedAbsence: true,
      status: "justified_absence",
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}
