/**
 * Firebase Cloud Function - WhatsApp Webhook with OpenAI confirmation analysis
 */

const { onRequest } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')
const fetch = require('node-fetch')
const moment = require('moment-timezone')
const {
  sendText,
  sendPresence,
  normalizePhone,
} = require('./utils/evolution')

if (!admin.apps.length) {
  admin.initializeApp()
}

const OPENAI_MODEL = 'gpt-4.1-mini'

function ensureEnv() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY não configurada')
  }
}

async function sendWhatsAppMessage(number, text, options = {}) {
  await sendText(number, text, { delay: options.delay ?? 1000 })
  console.log(`✅ Mensagem enviada para ${normalizePhone(number)}`)
}

async function sendTypingIndicator(number, delayMs = 3000) {
  try {
    await sendPresence(number, 'composing', delayMs)
    console.log(`✅ Indicador de digitando enviado para ${normalizePhone(number)}`)
  } catch (error) {
    console.error(`⚠️ Falha ao enviar indicador de digitando: ${error.message}`)
  }
}

async function analyzeConfirmation(messageText) {
  const apiKey = process.env.OPENAI_API_KEY
  const prompt = `Analise a mensagem a seguir e responda apenas com "SIM" ou "NÃO" informando se o cliente ESTÁ confirmando presença em uma aula experimental.\n\nMensagem: "${messageText}"\n\nRespondas aceitáveis: SIM ou NÃO.`

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: 'Você analisa confirmações de presença em mensagens.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0,
      max_tokens: 10,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`OpenAI API error (${response.status}): ${errorText}`)
  }

  const data = await response.json()
  const answer = data.choices?.[0]?.message?.content?.trim().toUpperCase()

  if (!answer) throw new Error('Resposta inválida da OpenAI')

  if (answer === 'SIM') return true
  if (answer === 'NÃO' || answer === 'NAO') return false

  console.warn(`⚠️ Resposta inesperada da OpenAI: ${answer}. Considerando NÃO.`)
  return false
}

async function findLeadByPhone(db, phoneDigits) {
  const normalized = phoneDigits.replace(/\D/g, '')
  const baseQuery = db.collection('leads')
    .where('experimental.scheduled', '==', true)
    .where('experimental.confirmedD1', '==', false)
    .limit(1)

  const variants = [normalized]
  if (normalized.length === 10) {
    variants.push(`${normalized.slice(0, 2)}9${normalized.slice(2)}`)
  }

  for (const variant of variants) {
    const snapshot = await baseQuery.where('phone', '==', variant).get()
    if (!snapshot.empty) return snapshot.docs[0]
  }

  return null
}

async function registerConfirmation(leadDoc) {
  await leadDoc.ref.update({
    'experimental.confirmedD1': true,
    'experimental.confirmedAt': admin.firestore.FieldValue.serverTimestamp(),
    'experimental.confirmedVia': 'whatsapp_message',
    'substatus': admin.firestore.FieldValue.arrayUnion('confirmed'),
  })
}

async function respondWithThanks(phoneNumber, lead) {
  const firstName = lead.name.split(' ')[0]
  await sendTypingIndicator(phoneNumber)
  await new Promise(resolve => setTimeout(resolve, 2000))
  await sendWhatsAppMessage(phoneNumber, `Ótimo ${firstName}! 🎉\n\nConfirmado! Te espero amanhã às *${lead.experimental.time}*! 🏊‍♂️💙`)
}

async function respondRequestClarification(phoneNumber, lead) {
  const firstName = lead.name.split(' ')[0]
  await sendWhatsAppMessage(phoneNumber, `Oi ${firstName}! 😊\n\nSó pra confirmar: você vai conseguir vir amanhã na aula? 🏊‍♂️\n\nResponde aí pra eu confirmar! 💙`)
}

exports.whatsappWebhook = onRequest({
  region: 'southamerica-east1',
  cors: true,
}, async (req, res) => {
  console.log('📥 Webhook recebido:', JSON.stringify(req.body, null, 2))

  try {
    ensureEnv()

    const event = req.body
    if (!event?.data) return res.status(200).send({ received: true })

    const message = event.data
    if (message.key?.fromMe) return res.status(200).send({ received: true, ignored: 'sent by us' })

    const phoneNumber = message.key?.remoteJid?.replace('@s.whatsapp.net', '')
    const messageText = message.message?.conversation || message.message?.extendedTextMessage?.text || ''

    if (!phoneNumber || !messageText) return res.status(200).send({ received: true, ignored: 'no text' })

    console.log(`📱 Mensagem de ${phoneNumber}: "${messageText}"`)

    const db = admin.firestore()
    const leadDoc = await findLeadByPhone(db, phoneNumber)

    if (!leadDoc) {
      console.log('❌ Nenhum lead aguardando confirmação para este telefone')
      return res.status(200).send({ received: true, ignored: 'no pending confirmation' })
    }

    const lead = { id: leadDoc.id, ...leadDoc.data() }
    console.log(`✅ Lead encontrado: ${lead.name}`)

    const isConfirming = await analyzeConfirmation(messageText)

    if (isConfirming) {
      await registerConfirmation(leadDoc)
      await respondWithThanks(phoneNumber, lead)
      return res.status(200).send({ received: true, processed: true, lead: lead.name, confirmed: true })
    }

    await respondRequestClarification(phoneNumber, lead)
    return res.status(200).send({ received: true, processed: true, confirmed: false })
  } catch (error) {
    console.error('❌ Erro ao processar webhook:', error)
    return res.status(200).send({ received: true, error: error.message })
  }
})
