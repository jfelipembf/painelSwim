/**
 * CAMPAIGNS DB - Operações de banco de dados para Campanhas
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
  deleteDoc,
  where
} from "firebase/firestore"
import { getDownloadURL, ref, uploadBytes, deleteObject } from "firebase/storage"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { CAMPAIGNS_COLLECTION } from "./campaigns.types"
import { compressImage, isValidImageFile } from "../../utils/imageCompression"

const getBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend || !backend.firestore) {
    throw new Error("Firebase não foi inicializado")
  }
  return backend
}

const getCampaignsCollection = () => {
  const { firestore } = getBackend()
  return collection(firestore, CAMPAIGNS_COLLECTION)
}

/**
 * Busca todas as campanhas
 */
export const fetchCampaigns = async () => {
  const campaignsCol = getCampaignsCollection()
  const campaignsQuery = query(campaignsCol, orderBy("startDate", "desc"))
  const snapshot = await getDocs(campaignsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    ...docSnap.data(),
    id: docSnap.id,
  }))
}

/**
 * Busca campanhas ativas
 */
export const fetchActiveCampaigns = async () => {
  const campaignsCol = getCampaignsCollection()
  const campaignsQuery = query(
    campaignsCol,
    where("status", "==", "active"),
    orderBy("startDate", "desc")
  )
  const snapshot = await getDocs(campaignsQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    ...docSnap.data(),
    id: docSnap.id,
  }))
}

/**
 * Busca uma campanha por ID
 */
export const fetchCampaignById = async campaignId => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }

  const campaignsCol = getCampaignsCollection()
  const campaignRef = doc(campaignsCol, campaignId)
  const snapshot = await getDoc(campaignRef)

  if (!snapshot.exists()) {
    return null
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  }
}

/**
 * Cria uma nova campanha
 */
export const createCampaign = async payload => {
  const campaignsCol = getCampaignsCollection()

  const { id, ...dataToSave } = payload

  const docRef = await addDoc(campaignsCol, {
    ...dataToSave,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return docRef.id
}

/**
 * Atualiza uma campanha
 */
export const updateCampaign = async (campaignId, payload) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }

  const campaignsCol = getCampaignsCollection()
  const campaignRef = doc(campaignsCol, campaignId)

  const { id, ...dataToSave } = payload

  await setDoc(
    campaignRef,
    {
      ...dataToSave,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

/**
 * Deleta uma campanha
 */
export const deleteCampaign = async campaignId => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }

  const campaignsCol = getCampaignsCollection()
  const campaignRef = doc(campaignsCol, campaignId)

  await deleteDoc(campaignRef)
}

/**
 * Faz upload da imagem da campanha
 */
export const uploadCampaignImage = async (campaignId, file) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }
  if (!file) {
    throw new Error("Arquivo é obrigatório")
  }

  // Validar se é uma imagem
  if (!isValidImageFile(file)) {
    throw new Error("Arquivo deve ser uma imagem (JPEG, PNG ou WebP)")
  }

  const backend = getBackend()
  if (!backend.storage) {
    throw new Error("Firebase Storage não foi inicializado")
  }

  // Comprimir imagem antes do upload
  const compressedFile = await compressImage(file, {
    maxSizeMB: 2,
    maxWidthOrHeight: 1920,
    quality: 0.85
  })

  const timestamp = Date.now()
  const fileName = `${campaignId}_${timestamp}.${file.name.split(".").pop()}`
  const storageRef = ref(backend.storage, `campaigns/${fileName}`)

  await uploadBytes(storageRef, compressedFile)
  const downloadURL = await getDownloadURL(storageRef)

  // Atualiza o documento da campanha com a URL da imagem
  await updateCampaign(campaignId, { imageUrl: downloadURL })

  return downloadURL
}

/**
 * Deleta a imagem da campanha
 */
export const deleteCampaignImage = async (campaignId, imageUrl) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }
  if (!imageUrl) {
    return
  }

  const backend = getBackend()
  if (!backend.storage) {
    throw new Error("Firebase Storage não foi inicializado")
  }

  try {
    // Extrair o caminho do arquivo da URL
    const imagePath = imageUrl.split('/o/')[1]?.split('?')[0]
    if (imagePath) {
      const decodedPath = decodeURIComponent(imagePath)
      const storageRef = ref(backend.storage, decodedPath)
      await deleteObject(storageRef)
    }

    // Remove a URL da imagem do documento
    await updateCampaign(campaignId, { imageUrl: null })
  } catch (error) {
    console.error("Erro ao deletar imagem:", error)
    // Não lança erro para não bloquear outras operações
  }
}
