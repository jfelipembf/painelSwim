/**
 * Firebase Cloud Function - Envio Automático de Confirmações D-1
 * Executa todos os dias às 10:00 (horário de Brasília)
 */

const {onSchedule} = require('firebase-functions/v2/scheduler')
const admin = require('firebase-admin')
const moment = require('moment-timezone')

// Inicializar Firebase Admin (se ainda não foi)
if (!admin.apps.length) {
  admin.initializeApp()
}

/**
 * Função agendada para enviar confirmações D-1
 * Cron: 0 10 * * * = Todo dia às 10:00
 */
exports.sendD1Confirmations = onSchedule({
  schedule: '0 10 * * *',
  timeZone: 'America/Sao_Paulo',
  region: 'southamerica-east1'
}, async (event) => {
    console.log('🔄 Iniciando envio de confirmações D-1...')
    
    const db = admin.firestore()
    const today = moment().tz('America/Sao_Paulo').startOf('day')
    const tomorrow = moment().tz('America/Sao_Paulo').add(1, 'day').startOf('day')
    const tomorrowStr = tomorrow.format('YYYY-MM-DD')
    
    console.log(`📅 Hoje: ${today.format('DD/MM/YYYY')}`)
    console.log(`📅 Amanhã: ${tomorrow.format('DD/MM/YYYY')}`)
    
    try {
      // Buscar leads com experimental agendada para amanhã
      const leadsSnapshot = await db.collection('leads')
        .where('experimental.scheduled', '==', true)
        .where('experimental.date', '==', tomorrowStr)
        .where('experimental.confirmedD1', '==', false)
        .get()
      
      console.log(`📊 Encontrados ${leadsSnapshot.size} leads com experimental amanhã`)
      
      let sent = 0
      let skipped = 0
      let errors = 0
      
      for (const doc of leadsSnapshot.docs) {
        const lead = { id: doc.id, ...doc.data() }
        const exp = lead.experimental
        
        // Verificar se já enviou lembrete
        if (exp.d1ReminderSent) {
          console.log(`⏭️ ${lead.name} - Lembrete já enviado`)
          skipped++
          continue
        }
        
        // Verificar se foi agendado hoje (não envia se agendou hoje para amanhã)
        const scheduledDate = moment(exp.scheduledAt).tz('America/Sao_Paulo').startOf('day')
        const daysFromSchedule = tomorrow.diff(scheduledDate, 'days')
        
        if (daysFromSchedule < 1) {
          console.log(`⏭️ ${lead.name} - Agendado hoje, não envia D-1`)
          skipped++
          continue
        }
        
        try {
          // Enviar WhatsApp para aluno
          await sendWhatsAppToStudent(lead)
          
          // Delay de 2 segundos
          await new Promise(resolve => setTimeout(resolve, 2000))
          
          // Enviar WhatsApp para professor (se tiver telefone)
          if (exp.teacherPhone) {
            await sendWhatsAppToTeacher(lead)
          }
          
          // Marcar como enviado
          await doc.ref.update({
            'experimental.d1ReminderSent': true,
            'experimental.d1ReminderSentAt': admin.firestore.FieldValue.serverTimestamp()
          })
          
          sent++
          console.log(`✅ ${lead.name} - Confirmação enviada`)
          
          // Delay de 2 segundos entre leads
          await new Promise(resolve => setTimeout(resolve, 2000))
        } catch (error) {
          console.error(`❌ Erro ao processar ${lead.name}:`, error)
          errors++
        }
      }
      
      console.log('📊 Resumo:')
      console.log(`   ✅ Enviados: ${sent}`)
      console.log(`   ⏭️ Ignorados: ${skipped}`)
      console.log(`   ❌ Erros: ${errors}`)
      
      return { sent, skipped, errors }
    } catch (error) {
      console.error('❌ Erro geral:', error)
      throw error
    }
  })

/**
 * Envia WhatsApp para o aluno
 */
async function sendWhatsAppToStudent(lead) {
  const { name, phone, experimental } = lead
  
  const formattedDate = moment(experimental.date).format('DD/MM/YYYY')
  const formattedDay = moment(experimental.date).locale('pt-br').format('dddd')
  
  const message = `Oi ${name.split(' ')[0]}, tudo bem? 😊\n\n` +
    `Passando pra te lembrar da nossa aula experimental amanhã às *${experimental.time}*! 🏊‍♂️\n\n` +
    `Qualquer dúvida, estou à disposição! 💙`
  
  await sendEvolutionWhatsApp(phone, message)
  console.log(`📤 WhatsApp enviado para aluno: ${name}`)
}

/**
 * Gera token único para confirmação
 */
function generateConfirmationToken(leadId) {
  const timestamp = Date.now()
  const data = `${leadId}:${timestamp}`
  return Buffer.from(data).toString('base64')
}

/**
 * Envia WhatsApp para o professor
 */
async function sendWhatsAppToTeacher(lead) {
  const { name, experimental } = lead
  
  const formattedDate = moment(experimental.date).format('DD/MM/YYYY')
  const formattedDay = moment(experimental.date).locale('pt-br').format('dddd')
  
  const message = `Olá Prof. ${experimental.teacherName}! 👋\n\n` +
    `Lembrete: Você tem uma aula experimental *amanhã*:\n\n` +
    `👤 Aluno(a): *${name}*\n` +
    `📅 *${formattedDay}, ${formattedDate}* às *${experimental.time}*\n\n` +
    `_A2 Aquática_`
  
  await sendEvolutionWhatsApp(experimental.teacherPhone, message)
  console.log(`📤 WhatsApp enviado para professor: ${experimental.teacherName}`)
}

/**
 * Envia mensagem via Evolution API
 */
async function sendEvolutionWhatsApp(number, text) {
  const evolutionUrl = process.env.EVOLUTION_API_URL || 'https://evo.a2aquatica.com.br'
  const evolutionToken = process.env.EVOLUTION_TOKEN || 'B6D711FCDE4D4FD5936E4F8E5C4E4C0D'
  const evolutionInstance = process.env.EVOLUTION_INSTANCE || 'a2aquatica'
  
  if (!evolutionUrl || !evolutionToken || !evolutionInstance) {
    throw new Error('Configurações da Evolution API não encontradas')
  }
  
  const fetch = require('node-fetch')
  
  const response = await fetch(`${evolutionUrl}/message/sendText/${evolutionInstance}`, {
    method: 'POST',
    headers: {
      'apikey': evolutionToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      number: number,
      text: text
    })
  })
  
  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Erro ao enviar WhatsApp: ${error}`)
  }
  
  return await response.json()
}
