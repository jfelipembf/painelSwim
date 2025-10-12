export const EVALUATION_COLLECTION = "classEvaluations"

// Avaliação de aluno (1 documento por aluno/turma)
export const EVALUATION_DEFAULT = {
  id: null,
  idConfiguration: null,  // Turma
  idMember: null,         // Aluno
  idInstructor: null,     // Professor avaliador
  idActivity: null,       // Atividade (para buscar objectives/topics)
  lastEvaluationDate: null,
  
  // Array de avaliações por tópico (histórico completo)
  topicEvaluations: [],
  
  active: true,
}

// Item de avaliação de um tópico específico
export const TOPIC_EVALUATION_DEFAULT = {
  idObjective: null,      // ID do objetivo
  objectiveName: "",      // Nome do objetivo (desnormalizado para performance)
  idTopic: null,          // ID do tópico
  topicName: "",          // Nome do tópico (desnormalizado)
  idLevel: null,          // Nível atribuído
  levelLabel: "",         // Label do nível (desnormalizado)
  levelValue: 0,          // Valor do nível (desnormalizado)
  evaluationDate: null,   // Data desta avaliação
  notes: "",              // Observações do professor
}

export const EVALUATION_TABLE_COLUMNS = [
  { key: "member", label: "Aluno" },
  { key: "lastEvaluation", label: "Última Avaliação" },
  { key: "progress", label: "Progresso" },
  { key: "actions", label: "Ações" },
]
