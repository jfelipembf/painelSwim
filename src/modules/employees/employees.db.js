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
  updateDoc,
  limit,
  startAfter,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { EMPLOYEE_COLLECTION } from "./employees.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getEmployeesCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, EMPLOYEE_COLLECTION)
}

export const fetchEmployees = async (pageSize = 200, lastVisible = null) => {
  const employeesCol = getEmployeesCollection()

  try {
    let employeesQuery = query(
      employeesCol,
      orderBy("createdAt", "desc"),
      limit(pageSize + 1)
    )

    if (lastVisible) {
      employeesQuery = query(
        employeesCol,
        orderBy("createdAt", "desc"),
        startAfter(lastVisible),
        limit(pageSize + 1)
      )
    }

    const snapshot = await getDocs(employeesQuery)

    if (snapshot.empty) {
      return {
        items: [],
        lastVisible: null,
        hasMore: false,
      }
    }

    const docs = snapshot.docs
    const hasMore = docs.length > pageSize
    const items = hasMore ? docs.slice(0, pageSize) : docs

    return {
      items: items.map(docSnap => ({ id: docSnap.id, ...docSnap.data() })),
      lastVisible: items[items.length - 1],
      hasMore,
    }
  } catch (error) {
    // Fallback sem ordenação (evita falhas por índice/campo ausente)
    const snapshot = await getDocs(employeesCol)
    if (snapshot.empty) {
      return { items: [], lastVisible: null, hasMore: false }
    }
    const docs = snapshot.docs
    const items = docs.slice(0, pageSize)
    return {
      items: items.map(docSnap => ({ id: docSnap.id, ...docSnap.data() })),
      lastVisible: items[items.length - 1] || null,
      hasMore: docs.length > pageSize,
    }
  }
}

export const fetchEmployeeById = async employeeId => {
  const employeesCol = getEmployeesCollection()
  const employeeRef = doc(employeesCol, employeeId)
  const snapshot = await getDoc(employeeRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  }
}

export const createEmployee = async employee => {
  const employeesCol = getEmployeesCollection()
  const payload = {
    ...employee,
    active: typeof employee.active === "boolean" ? employee.active : true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  // Se tiver authUid, usar como ID do documento
  if (employee.authUid) {
    const employeeRef = doc(employeesCol, employee.authUid)
    await setDoc(employeeRef, payload)
    return employee.authUid
  }

  // Senão, gerar ID aleatório
  const docRef = await addDoc(employeesCol, payload)
  return docRef.id
}

export const updateEmployee = async (employeeId, employee) => {
  const employeesCol = getEmployeesCollection()
  const employeeRef = doc(employeesCol, employeeId)

  await setDoc(
    employeeRef,
    {
      ...employee,
      active: typeof employee.active === "boolean" ? employee.active : true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

export const softDeleteEmployee = async employeeId => {
  const employeesCol = getEmployeesCollection()
  const employeeRef = doc(employeesCol, employeeId)

  await updateDoc(employeeRef, {
    active: false,
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export const uploadEmployeePhoto = async (employeeId, file) => {
  const backend = getBackend()
  if (!backend.uploadEmployeePhoto) {
    throw new Error("Upload de fotos não está disponível")
  }
  return backend.uploadEmployeePhoto(employeeId, file)
}
