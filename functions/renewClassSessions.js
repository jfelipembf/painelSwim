/**
 * RENOVAÇÃO AUTOMÁTICA DE SESSÕES DE TURMAS
 * 
 * Esta Cloud Function roda automaticamente toda semana (domingo 00:00)
 * e renova as sessões das turmas ativas.
 * 
 * Lógica:
 * - Busca todas as turmas ativas (active=true e sem endDate ou endDate futuro)
 * - Para cada turma, verifica se há pelo menos 4 semanas de sessões futuras
 * - Se não houver, gera mais 8 semanas de sessões
 * - Respeita o endDate da turma (não gera sessões após essa data)
 */

const { onSchedule } = require('firebase-functions/v2/scheduler')
const { onCall } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')

// Inicializar Firebase Admin (se ainda não foi)
if (!admin.apps.length) {
  admin.initializeApp()
}

const firestore = admin.firestore()

/**
 * Gera sessões para uma turma respeitando endDate
 */
async function generateSessionsForClass(classId, classData, weeksToGenerate = 8) {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    // Calcular data final
    let endDate = new Date(today)
    endDate.setDate(endDate.getDate() + (weeksToGenerate * 7))
    
    // Se a turma tem endDate, usar ela como limite
    if (classData.endDate) {
      const classEndDate = new Date(classData.endDate)
      classEndDate.setHours(23, 59, 59, 999)
      
      if (classEndDate < endDate) {
        endDate = classEndDate
      }
    }
    
    const weekday = classData.weekday
    const sessions = []
    
    // Encontrar o próximo dia da semana correto
    let currentDate = new Date(today)
    while (currentDate.getDay() !== weekday) {
      currentDate.setDate(currentDate.getDate() + 1)
    }
    
    // Gerar sessões semanais até a data final
    while (currentDate <= endDate) {
      const sessionDate = currentDate.toISOString().split('T')[0]
      
      // Verificar se já existe sessão para esta data
      const existingSession = await firestore
        .collection('classSessions')
        .where('idConfiguration', '==', classId)
        .where('activityDate', '==', sessionDate)
        .limit(1)
        .get()
      
      if (existingSession.empty) {
        const sessionData = {
          idConfiguration: classId,
          idActivity: classData.idService,
          idArea: classData.idArea,
          idInstructor: classData.idInstructor,
          activityDate: sessionDate,
          startTime: classData.startTime,
          endTime: classData.endTime,
          capacity: classData.maxCapacity || 10,
          ocupation: 0,
          status: 1, // AVAILABLE
          allowChoosingSpot: false,
          confirmed: false,
          cancelled: false,
          cancelReason: '',
          notes: '',
          active: true,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }
        
        sessions.push(sessionData)
      }
      
      // Avançar para próxima semana
      currentDate.setDate(currentDate.getDate() + 7)
    }
    
    // Criar sessões em batch
    if (sessions.length > 0) {
      const batch = firestore.batch()
      
      sessions.forEach(sessionData => {
        const sessionRef = firestore.collection('classSessions').doc()
        batch.set(sessionRef, sessionData)
      })
      
      await batch.commit()
      console.log(`✅ Turma ${classId}: ${sessions.length} sessões criadas`)
    } else {
      console.log(`ℹ️  Turma ${classId}: Nenhuma sessão nova necessária`)
    }
    
    return sessions.length
  } catch (error) {
    console.error(`❌ Erro ao gerar sessões para turma ${classId}:`, error)
    throw error
  }
}

/**
 * Função agendada que roda toda semana
 */
exports.renewClassSessions = onSchedule({ schedule: 'every sunday 00:00', timeZone: 'America/Sao_Paulo' }, async (context) => {
    console.log('🔄 Iniciando renovação automática de sessões...')
    
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      // Buscar turmas ativas
      const classesSnapshot = await firestore
        .collection('adminClasses')
        .where('active', '==', true)
        .get()
      
      console.log(`📊 Total de turmas ativas: ${classesSnapshot.size}`)
      
      let totalSessionsCreated = 0
      let classesProcessed = 0
      
      for (const classDoc of classesSnapshot.docs) {
        const classData = classDoc.data()
        const classId = classDoc.id
        
        // Se a turma tem endDate e já passou, pular
        if (classData.endDate) {
          const endDate = new Date(classData.endDate)
          endDate.setHours(23, 59, 59, 999)
          
          if (endDate < today) {
            console.log(`⏭️  Turma ${classId}: Já finalizada (${classData.endDate})`)
            continue
          }
        }
        
        // Buscar sessões futuras desta turma
        const futureSessions = await firestore
          .collection('classSessions')
          .where('idConfiguration', '==', classId)
          .where('activityDate', '>=', today.toISOString().split('T')[0])
          .orderBy('activityDate', 'asc')
          .get()
        
        console.log(`📅 Turma ${classId}: ${futureSessions.size} sessões futuras`)
        
        // Se tem menos de 4 semanas de sessões futuras, gerar mais
        if (futureSessions.size < 4) {
          const created = await generateSessionsForClass(classId, classData, 8)
          totalSessionsCreated += created
          classesProcessed++
        } else {
          console.log(`✅ Turma ${classId}: Já tem sessões suficientes`)
        }
      }
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log(`🎉 Renovação concluída!`)
      console.log(`   Turmas processadas: ${classesProcessed}`)
      console.log(`   Sessões criadas: ${totalSessionsCreated}`)
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      
      return null
    } catch (error) {
      console.error('❌ Erro na renovação automática:', error)
      throw error
    }
  })

/**
 * Função callable para renovação manual (para testes)
 */
exports.renewClassSessionsManual = onCall(async (request) => {
  console.log('🔄 Renovação manual de sessões iniciada...')
  
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const classesSnapshot = await firestore
      .collection('adminClasses')
      .where('active', '==', true)
      .get()
    
    let totalSessionsCreated = 0
    
    for (const classDoc of classesSnapshot.docs) {
      const classData = classDoc.data()
      const classId = classDoc.id
      
      if (classData.endDate) {
        const endDate = new Date(classData.endDate)
        if (endDate < today) continue
      }
      
      const futureSessions = await firestore
        .collection('classSessions')
        .where('idConfiguration', '==', classId)
        .where('activityDate', '>=', today.toISOString().split('T')[0])
        .get()
      
      if (futureSessions.size < 4) {
        const created = await generateSessionsForClass(classId, classData, 8)
        totalSessionsCreated += created
      }
    }
    
    return {
      success: true,
      sessionsCreated: totalSessionsCreated,
      message: `${totalSessionsCreated} sessões criadas com sucesso!`
    }
  } catch (error) {
    console.error('❌ Erro na renovação manual:', error)
    return {
      success: false,
      error: error.message
    }
  }
})

