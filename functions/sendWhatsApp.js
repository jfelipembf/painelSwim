/**
 * Firebase Cloud Function - Envio de WhatsApp
 * Função HTTP para enviar mensagens via Evolution API
 */

const {onCall} = require('firebase-functions/v2/https')
const logger = require('firebase-functions/logger')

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
    // Usar variáveis de ambiente (Firebase Functions v2)
    const apiUrl = process.env.EVOLUTION_API_URL || 'https://evolution-evolution-api.re1ifw.easypanel.host'
    const token = process.env.EVOLUTION_TOKEN || '69836D24B400-44C9-A02A-FB563704833E'
    const instance = process.env.EVOLUTION_INSTANCE || 'anota'

    const response = await fetch(`${apiUrl}/message/sendText/${instance}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': token,
      },
      body: JSON.stringify({
        number: number,
        text: message,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      logger.error('❌ Erro ao enviar WhatsApp', {status: response.status, error: errorText})
      throw new Error(`Erro ao enviar WhatsApp: ${response.status}`)
    }

    const result = await response.json()
    logger.info('✅ WhatsApp enviado com sucesso', {result})

    return {success: true, result}
  } catch (error) {
    logger.error('❌ Erro ao enviar WhatsApp', {error: error.message})
    throw new Error(`Falha ao enviar WhatsApp: ${error.message}`)
  }
})
