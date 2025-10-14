/**
 * DELETAR SESSÕES FUTURAS AO DEFINIR DATA FINAL
 * 
 * Esta Cloud Function deleta sessões futuras quando uma turma recebe endDate
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')

// Inicializar Firebase Admin (se ainda não foi)
if (!admin.apps.length) {
  admin.initializeApp()
}

const firestore = admin.firestore()

/**
 * Função callable para deletar sessões futuras
 */
exports.deleteFutureSessions = onCall(async (request) => {
  const { classId, endDate } = request.data || {}
  
  console.log(`🗑️  Deletando sessões futuras da turma ${classId} após ${endDate}`)
  
  try {
    // Validar parâmetros
    if (!classId || !endDate) {
      throw new HttpsError('invalid-argument', 'classId e endDate são obrigatórios')
    }
    
    const endDateObj = new Date(endDate)
    endDateObj.setHours(23, 59, 59, 999)
    const endDateStr = endDateObj.toISOString().split('T')[0]
    
    // Buscar sessões futuras após a data final
    const futureSessionsSnapshot = await firestore
      .collection('classSessions')
      .where('idConfiguration', '==', classId)
      .where('activityDate', '>', endDateStr)
      .get()
    
    if (futureSessionsSnapshot.empty) {
      console.log(`ℹ️  Nenhuma sessão futura encontrada`)
      return {
        success: true,
        deletedCount: 0,
        message: 'Nenhuma sessão futura para deletar'
      }
    }
    
    console.log(`📊 Encontradas ${futureSessionsSnapshot.size} sessões futuras para deletar`)
    
    // Deletar em batch
    const batch = firestore.batch()
    
    futureSessionsSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref)
    })
    
    await batch.commit()
    
    console.log(`✅ ${futureSessionsSnapshot.size} sessões deletadas com sucesso`)
    
    return {
      success: true,
      deletedCount: futureSessionsSnapshot.size,
      message: `${futureSessionsSnapshot.size} sessões futuras deletadas com sucesso`
    }
  } catch (error) {
    console.error('❌ Erro ao deletar sessões futuras:', error)
    throw new HttpsError('internal', error.message)
  }
})

/**
 * Função callable para validar se pode definir endDate
 * (verifica se há matrículas ativas)
 */
exports.validateClassEndDate = onCall(async (request) => {
  const { classId } = request.data || {}
  
  console.log(`🔍 Validando endDate para turma ${classId}`)
  
  try {
    if (!classId) {
      throw new HttpsError('invalid-argument', 'classId é obrigatório')
    }
    
    // Buscar matrículas ativas
    const enrollmentsSnapshot = await firestore
      .collection('classEnrollments')
      .where('idConfiguration', '==', classId)
      .where('active', '==', true)
      .where('removed', '==', false)
      .get()
    
    const activeEnrollments = enrollmentsSnapshot.docs.filter(doc => {
      const data = doc.data()
      return data.status !== 'cancelled'
    })
    
    if (activeEnrollments.length > 0) {
      console.log(`⚠️  ${activeEnrollments.length} matrículas ativas encontradas`)
      
      return {
        valid: false,
        count: activeEnrollments.length,
        message: `Não é possível finalizar a turma. Existem ${activeEnrollments.length} aluno(s) matriculado(s). Remova as matrículas primeiro.`
      }
    }
    
    console.log(`✅ Nenhuma matrícula ativa, pode definir endDate`)
    
    return {
      valid: true,
      count: 0,
      message: 'Turma pode ser finalizada'
    }
  } catch (error) {
    console.error('❌ Erro ao validar endDate:', error)
    throw new HttpsError('internal', error.message)
  }
})

/**
 * Função callable para deletar sessões a partir da data atual (mantém histórico passado)
 */
exports.deleteUpcomingSessions = onCall(async request => {
  const { classId, fromDate } = request.data || {}

  console.log(`🧹 Limpando sessões futuras da turma ${classId} a partir de ${fromDate || 'hoje'}`)

  try {
    if (!classId) {
      throw new HttpsError("invalid-argument", "classId é obrigatório")
    }

    const baseDate = fromDate ? new Date(fromDate) : new Date()
    baseDate.setHours(0, 0, 0, 0)
    const baseDateStr = baseDate.toISOString().split("T")[0]

    const upcomingSnapshot = await firestore
      .collection("classSessions")
      .where("idConfiguration", "==", classId)
      .where("activityDate", ">=", baseDateStr)
      .get()

    if (upcomingSnapshot.empty) {
      console.log("ℹ️ Nenhuma sessão futura encontrada para remover")
      return {
        success: true,
        deletedCount: 0,
        message: "Nenhuma sessão futura encontrada para remover",
      }
    }

    const batch = firestore.batch()
    upcomingSnapshot.docs.forEach(doc => batch.delete(doc.ref))
    await batch.commit()

    console.log(`✅ ${upcomingSnapshot.size} sessões removidas`)
    return {
      success: true,
      deletedCount: upcomingSnapshot.size,
      message: `${upcomingSnapshot.size} sessões removidas a partir de ${baseDateStr}`,
    }
  } catch (error) {
    console.error("❌ Erro ao deletar sessões futuras:", error)
    throw new HttpsError("internal", error.message)
  }
})
