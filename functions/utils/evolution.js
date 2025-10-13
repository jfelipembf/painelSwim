const fetch = require('node-fetch')

const DEFAULT_EVOLUTION_CONFIG = {
  url: 'https://evolution-evolution-api.re1ifw.easypanel.host',
  instance: 'anota',
  token: '69836D24B400-44C9-A02A-FB563704833E',
}

function getEvolutionConfig() {
  return {
    url: process.env.EVOLUTION_API_URL || DEFAULT_EVOLUTION_CONFIG.url,
    instance: process.env.EVOLUTION_INSTANCE || DEFAULT_EVOLUTION_CONFIG.instance,
    token: process.env.EVOLUTION_TOKEN || DEFAULT_EVOLUTION_CONFIG.token,
  }
}

function normalizePhone(number) {
  const digits = String(number || '').replace(/\D/g, '')
  if (!digits) return null
  return digits.startsWith('55') ? digits : `55${digits}`
}

async function callEvolution(endpoint, payload) {
  const config = getEvolutionConfig()
  if (!config.url || !config.instance || !config.token) {
    throw new Error('Configurações da Evolution API não encontradas')
  }

  const response = await fetch(`${config.url}/${endpoint}/${config.instance}`, {
    method: 'POST',
    headers: {
      apikey: config.token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erro Evolution API (${response.status}): ${errorText}`)
  }

  return response.json()
}

async function sendText(number, text, options = {}) {
  const formattedNumber = normalizePhone(number)
  if (!formattedNumber) {
    throw new Error('Número inválido para envio via WhatsApp')
  }

  return callEvolution('message/sendText', {
    number: formattedNumber,
    options: {
      delay: options.delay ?? 0,
    },
    text,
  })
}

async function sendImage(number, imageUrl, caption = '', options = {}) {
  const formattedNumber = normalizePhone(number)
  if (!formattedNumber) {
    throw new Error('Número inválido para envio via WhatsApp')
  }

  if (!imageUrl) {
    throw new Error('URL da imagem é obrigatória para envio de mídia')
  }

  return callEvolution('message/sendMedia', {
    number: formattedNumber,
    options: {
      delay: options.delay ?? 0,
    },
    mediatype: 'image',
    caption,
    media: imageUrl,
  })
}

async function sendPresence(number, presence = 'composing', delayMs = 0) {
  const formattedNumber = normalizePhone(number)
  if (!formattedNumber) return null

  return callEvolution('chat/sendPresence', {
    number: formattedNumber,
    presence,
    delay: delayMs,
  })
}

module.exports = {
  getEvolutionConfig,
  normalizePhone,
  callEvolution,
  sendText,
  sendImage,
  sendPresence,
}
