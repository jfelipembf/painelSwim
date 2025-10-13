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
import { CAMPAIGNS_COLLECTION, CAMPAIGN_QUEUE_COLLECTION, QUEUE_STATUS } from "./campaigns.types"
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
    maxSizeMB: 1.5,
    maxWidthOrHeight: 1280,
    quality: 0.8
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

/**
 * Salva histórico de envio da campanha
 */
export const saveCampaignSentHistory = async (campaignId, members, results) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }

  const { firestore } = getBackend()
  const historyCol = collection(firestore, CAMPAIGNS_COLLECTION, campaignId, 'sentHistory')
  
  const historyData = {
    sentAt: serverTimestamp(),
    totalSent: results.sent || 0,
    totalFailed: results.failed || 0,
    members: members.map(member => ({
      id: member.id,
      fullName: member.fullName || `${member.firstName} ${member.lastName}`.trim(),
      phone: member.phone,
      status: member.status,
      success: !results.errors?.some(err => err.memberId === member.id)
    }))
  }

  await addDoc(historyCol, historyData)

  // Atualiza contador total na campanha
  const campaign = await fetchCampaignById(campaignId)
  const currentSentCount = campaign.sentCount || 0
  await updateCampaign(campaignId, { 
    sentCount: currentSentCount + results.sent,
    lastSentAt: serverTimestamp()
  })
}

/**
 * Busca histórico de envios da campanha
 */
export const fetchCampaignSentHistory = async (campaignId) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }

  const { firestore } = getBackend()
  const historyCol = collection(firestore, CAMPAIGNS_COLLECTION, campaignId, 'sentHistory')
  const historyQuery = query(historyCol, orderBy("sentAt", "desc"))
  const snapshot = await getDocs(historyQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    ...docSnap.data(),
    id: docSnap.id
  }))
}

/**
 * Adiciona mensagens à fila de envio
 */
export const addToSendQueue = async (campaignId, schedule) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }
  
  if (!schedule || schedule.length === 0) {
    throw new Error("Agenda de envio vazia")
  }

  const { firestore } = getBackend()
  const queueCol = collection(firestore, CAMPAIGN_QUEUE_COLLECTION)
  
  const batch = []
  
  for (const item of schedule) {
    const queueData = {
      campaignId,
      memberId: item.member.id,
      memberName: item.member.fullName || `${item.member.firstName} ${item.member.lastName}`.trim(),
      memberPhone: item.member.phone,
      memberStatus: item.member.status,
      scheduledAt: item.scheduledAt,
      status: QUEUE_STATUS.SCHEDULED,
      attempts: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }
    
    batch.push(addDoc(queueCol, queueData))
  }
  
  await Promise.all(batch)
  
  return batch.length
}

/**
 * Busca itens da fila por campanha
 */
export const fetchCampaignQueue = async (campaignId) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }

  const { firestore } = getBackend()
  const queueCol = collection(firestore, CAMPAIGN_QUEUE_COLLECTION)
  const queueQuery = query(
    queueCol,
    where("campaignId", "==", campaignId),
    orderBy("scheduledAt", "asc")
  )
  const snapshot = await getDocs(queueQuery)

  if (snapshot.empty) {
    return []
  }

  return snapshot.docs.map(docSnap => ({
    ...docSnap.data(),
    id: docSnap.id
  }))
}

/**
 * Busca estatísticas da fila por campanha
 */
export const fetchCampaignQueueStats = async (campaignId) => {
  if (!campaignId) {
    throw new Error("ID da campanha é obrigatório")
  }

  const { firestore } = getBackend()
  const queueCol = collection(firestore, CAMPAIGN_QUEUE_COLLECTION)
  
  const allQuery = query(queueCol, where("campaignId", "==", campaignId))
  const allSnapshot = await getDocs(allQuery)
  
  const stats = {
    total: 0,
    scheduled: 0,
    processing: 0,
    sent: 0,
    failed: 0,
    pending: 0
  }
  
  allSnapshot.forEach(doc => {
    const data = doc.data()
    stats.total++
    
    switch (data.status) {
      case QUEUE_STATUS.SCHEDULED:
        stats.scheduled++
        break
      case QUEUE_STATUS.PROCESSING:
        stats.processing++
        break
      case QUEUE_STATUS.SENT:
        stats.sent++
        break
      case QUEUE_STATUS.FAILED:
        stats.failed++
        break
      case QUEUE_STATUS.PENDING:
        stats.pending++
        break
    }
  })
  
  return stats
}

/**
 * Atualiza status de item da fila
 */
export const updateQueueItemStatus = async (queueItemId, status, error = null) => {
  if (!queueItemId) {
    throw new Error("ID do item da fila é obrigatório")
  }

  const { firestore } = getBackend()
  const queueRef = doc(firestore, CAMPAIGN_QUEUE_COLLECTION, queueItemId)
  
  const updateData = {
    status,
    updatedAt: serverTimestamp()
  }
  
  if (status === QUEUE_STATUS.SENT) {
    updateData.sentAt = serverTimestamp()
  }
  
  if (error) {
    updateData.error = error
    updateData.attempts = (await getDoc(queueRef)).data()?.attempts || 0 + 1
  }
  
  await setDoc(queueRef, updateData, { merge: true })
}
