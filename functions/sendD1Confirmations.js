/**
 * Firebase Cloud Function - Envio Automático de Confirmações D-1
 * Executa todos os dias às 10:00 (horário de Brasília)
 */

const { onSchedule } = require('firebase-functions/v2/scheduler')
const admin = require('firebase-admin')
const moment = require('moment-timezone')
const { sendText } = require('./utils/evolution')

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

async function sendWhatsAppToStudent(lead) {
  const { name, phone, experimental } = lead

  const formattedDate = moment(experimental.date).format('DD/MM/YYYY')
  const formattedDay = moment(experimental.date).locale('pt-br').format('dddd')
  const firstName = name.split(' ')[0]

  const message = [
    `Oi ${firstName}, tudo bem? 😊`,
    `Passando pra te lembrar da nossa aula experimental amanhã às *${experimental.time}*! 🏊‍♂️`,
    `Qualquer dúvida, estou à disposição! 💙` ,
  ].join('\n\n')


  await sendText(phone, message, { delay: 0 })
  console.log(`📤 WhatsApp enviado para aluno: ${name} (${formattedDay}, ${formattedDate})`)
}


async function sendWhatsAppToTeacher(lead) {
  const { name, experimental } = lead

  const formattedDate = moment(experimental.date).format('DD/MM/YYYY')
  const formattedDay = moment(experimental.date).locale('pt-br').format('dddd')

  const message = [
    `Olá Prof. ${experimental.teacherName}! 👋`,
    `Lembrete: Você tem uma aula experimental *amanhã*:` ,
    `👤 Aluno(a): *${name}*`,
    `📅 *${formattedDay}, ${formattedDate}* às *${experimental.time}*`,
    `_A2 Aquática_` ,
  ].join('\n\n')


  await sendText(experimental.teacherPhone, message, { delay: 500 })
  console.log(`📤 WhatsApp enviado para professor: ${experimental.teacherName}`)
}
