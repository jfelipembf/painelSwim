import { getFunctions, httpsCallable } from 'firebase/functions'
import { getFirebaseBackend } from '../helpers/firebase_helper'

const BASE_URL = process.env.REACT_APP_EVOLUTION_API_URL
const INSTANCE = process.env.REACT_APP_EVOLUTION_INSTANCE
const API_KEY = process.env.REACT_APP_EVOLUTION_TOKEN

const normalizeNumber = (number) => {
  if (!number) return ""
  const digits = String(number).replace(/\D/g, "")
  if (digits.startsWith("55")) return digits
  if (digits.length === 11 || digits.length === 10) return `55${digits}`
  return digits
}

export const sendWhatsAppMedia = async ({ number, mediaUrl, caption = '' }) => {
  const normalizedNumber = normalizeNumber(number)
  if (!normalizedNumber) {
    throw new Error("Número de telefone inválido para envio via WhatsApp.")
  }

  if (!mediaUrl) {
    throw new Error("URL da mídia é obrigatória para envio via WhatsApp.")
  }

  if (!BASE_URL || !INSTANCE || !API_KEY) {
    throw new Error("Evolution API não configurada. Verifique as variáveis de ambiente.")
  }

  const response = await fetch(`${BASE_URL}/message/sendMedia/${INSTANCE}`, {
    method: "POST",
    headers: {
      apikey: API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      number: normalizedNumber,
      mediatype: "image",
      caption,
      media: mediaUrl,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Falha ao enviar mídia (status ${response.status}). Detalhes: ${detail}`)
  }

  return response.json()
}

export const sendWhatsAppText = async ({ number, text }) => {
  const normalizedNumber = normalizeNumber(number)
  if (!normalizedNumber) {
    throw new Error("Número de telefone inválido para envio via WhatsApp.")
  }

  console.log('📱 sendWhatsAppText chamado:', { number: normalizedNumber })

  try {
    // Tentar usar Cloud Function (produção)
    const firebaseBackend = getFirebaseBackend()
    console.log('🔥 Firebase Backend:', firebaseBackend)
    
    // Verificar se tem o firebaseApp (não app)
    const app = firebaseBackend?.firebaseApp || firebaseBackend?.app
    console.log('📱 Firebase App:', app)
    
    if (app) {
      console.log('☁️ Chamando Cloud Function sendWhatsApp...')
      const functions = getFunctions(app, 'southamerica-east1')
      const sendWhatsApp = httpsCallable(functions, 'sendWhatsApp')
      
      const result = await sendWhatsApp({
        number: normalizedNumber,
        message: text
      })
      
      console.log('✅ WhatsApp enviado via Cloud Function:', result.data)
      return result.data
    }
  } catch (error) {
    console.error('❌ Erro ao chamar Cloud Function:', error)
    console.warn('⚠️ Tentando API direta como fallback...')
  }

  // Fallback para desenvolvimento local
  if (!BASE_URL || !INSTANCE || !API_KEY) {
    throw new Error("Evolution API não configurada. Verifique se as Cloud Functions foram deployadas corretamente.")
  }

  const response = await fetch(`${BASE_URL}/message/sendText/${INSTANCE}`, {
    method: "POST",
    headers: {
      apikey: API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      number: normalizedNumber,
      options: {
        delay: 0,
      },
      text,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Falha ao enviar mensagem (status ${response.status}). Detalhes: ${detail}`)
  }

  return response.json()
}

export const testEvolutionWhatsApp = async () => {
  const number = "5579999371622"
  const text = `Mensagem de teste enviada via Evolution API em ${new Date().toLocaleString("pt-BR")}`
  console.log("[Evolution Test] Enviando mensagem de teste", { number, text })
  try {
    const result = await sendWhatsAppText({ number, text })
    console.log("[Evolution Test] Mensagem enviada com sucesso", result)
    return result
  } catch (error) {
    console.error("[Evolution Test] Falha ao enviar mensagem", error)
    throw error
  }
}

export const evolutionApi = {
  sendWhatsAppText,
  sendWhatsAppMedia,
  testEvolutionWhatsApp,
}
