/**
 * Firebase Cloud Function - Envio de Mensagens de Aniversário
 * 
 * Executa todos os dias às 9h (horário de Brasília)
 * Busca aniversariantes do dia e envia mensagem de parabéns
 * 
 * OTIMIZAÇÃO:
 * - Usa campo 'birthdayMonthDay' (formato MM-DD) para query eficiente
 * - Apenas 1 read por aniversariante (não busca todos os membros)
 * - Custo estimado: ~R$ 0,002/mês para 100 alunos
 */

const { onSchedule } = require('firebase-functions/v2/scheduler')
const admin = require('firebase-admin')
const moment = require('moment-timezone')
const { sendText, sendImage } = require('./utils/evolution')

// Inicializar Firebase Admin (se ainda não foi)
if (!admin.apps.length) {
  admin.initializeApp()
}

const db = admin.firestore()

/**
 * Formata data para MM-DD (ex: 12-25 para 25 de dezembro)
 */
const formatMonthDay = (date) => {
  return moment(date).format('MM-DD')
}

/**
 * Busca aniversariantes do dia
 * Busca todos os membros ativos/inativos e filtra por data de aniversário
 */
const getTodayBirthdays = async () => {
  const today = moment().tz('America/Sao_Paulo').format('MM-DD')
  
  console.log(`🎂 Buscando aniversariantes de ${today}...`)
  
  try {
    // Busca todos os membros ativos e inativos
    const snapshot = await db
      .collection('members')
      .where('status', 'in', ['active', 'inactive'])
      .get()
    
    if (snapshot.empty) {
      console.log('📭 Nenhum membro encontrado')
      return []
    }
    
    console.log(`📊 Total de membros: ${snapshot.size}`)
    
    const birthdays = []
    
    snapshot.forEach(doc => {
      const data = doc.data()
      
      // Pula se não tem birthDate
      if (!data.birthDate) return
      
      // Formata birthDate para MM-DD
      const birthDateFormatted = formatMonthDay(data.birthDate)
      
      // Se é aniversariante de hoje
      if (birthDateFormatted === today) {
        // Valida se tem telefone
        if (!data.phone) {
          console.warn(`⚠️ ${data.fullName || data.firstName} sem telefone cadastrado`)
          return
        }
        
        birthdays.push({
          id: doc.id,
          name: data.fullName || `${data.firstName} ${data.lastName}`.trim(),
          firstName: data.firstName,
          phone: data.phone,
          birthDate: data.birthDate
        })
      }
    })
    
    console.log(`✅ ${birthdays.length} aniversariante(s) encontrado(s)`)
    return birthdays
  } catch (error) {
    console.error('❌ Erro ao buscar aniversariantes:', error)
    throw error
  }
}

/**
 * Templates de mensagens de aniversário (escolhidos aleatoriamente)
 */
const birthdayMessageTemplates = [
  // Template 1 - Clássico
  (firstName) => `🎉🎂 Parabéns, ${firstName}! 🎂🎉

Hoje é um dia muito especial e toda a equipe da *A2 Aquática* quer te desejar um feliz aniversário! 🏊‍♂️💙

Que você tenha um dia incrível, cheio de alegrias e realizações!

Feliz Aniversário! 🎈🎁

_Equipe A2 Aquática_ 💙`,

  // Template 2 - Motivacional
  (firstName) => `🎊 Feliz Aniversário, ${firstName}! 🎊

Que este novo ano seja repleto de conquistas dentro e fora da piscina! 🏊‍♂️✨

A família *A2 Aquática* está aqui torcendo por você sempre! 💙

Aproveite muito seu dia especial! 🎉🎁

_Equipe A2 Aquática_ 💙`,

  // Template 3 - Descontraído
  (firstName) => `🎂🎉 Eba! É aniversário do(a) ${firstName}! 🎉🎂

A equipe da *A2 Aquática* deseja um dia maravilhoso pra você! 🏊‍♂️💙

Que venham muitas braçadas, muitas conquistas e muita felicidade! 🌊✨

Parabéns! 🎈🎁

_Equipe A2 Aquática_ 💙`,

  // Template 4 - Inspirador
  (firstName) => `🎉 Parabéns, ${firstName}! 🎉

Hoje celebramos você e tudo que conquista a cada treino! 🏊‍♂️💪

A *A2 Aquática* te deseja um ano cheio de saúde, alegria e muitas vitórias! 💙

Feliz Aniversário! 🎂🎈

_Equipe A2 Aquática_ 💙`,

  // Template 5 - Carinhoso
  (firstName) => `💙 ${firstName}, hoje é seu dia! 💙

A família *A2 Aquática* te deseja um feliz aniversário cheio de amor, saúde e realizações! 🎉🏊‍♂️

Que você continue nadando em direção aos seus sonhos! 🌊✨

Parabéns! 🎂🎁

_Equipe A2 Aquática_ 💙`,

  // Template 6 - Energético
  (firstName) => `🎊🎂 ${firstName}, Feliz Aniversário! 🎂🎊

Que seu dia seja tão incrível quanto suas braçadas na piscina! 🏊‍♂️💙

A *A2 Aquática* te deseja muita energia, saúde e felicidade! ✨

Aproveite cada momento! 🎉🎈

_Equipe A2 Aquática_ 💙`
]

/**
 * Seleciona uma mensagem aleatória
 */
const getRandomBirthdayMessage = (firstName) => {
  const randomIndex = Math.floor(Math.random() * birthdayMessageTemplates.length)
  return birthdayMessageTemplates[randomIndex](firstName)
}

/**
 * Envia mensagem de aniversário
 */
const sendBirthdayMessage = async (member) => {
  const firstName = member.firstName || member.name.split(' ')[0]
  
  // Seleciona mensagem aleatória
  const message = getRandomBirthdayMessage(firstName)

  try {
    await sendText(member.phone, message, { delay: 1000 })
    
    console.log(`✅ Mensagem enviada para ${member.name} (${member.phone})`)
    
    // Registra envio no Firestore
    await db.collection('members').doc(member.id).update({
      lastBirthdayMessageSent: admin.firestore.FieldValue.serverTimestamp(),
      lastBirthdayMessageYear: moment().year()
    })
    
    return { success: true, member: member.name }
  } catch (error) {
    console.error(`❌ Erro ao enviar para ${member.name}:`, error)
    return { success: false, member: member.name, error: error.message }
  }
}

/**
 * Cloud Function principal
 * Executa todos os dias às 9h (horário de Brasília)
 */
exports.sendBirthdayMessages = onSchedule({
  schedule: '0 9 * * *', // Todos os dias às 9h
  timeZone: 'America/Sao_Paulo',
  timeoutSeconds: 300,
  memory: '256MiB'
}, async (event) => {
  console.log('🎂 Iniciando envio de mensagens de aniversário...')
  
  try {
    // Busca aniversariantes do dia
    const birthdays = await getTodayBirthdays()
    
    if (birthdays.length === 0) {
      console.log('📭 Nenhum aniversariante hoje. Finalizando.')
      return { success: true, sent: 0, message: 'Nenhum aniversariante hoje' }
    }
    
    console.log(`📨 Enviando mensagens para ${birthdays.length} aniversariante(s)...`)
    
    // Envia mensagens com delay entre elas
    const results = []
    for (const member of birthdays) {
      const result = await sendBirthdayMessage(member)
      results.push(result)
      
      // Delay de 3-5 segundos entre mensagens
      const delay = Math.floor(Math.random() * 2000) + 3000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
    
    const successCount = results.filter(r => r.success).length
    const failCount = results.filter(r => !r.success).length
    
    console.log(`✅ Processamento concluído: ${successCount} enviadas, ${failCount} falharam`)
    
    return {
      success: true,
      sent: successCount,
      failed: failCount,
      total: birthdays.length,
      results
    }
  } catch (error) {
    console.error('❌ Erro no processamento:', error)
    throw error
  }
})

/**
 * Função HTTP para testar manualmente
 */
const { onRequest } = require('firebase-functions/v2/https')

exports.sendBirthdayMessagesManual = onRequest({
  timeoutSeconds: 300,
  memory: '256MiB'
}, async (req, res) => {
  try {
    console.log('🧪 Teste manual de mensagens de aniversário')
    
    const birthdays = await getTodayBirthdays()
    
    if (birthdays.length === 0) {
      return res.json({
        success: true,
        message: 'Nenhum aniversariante hoje',
        sent: 0
      })
    }
    
    const results = []
    for (const member of birthdays) {
      const result = await sendBirthdayMessage(member)
      results.push(result)
      
      const delay = Math.floor(Math.random() * 2000) + 3000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
    
    const successCount = results.filter(r => r.success).length
    const failCount = results.filter(r => !r.success).length
    
    return res.json({
      success: true,
      sent: successCount,
      failed: failCount,
      total: birthdays.length,
      birthdays: results
    })
  } catch (error) {
    console.error('Erro:', error)
    return res.status(500).json({
      success: false,
      error: error.message
    })
  }
})
