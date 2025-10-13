/**
 * Firebase Cloud Function - Envio de WhatsApp
 * Função HTTP para enviar mensagens via Evolution API
 */

const { onCall } = require('firebase-functions/v2/https')
const logger = require('firebase-functions/logger')
const { sendText } = require('./utils/evolution')

/**
 * Função HTTP Callable para enviar WhatsApp
 */
exports.sendWhatsApp = onCall({
  region: 'southamerica-east1',
}, async (request) => {
  const {number, message} = request.data

  if (!number || !message) {
    throw new Error('Número e mensagem são obrigatórios')
  }

  logger.info('📱 Enviando WhatsApp', {number, messageLength: message.length})

  try {
    const result = await sendText(number, message)
    logger.info('✅ WhatsApp enviado com sucesso', { result })

    return {success: true, result}
  } catch (error) {
    logger.error('❌ Erro ao enviar WhatsApp', {error: error.message})
    throw new Error(`Falha ao enviar WhatsApp: ${error.message}`)
  }
})
