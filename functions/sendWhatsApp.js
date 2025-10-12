/**
 * Firebase Cloud Function - Envio de WhatsApp
 * Função HTTP para enviar mensagens via Evolution API
 */

const {onCall} = require('firebase-functions/v2/https')
const {defineSecret} = require('firebase-functions/params')
const logger = require('firebase-functions/logger')

// Definir secrets (migração do functions.config)
const evolutionApiUrl = defineSecret('EVOLUTION_API_URL')
const evolutionToken = defineSecret('EVOLUTION_TOKEN')
const evolutionInstance = defineSecret('EVOLUTION_INSTANCE')

/**
 * Função HTTP Callable para enviar WhatsApp
 */
exports.sendWhatsApp = onCall({
  region: 'southamerica-east1',
  secrets: [evolutionApiUrl, evolutionToken, evolutionInstance],
}, async (request) => {
  const {number, message} = request.data

  if (!number || !message) {
    throw new Error('Número e mensagem são obrigatórios')
  }

  logger.info('📱 Enviando WhatsApp', {number, messageLength: message.length})

  try {
    const apiUrl = evolutionApiUrl.value() || process.env.EVOLUTION_API_URL || 'https://evo.a2aquatica.com.br'
    const token = evolutionToken.value() || process.env.EVOLUTION_TOKEN || 'B6D711FCDE4D4FD5936E4F8E5C4E4C0D'
    const instance = evolutionInstance.value() || process.env.EVOLUTION_INSTANCE || 'a2aquatica'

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
