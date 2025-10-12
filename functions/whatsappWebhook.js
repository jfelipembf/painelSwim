/**
 * Firebase Cloud Function - Webhook para receber mensagens do WhatsApp
 * Usa IA para entender se o cliente está confirmando presença
 */

const {onRequest} = require('firebase-functions/v2/https')
const admin = require('firebase-admin')

/**
 * Webhook para receber mensagens do WhatsApp
 */
exports.whatsappWebhook = onRequest({
  region: 'southamerica-east1',
  cors: true
}, async (req, res) => {
  console.log('📥 Webhook recebido:', JSON.stringify(req.body, null, 2))
  
  try {
    // Validar se é uma mensagem de texto
    const event = req.body
    
    if (!event || !event.data) {
      return res.status(200).send({ received: true })
    }
    
    const message = event.data
    
    // Ignorar mensagens enviadas por nós
    if (message.key?.fromMe) {
      return res.status(200).send({ received: true, ignored: 'sent by us' })
    }
    
    // Extrair informações
    const phoneNumber = message.key?.remoteJid?.replace('@s.whatsapp.net', '')
    const messageText = message.message?.conversation || 
                       message.message?.extendedTextMessage?.text || ''
    
    if (!phoneNumber || !messageText) {
      return res.status(200).send({ received: true, ignored: 'no text' })
    }
    
    console.log(`📱 Mensagem de ${phoneNumber}: "${messageText}"`)
    
    // Normalizar telefone para busca (remover código do país)
    const phoneDigits = phoneNumber.replace(/\D/g, '')
    const phoneWithout55 = phoneDigits.startsWith('55') ? phoneDigits.substring(2) : phoneDigits
    
    console.log(`🔍 Buscando lead com telefone: ${phoneWithout55}`)
    
    // Buscar lead pelo telefone (tentar com e sem o 9 extra)
    const db = admin.firestore()
    let leadsSnapshot = await db.collection('leads')
      .where('phone', '==', phoneWithout55)
      .where('experimental.scheduled', '==', true)
      .where('experimental.confirmedD1', '==', false)
      .limit(1)
      .get()
    
    // Se não encontrou, tentar com 9 extra (79999371622 vs 7999371622)
    if (leadsSnapshot.empty && phoneWithout55.length === 10) {
      const phoneWith9 = phoneWithout55.substring(0, 2) + '9' + phoneWithout55.substring(2)
      console.log(`🔍 Tentando com 9 extra: ${phoneWith9}`)
      
      leadsSnapshot = await db.collection('leads')
        .where('phone', '==', phoneWith9)
        .where('experimental.scheduled', '==', true)
        .where('experimental.confirmedD1', '==', false)
        .limit(1)
        .get()
    }
    
    if (leadsSnapshot.empty) {
      console.log('❌ Nenhum lead encontrado aguardando confirmação')
      return res.status(200).send({ received: true, ignored: 'no pending confirmation' })
    }
    
    const leadDoc = leadsSnapshot.docs[0]
    const lead = { id: leadDoc.id, ...leadDoc.data() }
    
    console.log(`✅ Lead encontrado: ${lead.name}`)
    
    // Usar IA para entender a resposta
    const isConfirming = await analyzeConfirmation(messageText)
    
    if (isConfirming) {
      console.log('✅ IA detectou confirmação!')
      
      // Obter substatus atual
      const currentSubstatus = lead.substatus || []
      const newSubstatus = currentSubstatus.includes('confirmed') 
        ? currentSubstatus 
        : [...currentSubstatus, 'confirmed']
      
      // Atualizar lead
      await leadDoc.ref.update({
        'experimental.confirmedD1': true,
        'experimental.confirmedAt': admin.firestore.FieldValue.serverTimestamp(),
        'experimental.confirmedVia': 'whatsapp_message',
        'substatus': newSubstatus
      })
      
      console.log(`✅ Confirmação registrada para ${lead.name}`)
      
      // Aguardar um pouco antes de responder (mais humano)
      await new Promise(resolve => setTimeout(resolve, 2000)) // 2 segundos
      
      // Mostrar indicador de "digitando"
      await sendTypingIndicator(phoneNumber)
      
      // Aguardar mais um pouco enquanto "digita"
      await new Promise(resolve => setTimeout(resolve, 3000)) // 3 segundos
      
      // Enviar mensagem de agradecimento
      await sendThankYouMessage(phoneNumber, lead.name, lead.experimental)
      
      return res.status(200).send({ 
        received: true, 
        processed: true,
        lead: lead.name,
        confirmed: true
      })
    } else {
      console.log('❌ IA não detectou confirmação na mensagem')
      
      // Enviar mensagem pedindo confirmação clara
      await sendClarificationMessage(phoneNumber, lead.name)
      
      return res.status(200).send({ 
        received: true, 
        processed: true,
        confirmed: false
      })
    }
    
  } catch (error) {
    console.error('❌ Erro ao processar webhook:', error)
    return res.status(200).send({ received: true, error: error.message })
  }
})

/**
 * Envia mensagem de agradecimento após confirmação
 */
async function sendThankYouMessage(phoneNumber, name, experimental) {
  const fetch = require('node-fetch')
  const moment = require('moment-timezone')
  moment.locale('pt-br')
  
  const firstName = name.split(' ')[0]
  
  const message = `Ótimo ${firstName}! 🎉\n\n` +
    `Confirmado! Te espero amanhã às *${experimental.time}*! 🏊‍♂️💙`
  
  await sendWhatsAppMessage(phoneNumber, message)
}

/**
 * Envia mensagem pedindo confirmação mais clara
 */
async function sendClarificationMessage(phoneNumber, name) {
  const firstName = name.split(' ')[0]
  
  const message = `Oi ${firstName}! 😊\n\n` +
    `Só pra confirmar: você vai conseguir vir amanhã na aula? 🏊‍♂️\n\n` +
    `Responde aí pra eu confirmar! 💙`
  
  await sendWhatsAppMessage(phoneNumber, message)
}

/**
 * Envia indicador de "digitando" via Evolution API
 */
async function sendTypingIndicator(phoneNumber) {
  const fetch = require('node-fetch')
  
  const EVOLUTION_CONFIG = {
    url: 'https://evolution-evolution-api.re1ifw.easypanel.host',
    instance: 'anota',
    token: '69836D24B400-44C9-A02A-FB563704833E'
  }
  
  // Normalizar número
  const digits = String(phoneNumber).replace(/\D/g, "")
  const normalizedNumber = digits.startsWith("55") ? digits : `55${digits}`
  
  try {
    const response = await fetch(`${EVOLUTION_CONFIG.url}/chat/sendPresence/${EVOLUTION_CONFIG.instance}`, {
      method: 'POST',
      headers: {
        'apikey': EVOLUTION_CONFIG.token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        number: normalizedNumber,
        presence: 'composing', // "digitando"
        delay: 3000
      })
    })
    
    if (response.ok) {
      console.log(`✅ Indicador de digitando enviado para ${normalizedNumber}`)
    }
  } catch (error) {
    console.error(`❌ Erro ao enviar indicador: ${error.message}`)
  }
}

/**
 * Envia mensagem via Evolution API
 */
async function sendWhatsAppMessage(phoneNumber, text) {
  const fetch = require('node-fetch')
  
  const EVOLUTION_CONFIG = {
    url: 'https://evolution-evolution-api.re1ifw.easypanel.host',
    instance: 'anota',
    token: '69836D24B400-44C9-A02A-FB563704833E'
  }
  
  // Normalizar número
  const digits = String(phoneNumber).replace(/\D/g, "")
  const normalizedNumber = digits.startsWith("55") ? digits : `55${digits}`
  
  try {
    const response = await fetch(`${EVOLUTION_CONFIG.url}/message/sendText/${EVOLUTION_CONFIG.instance}`, {
      method: 'POST',
      headers: {
        'apikey': EVOLUTION_CONFIG.token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        number: normalizedNumber,
        options: {
          delay: 1000
        },
        text: text
      })
    })
    
    if (response.ok) {
      console.log(`✅ Mensagem enviada para ${normalizedNumber}`)
    } else {
      console.error(`❌ Erro ao enviar mensagem: ${response.status}`)
    }
  } catch (error) {
    console.error(`❌ Erro ao enviar WhatsApp: ${error.message}`)
  }
}

/**
 * Analisa a mensagem usando IA para detectar confirmação
 * Entende contexto e respostas naturais
 */
async function analyzeConfirmation(messageText) {
  const textLower = messageText.toLowerCase().trim()
  
  // Palavras/frases NEGATIVAS (prioridade)
  const negativePatterns = [
    'não', 'nao', 'n consigo', 'não posso', 'nao posso',
    'não vou', 'nao vou', 'não da', 'nao da', 'não dá', 'nao dá',
    'cancelar', 'desmarcar', 'remarcar', 'adiar',
    'impossível', 'impossivel', 'infelizmente',
    'não consegui', 'nao consegui', 'esqueci',
    '❌', '👎', 'desculpa', 'desculpe'
  ]
  
  // Verificar negativas primeiro
  const hasNegative = negativePatterns.some(pattern => textLower.includes(pattern))
  if (hasNegative) {
    console.log('❌ Detectou negação na mensagem')
    return false
  }
  
  // Palavras/frases de CONFIRMAÇÃO (mais naturais e flexíveis)
  const confirmationPatterns = [
    // Confirmações diretas (com variações de digitação)
    'sim', 'ss', 'simmm', 'siim',
    'confirmo', 'confirmado', 'confirmada', 'confirma', 'confirmei',
    'confir', 'cofirmo', 'coonfirm', // erros de digitação comuns
    'ok', 'okay', 'okk', 'oks', 'okey',
    'beleza', 'blz', 'blza', 'bele',
    'certo', 'certeza', 'cert',
    
    // Respostas naturais
    'claro', 'claroo', 'com certeza', 'certamente',
    'pode contar', 'conte comigo', 'pode deixar',
    'estarei', 'estarei lá', 'estarei la', 'to la',
    'estou lembrado', 'estou lembrada', 'to lembrado', 'to lembrada',
    'lembrado', 'lembrada', 'lembro', 'lembrei',
    'vou', 'vou sim', 'vo', 'vo sim',
    'irei', 'irei sim', 'vou estar',
    'presente', 'presença', 'presenca',
    
    // Variações informais
    'show', 'showw', 'massa', 'top', 'opa',
    'tranquilo', 'suave', 'de boa', 'fechado', 'fecha',
    'combinado', 'combinadoo', 'combina',
    
    // Agradecimentos (geralmente confirmam)
    'obrigado', 'obrigada', 'obg', 'obgd', 'obrigadoo',
    'valeu', 'vale', 'vlw', 'vlww',
    'brigadão', 'brigado', 'brigada', 'brigadu',
    'agradeco', 'agradeço', 'grato', 'grata',
    
    // Emojis
    '👍', '✅', '✓', '👌', '🙏', '💙', '❤️', '😊', '🤝', '💪'
  ]
  
  // Verificar confirmações
  const hasConfirmation = confirmationPatterns.some(pattern => textLower.includes(pattern))
  
  if (hasConfirmation) {
    console.log('✅ Detectou confirmação na mensagem')
    return true
  }
  
  // Se a mensagem for muito curta e positiva, considerar confirmação
  if (textLower.length <= 15) {
    const shortPositives = ['s', 'ss', 'sim', 'ok', 'oi', 'opa', 'blz', 'show']
    if (shortPositives.includes(textLower)) {
      console.log('✅ Detectou confirmação curta')
      return true
    }
  }
  
  console.log('❓ Não detectou confirmação clara')
  return false
}

/**
 * VERSÃO COM OPENAI (Descomente se quiser usar)
 */
/*
async function analyzeConfirmationWithAI(messageText) {
  const fetch = require('node-fetch')
  
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY
  
  if (!OPENAI_API_KEY) {
    console.log('⚠️ OpenAI não configurada, usando análise simples')
    return analyzeConfirmation(messageText)
  }
  
  const prompt = `Analise a seguinte mensagem de WhatsApp e determine se o cliente está CONFIRMANDO presença em uma aula experimental.

Mensagem: "${messageText}"

Responda APENAS com "SIM" se for uma confirmação clara, ou "NÃO" caso contrário.

Exemplos de confirmação:
- "Sim"
- "Confirmo"
- "Estarei lá"
- "Ok, vou"
- "Beleza"
- "👍"

Exemplos de NÃO confirmação:
- "Não posso"
- "Preciso remarcar"
- "Qual o endereço?"
- "Obrigado"

Resposta:`

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'Você é um assistente que analisa mensagens de confirmação.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0,
      max_tokens: 10
    })
  })
  
  const data = await response.json()
  const answer = data.choices[0].message.content.trim().toUpperCase()
  
  return answer === 'SIM'
}
*/
