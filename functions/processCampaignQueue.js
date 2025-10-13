/**
 * PROCESS CAMPAIGN QUEUE - Cloud Function para processar fila de envio de campanhas
 * 
 * Executada periodicamente (a cada 1 minuto) para processar mensagens agendadas
 */

const { onSchedule } = require('firebase-functions/v2/scheduler')
const { onRequest } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')
const { sendWhatsAppText, sendWhatsAppMedia } = require('./utils/evolution')

// Inicializa Firebase Admin se ainda não foi inicializado
if (!admin.apps.length) {
  admin.initializeApp()
}

const db = admin.firestore()

const QUEUE_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SENT: 'sent',
  FAILED: 'failed',
  SCHEDULED: 'scheduled'
}

/**
 * Busca mensagens prontas para envio
 */
const getMessagesToSend = async () => {
  const now = admin.firestore.Timestamp.now()
  
  const snapshot = await db
    .collection('campaignQueue')
    .where('status', '==', QUEUE_STATUS.SCHEDULED)
    .where('scheduledAt', '<=', now.toDate())
    .limit(10) // Processa até 10 mensagens por vez
    .get()
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))
}

/**
 * Busca dados da campanha
 */
const getCampaign = async (campaignId) => {
  const doc = await db.collection('campaigns').doc(campaignId).get()
  
  if (!doc.exists) {
    throw new Error(`Campanha ${campaignId} não encontrada`)
  }
  
  return {
    id: doc.id,
    ...doc.data()
  }
}

/**
 * Atualiza status do item da fila
 */
const updateQueueItemStatus = async (queueItemId, status, error = null) => {
  const updateData = {
    status,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  }
  
  if (status === QUEUE_STATUS.SENT) {
    updateData.sentAt = admin.firestore.FieldValue.serverTimestamp()
  }
  
  if (error) {
    updateData.error = error
    updateData.lastAttemptAt = admin.firestore.FieldValue.serverTimestamp()
  }
  
  await db.collection('campaignQueue').doc(queueItemId).update(updateData)
}

/**
 * Incrementa contador de attempts
 */
const incrementAttempts = async (queueItemId) => {
  await db.collection('campaignQueue').doc(queueItemId).update({
    attempts: admin.firestore.FieldValue.increment(1)
  })
}

/**
 * Atualiza contador de enviados na campanha
 */
const updateCampaignSentCount = async (campaignId) => {
  await db.collection('campaigns').doc(campaignId).update({
    sentCount: admin.firestore.FieldValue.increment(1),
    lastSentAt: admin.firestore.FieldValue.serverTimestamp()
  })
}

/**
 * Processa uma mensagem da fila
 */
const processQueueItem = async (item) => {
  try {
    // Marca como processando
    await updateQueueItemStatus(item.id, QUEUE_STATUS.PROCESSING)
    await incrementAttempts(item.id)
    
    // Busca dados da campanha
    const campaign = await getCampaign(item.campaignId)
    
    // Prepara mensagem
    const phone = item.memberPhone
    if (!phone) {
      throw new Error('Telefone não informado')
    }
    
    // Personaliza mensagem com nome do membro
    const firstName = item.memberName?.split(' ')[0] || 'Aluno'
    const messageText = (campaign.message || campaign.description || '')
      .replace(/\{nome\}/gi, firstName)
    
    if (!messageText) {
      throw new Error('Campanha sem mensagem configurada')
    }
    
    // Envia mensagem
    if (campaign.imageUrl) {
      // Envia com imagem
      const caption = campaign.description && campaign.description !== messageText
        ? `${messageText}\n\n${campaign.description}`
        : messageText
      
      await sendWhatsAppMedia({
        number: phone,
        mediaUrl: campaign.imageUrl,
        caption
      })
    } else {
      // Envia apenas texto
      await sendWhatsAppText({
        number: phone,
        text: messageText
      })
    }
    
    // Marca como enviado
    await updateQueueItemStatus(item.id, QUEUE_STATUS.SENT)
    
    // Atualiza contador da campanha
    await updateCampaignSentCount(item.campaignId)
    
    console.log(`✅ Mensagem enviada: ${item.memberName} (${phone})`)
    
    return { success: true }
  } catch (error) {
    console.error(`❌ Erro ao processar item ${item.id}:`, error)
    
    // Se já tentou 3 vezes, marca como falhou
    const attempts = (item.attempts || 0) + 1
    if (attempts >= 3) {
      await updateQueueItemStatus(item.id, QUEUE_STATUS.FAILED, error.message)
    } else {
      // Volta para scheduled para tentar novamente
      await updateQueueItemStatus(item.id, QUEUE_STATUS.SCHEDULED, error.message)
    }
    
    return { success: false, error: error.message }
  }
}

/**
 * Cloud Function principal
 * Executada a cada 1 minuto via Cloud Scheduler
 */
exports.processCampaignQueue = onSchedule({
  schedule: 'every 1 minutes',
  timeZone: 'America/Sao_Paulo',
  timeoutSeconds: 540,
  memory: '256MiB'
}, async (event) => {
  console.log('🚀 Iniciando processamento da fila de campanhas...')
  
  try {
    // Busca mensagens prontas para envio
    const messages = await getMessagesToSend()
    
    if (messages.length === 0) {
      console.log('📭 Nenhuma mensagem na fila')
      return null
    }
    
    console.log(`📨 ${messages.length} mensagem(ns) encontrada(s)`)
    
    // Processa cada mensagem
    const results = []
    for (const message of messages) {
      const result = await processQueueItem(message)
      results.push(result)
      
      // Pequeno delay entre mensagens (2-5 segundos)
      const delay = Math.floor(Math.random() * 3000) + 2000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
    
    const successCount = results.filter(r => r.success).length
    const failCount = results.filter(r => !r.success).length
    
    console.log(`✅ Processamento concluído: ${successCount} enviadas, ${failCount} falharam`)
    
    return { success: true, sent: successCount, failed: failCount }
  } catch (error) {
    console.error('❌ Erro no processamento da fila:', error)
    throw error
  }
})

/**
 * Função HTTP para processar manualmente (útil para testes)
 */
exports.processCampaignQueueManual = onRequest({
  timeoutSeconds: 540,
  memory: '256MiB'
}, async (req, res) => {
  try {
    const messages = await getMessagesToSend()
    
    if (messages.length === 0) {
      return res.json({ success: true, message: 'Nenhuma mensagem na fila', sent: 0 })
    }
    
    const results = []
    for (const message of messages) {
      const result = await processQueueItem(message)
      results.push(result)
      
      const delay = Math.floor(Math.random() * 3000) + 2000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
    
    const successCount = results.filter(r => r.success).length
    const failCount = results.filter(r => !r.success).length
    
    return res.json({
      success: true,
      sent: successCount,
      failed: failCount,
      total: messages.length
    })
  } catch (error) {
    console.error('Erro:', error)
    return res.status(500).json({ success: false, error: error.message })
  }
})
