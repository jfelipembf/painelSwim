/**
 * EVALUATION HISTORY MODULE - Business Logic
 * Regras de negócio, validações e transformações
 */

// ============================================
// VALIDATION
// ============================================

/**
 * Verifica se estamos dentro do período de avaliação
 */
export const isWithinEvaluationPeriod = evaluationReport => {
  if (!evaluationReport || !evaluationReport.active) {
    return false
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const startDate = new Date(evaluationReport.startDate)
  startDate.setHours(0, 0, 0, 0)

  const endDate = new Date(evaluationReport.endDate)
  endDate.setHours(23, 59, 59, 999)

  return today >= startDate && today <= endDate
}

/**
 * Formata período de avaliação para exibição
 */
export const formatEvaluationPeriod = evaluationReport => {
  if (!evaluationReport) return "Não definido"

  const startDate = new Date(evaluationReport.startDate).toLocaleDateString("pt-BR")
  const endDate = new Date(evaluationReport.endDate).toLocaleDateString("pt-BR")

  return `${startDate} a ${endDate}`
}

/**
 * Encontra o período de avaliação ativo
 */
export const findActivePeriod = evaluationReports => {
  if (!evaluationReports || evaluationReports.length === 0) {
    return null
  }

  return evaluationReports.find(report => isWithinEvaluationPeriod(report)) || null
}

/**
 * Encontra o próximo período de avaliação
 */
export const findNextPeriod = evaluationReports => {
  if (!evaluationReports || evaluationReports.length === 0) {
    return null
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const futurePeriods = evaluationReports
    .filter(report => {
      if (!report.active) return false
      const startDate = new Date(report.startDate)
      startDate.setHours(0, 0, 0, 0)
      return startDate > today
    })
    .sort((a, b) => {
      const dateA = new Date(a.startDate)
      const dateB = new Date(b.startDate)
      return dateA - dateB
    })

  return futurePeriods[0] || null
}

// ============================================
// TOPIC EVALUATION HELPERS
// ============================================

/**
 * Encontra a última avaliação de um tópico específico
 */
export const findLastTopicEvaluation = (evaluationHistory, topicId) => {
  if (!evaluationHistory || !evaluationHistory.topicEvaluations) {
    return null
  }

  // Filtrar avaliações do tópico e ordenar por data (mais recente primeiro)
  const topicEvals = evaluationHistory.topicEvaluations
    .filter(ev => ev.idTopic === topicId)
    .sort((a, b) => {
      const dateA = a.evaluatedAt?.toDate?.() || new Date(0)
      const dateB = b.evaluatedAt?.toDate?.() || new Date(0)
      return dateB - dateA
    })

  return topicEvals[0] || null
}

/**
 * Constrói payload para criar/atualizar histórico de avaliação
 */
export const buildEvaluationHistoryPayload = (
  idMember,
  idConfiguration,
  idActivity,
  idInstructor,
  evaluationReport,
  topicEvaluations
) => {
  return {
    idMember,
    idConfiguration,
    idActivity,
    idInstructor,
    idEvaluationReport: evaluationReport.id,
    reportStartDate: evaluationReport.startDate,
    reportEndDate: evaluationReport.endDate,
    topicEvaluations: topicEvaluations || [],
  }
}

/**
 * Adiciona ou atualiza avaliação de um tópico no histórico
 */
export const upsertTopicEvaluation = (
  existingTopicEvaluations,
  objective,
  topic,
  level,
  notes = ""
) => {
  const newEvaluation = {
    idObjective: objective.id,
    objectiveName: objective.name,
    idTopic: topic.id,
    topicName: topic.name,
    idLevel: level.id,
    levelValue: level.value,
    levelLabel: level.label,
    notes,
    evaluatedAt: new Date(),
  }

  // Verificar se já existe avaliação para este tópico
  const existingIndex = existingTopicEvaluations.findIndex(
    ev => ev.idTopic === topic.id
  )

  if (existingIndex >= 0) {
    // Atualizar avaliação existente
    const updated = [...existingTopicEvaluations]
    updated[existingIndex] = newEvaluation
    return updated
  } else {
    // Adicionar nova avaliação
    return [...existingTopicEvaluations, newEvaluation]
  }
}

/**
 * Obtém o nível default (menor valor) de uma lista de níveis
 */
export const getDefaultLevel = levels => {
  if (!levels || levels.length === 0) return null

  const activeLevels = levels.filter(l => l.active)
  if (activeLevels.length === 0) return null

  return activeLevels.reduce((min, level) => {
    return level.value < min.value ? level : min
  }, activeLevels[0])
}
