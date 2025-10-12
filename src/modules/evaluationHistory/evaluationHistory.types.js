/**
 * EVALUATION HISTORY MODULE - Types & Constants
 * Define tipos e constantes para histórico de avaliações por período
 */

// ============================================
// COLLECTIONS (Firebase)
// ============================================

export const EVALUATION_HISTORY_COLLECTIONS = {
  EVALUATION_HISTORY: "evaluationHistory",
}

// ============================================
// DEFAULT VALUES
// ============================================

export const EVALUATION_HISTORY_DEFAULT = {
  id: null,
  idMember: null,
  idConfiguration: null,
  idActivity: null,
  idInstructor: null,
  idEvaluationReport: null, // Referência ao período de avaliação
  reportStartDate: null,
  reportEndDate: null,
  topicEvaluations: [], // Array de { idObjective, idTopic, idLevel, levelValue, levelLabel, notes, evaluatedAt }
  createdAt: null,
  updatedAt: null,
}

// ============================================
// TOPIC EVALUATION STRUCTURE
// ============================================

export const TOPIC_EVALUATION_DEFAULT = {
  idObjective: null,
  objectiveName: null,
  idTopic: null,
  topicName: null,
  idLevel: null,
  levelValue: null,
  levelLabel: null,
  notes: "",
  evaluatedAt: null,
}
