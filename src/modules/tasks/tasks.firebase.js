import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { mapTasksSnapshot } from "./tasks.transform"
import { TASKS_COLLECTION } from "./tasks.types"

const getDb = () => {
  const backend = getFirebaseBackend()
  if (!backend?.db) {
    throw new Error("Firebase backend não inicializado. Execute initFirebaseBackend(config).")
  }
  return backend.db
}

const normalizeDateValue = (value) => {
  if (!value) return null
  if (value instanceof Date) return value
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const buildTaskPayload = ({ data = {}, academyId }) => ({
  title: data.title || "",
  notes: data.notes || "",
  status: data.status || "open",
  priority: data.priority || "medium",
  startDate: normalizeDateValue(data.startDate),
  dueDate: normalizeDateValue(data.dueDate),
  responsibleId: data.responsibleId || null,
  responsibleName: data.responsibleName || "",
  responsibleAvatar: data.responsibleAvatar || "",
  assignedUserIds: Array.isArray(data.assignedUserIds) ? data.assignedUserIds : [],
  assignedUsers: Array.isArray(data.assignedUsers) ? data.assignedUsers : [],
  imageUrl: data.imageUrl || "",
  imagePath: data.imagePath || "",
  documentUrl: data.documentUrl || "",
  documentPath: data.documentPath || "",
  academyId: data.academyId || academyId || null,
})

export const listenTasks = ({ academyId, onData, onError }) => {
  const db = getDb()
  const filters = []
  if (academyId) filters.push(where("academyId", "==", academyId))

  const q = query(collection(db, TASKS_COLLECTION), ...filters, orderBy("createdAt", "desc"))

  return onSnapshot(
    q,
    (snapshot) => onData(mapTasksSnapshot(snapshot)),
    (error) => {
      console.error("listenTasks", error)
      if (onError) onError(error)
    }
  )
}

export const createTaskDoc = async ({ academyId, data }) => {
  const db = getDb()
  const payload = {
    ...buildTaskPayload({ academyId, data }),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    deletedAt: null,
  }

  const col = collection(db, TASKS_COLLECTION)
  const docRef = await addDoc(col, payload)
  return docRef.id
}

export const updateTaskDoc = async ({ id, data }) => {
  if (!id) throw new Error("É necessário informar o ID da tarefa.")
  const db = getDb()
  const docRef = doc(db, TASKS_COLLECTION, id)
  await updateDoc(docRef, {
    ...buildTaskPayload({ data }),
    updatedAt: serverTimestamp(),
  })
  return id
}

export const deleteTaskDoc = async (id) => {
  if (!id) throw new Error("É necessário informar o ID da tarefa.")
  const db = getDb()
  const docRef = doc(db, TASKS_COLLECTION, id)
  await updateDoc(docRef, {
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}
