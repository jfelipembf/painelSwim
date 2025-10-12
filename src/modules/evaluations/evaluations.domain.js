import { EVALUATION_DEFAULT, TOPIC_EVALUATION_DEFAULT } from "./evaluations.types"

const sanitizeString = value => (value ?? "").toString().trim()
const toBoolean = value => value === true

// Mapear avaliação do banco para o formato da aplicação
export const mapEvaluation = record => {
  if (!record) return { ...EVALUATION_DEFAULT }

  return {
    ...EVALUATION_DEFAULT,
    id: record.id || null,
    idConfiguration: record.idConfiguration || null,
    idMember: record.idMember || null,
    idInstructor: record.idInstructor || null,
    idActivity: record.idActivity || null,
    lastEvaluationDate: record.lastEvaluationDate || null,
    topicEvaluations: record.topicEvaluations || [],
    active: toBoolean(record.active),
  }
}

// Construir payload para salvar no banco
export const buildEvaluationPayload = values => {
  const { id, ...rest } = values || {}

  return {
    idConfiguration: values?.idConfiguration || null,
    idMember: values?.idMember || null,
    idInstructor: values?.idInstructor || null,
    idActivity: values?.idActivity || null,
    lastEvaluationDate: values?.lastEvaluationDate || new Date().toISOString(),
    topicEvaluations: values?.topicEvaluations || [],
    active: values?.active !== undefined ? toBoolean(values?.active) : true,
  }
}

// Criar avaliação de tópico
export const createTopicEvaluation = (objective, topic, level, notes = "") => {
  return {
    idObjective: objective.id,
    objectiveName: objective.name,
    idTopic: topic.id,
    topicName: topic.name,
    idLevel: level.id,
    levelLabel: level.label,
    levelValue: level.value,
    evaluationDate: new Date().toISOString(),
    notes: sanitizeString(notes),
  }
}

// Obter última avaliação de um tópico
export const getLastTopicEvaluation = (evaluation, topicId) => {
  if (!evaluation || !evaluation.topicEvaluations) return null

  const topicEvals = evaluation.topicEvaluations.filter(e => e.idTopic === topicId)
  
  if (topicEvals.length === 0) return null

  // Ordenar por data e retornar a mais recente
  return topicEvals.sort((a, b) => 
    new Date(b.evaluationDate) - new Date(a.evaluationDate)
  )[0]
}

// Calcular progresso geral do aluno
export const calculateProgress = (evaluation, totalTopics) => {
  if (!evaluation || !evaluation.topicEvaluations || totalTopics === 0) {
    return 0
  }

  // Contar tópicos únicos avaliados
  const uniqueTopics = new Set(evaluation.topicEvaluations.map(e => e.idTopic))
  
  return Math.round((uniqueTopics.size / totalTopics) * 100)
}

// Obter nível médio do aluno
export const getAverageLevel = (evaluation) => {
  if (!evaluation || !evaluation.topicEvaluations || evaluation.topicEvaluations.length === 0) {
    return 0
  }

  // Pegar apenas a última avaliação de cada tópico
  const topicMap = new Map()
  
  evaluation.topicEvaluations.forEach(e => {
    const existing = topicMap.get(e.idTopic)
    if (!existing || new Date(e.evaluationDate) > new Date(existing.evaluationDate)) {
      topicMap.set(e.idTopic, e)
    }
  })

  // Calcular média dos valores
  const values = Array.from(topicMap.values()).map(e => e.levelValue)
  const sum = values.reduce((acc, val) => acc + val, 0)
  
  return Math.round((sum / values.length) * 10) / 10 // 1 casa decimal
}

// Validar avaliação antes de salvar
export const validateEvaluation = evaluation => {
  const errors = []

  if (!evaluation.idConfiguration) {
    errors.push("Turma é obrigatória")
  }

  if (!evaluation.idMember) {
    errors.push("Aluno é obrigatório")
  }

  if (!evaluation.idInstructor) {
    errors.push("Professor é obrigatório")
  }

  if (!evaluation.idActivity) {
    errors.push("Atividade é obrigatória")
  }

  return errors
}

// Validar avaliação de tópico
export const validateTopicEvaluation = topicEval => {
  const errors = []

  if (!topicEval.idObjective) {
    errors.push("Objetivo é obrigatório")
  }

  if (!topicEval.idTopic) {
    errors.push("Tópico é obrigatório")
  }

  if (!topicEval.idLevel) {
    errors.push("Nível é obrigatório")
  }

  return errors
}
