import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage"

import { getFirebaseBackend } from "../firebase_helper"

const getFirebaseStorage = () => {
  const backend = getFirebaseBackend()
  if (!backend?.app) {
    throw new Error("Firebase não inicializado. Chame initFirebaseBackend(config) antes de usar o storage.")
  }
  return getStorage(backend.app)
}

export const uploadFile = async ({ path, file, contentType }) => {
  if (!path || !file) throw new Error("uploadFile precisa de 'path' e 'file'")

  const storage = getFirebaseStorage()
  const storageRef = ref(storage, path)
  const metadata = contentType ? { contentType } : undefined

  await uploadBytes(storageRef, file, metadata)
  return getDownloadURL(storageRef)
}

export const deleteFile = async (path) => {
  if (!path) return
  const storage = getFirebaseStorage()
  const storageRef = ref(storage, path)
  await deleteObject(storageRef)
}

export const uploadImageAndGetUrl = async ({ entity, id, file }) => {
  const extension = file.type?.split("/")[1] ?? "jpg"
  const sanitizedId = id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const path = `${entity}/${sanitizedId}.${extension}`
  const url = await uploadFile({ path, file, contentType: file.type })
  return { url, path }
}
