// ==================== COLEÇÕES ====================

export const TICKETS_COLLECTION = "tickets"
export const TICKET_TIMELINE_COLLECTION = "ticketTimeline"

// ==================== ESTÁGIOS DO TICKET (SIMPLIFICADO) ====================

export const TICKET_STAGES = {
  INBOX: "inbox",
  IN_PROGRESS: "em_andamento",
  WAITING: "aguardando",
  SCHEDULED: "agendado",
  COMPLETED: "concluido"
}

// Sub-status internos do card (checkboxes)
export const TICKET_SUBSTATUS = {
  // Em Andamento
  TRIAGED: "triado",
  ASSIGNED: "atribuido",
  WORKING: "trabalhando",
  
  // Aguardando
  WAITING_STUDENT: "aguardando_aluno",
  WAITING_TEACHER: "aguardando_professor",
  WAITING_MANAGEMENT: "aguardando_gerencia",
  
  // Concluído
  RESOLVED: "resolvido",
  DOCUMENTED: "documentado"
}

export const TICKET_STAGE_LABELS = {
  [TICKET_STAGES.INBOX]: "📥 Inbox (Triagem)",
  [TICKET_STAGES.IN_PROGRESS]: "🔜 Em Andamento",
  [TICKET_STAGES.WAITING]: "⏰ Aguardando",
  [TICKET_STAGES.IMPORTANT]: "🟡 Importante (P2)",
  [TICKET_STAGES.NORMAL]: "🟢 Normal (P3)",
  [TICKET_STAGES.WAITING_STUDENT]: "👥 Aguardando Aluno",
  [TICKET_STAGES.WAITING_TEACHER]: "👨‍🏫 Aguardando Professor",
  [TICKET_STAGES.WAITING_MANAGEMENT]: "👔 Aguardando Gerência",
  [TICKET_STAGES.SCHEDULED]: "📆 Agendado",
  [TICKET_STAGES.BROADCAST]: "📢 Comunicados",
  [TICKET_STAGES.RESOLVED]: "✅ Concluído"
}

// ==================== COLUNAS PRÉ-CONFIGURADAS (SIMPLIFICADO) ====================

export const DEFAULT_TICKET_COLUMNS = [
  { 
    id: "inbox", 
    name: "Inbox", 
    order: 0,
    description: "Triagem inicial",
    color: "#95a5a6",
    icon: "mdi-inbox",
    substeps: [
      { id: "triaged", label: "Ticket triado", icon: "mdi-check-circle" },
      { id: "assigned", label: "Responsável atribuído", icon: "mdi-account-check" }
    ]
  },
  { 
    id: "em_andamento", 
    name: "Em Andamento", 
    order: 1,
    description: "Sendo resolvido",
    color: "#3498db",
    icon: "mdi-progress-clock",
    substeps: [
      { id: "working", label: "Em execução", icon: "mdi-cog" },
      { id: "testing", label: "Testando solução", icon: "mdi-test-tube" }
    ]
  },
  { 
    id: "aguardando", 
    name: "Aguardando", 
    order: 2,
    description: "Aguardando retorno",
    color: "#f39c12",
    icon: "mdi-clock-alert",
    substeps: [
      { id: "waiting_student", label: "Aguardando aluno", icon: "mdi-account-clock" },
      { id: "waiting_teacher", label: "Aguardando professor", icon: "mdi-school" },
      { id: "waiting_management", label: "Aguardando gerência", icon: "mdi-briefcase" }
    ]
  },
  { 
    id: "agendado", 
    name: "Agendado", 
    order: 3,
    description: "Data futura definida",
    color: "#16a085",
    icon: "mdi-calendar-clock"
  },
  { 
    id: "concluido", 
    name: "Concluído", 
    order: 4,
    description: "Resolvido",
    color: "#27ae60",
    icon: "mdi-check-circle",
    substeps: [
      { id: "resolved", label: "Problema resolvido", icon: "mdi-check" },
      { id: "documented", label: "Documentado", icon: "mdi-file-document" }
    ]
  }
]

// ==================== TIPOS DE TICKET ====================

export const TICKET_TYPES = {
  CANCELLATION: "cancelamento",
  RESCHEDULE: "remarcacao",
  CLASS_CHANGE: "troca_turma",
  COMPLAINT: "reclamacao",
  QUESTION: "duvida",
  FINANCIAL: "financeiro",
  DOCUMENTS: "documentos",
  MAINTENANCE: "manutencao",
  TEAM_INFO: "informativo_equipe",
  STUDENT_INFO: "informativo_aluno",
  EVALUATION: "avaliacao",
  OTHER: "outro"
}

export const TICKET_TYPE_LABELS = {
  [TICKET_TYPES.CANCELLATION]: "Cancelamento/Trancamento",
  [TICKET_TYPES.RESCHEDULE]: "Remarcação",
  [TICKET_TYPES.CLASS_CHANGE]: "Troca de Turma",
  [TICKET_TYPES.COMPLAINT]: "Reclamação",
  [TICKET_TYPES.QUESTION]: "Dúvida",
  [TICKET_TYPES.FINANCIAL]: "Financeiro",
  [TICKET_TYPES.DOCUMENTS]: "Documentos",
  [TICKET_TYPES.MAINTENANCE]: "Manutenção",
  [TICKET_TYPES.TEAM_INFO]: "Informativo Equipe",
  [TICKET_TYPES.STUDENT_INFO]: "Informativo Aluno",
  [TICKET_TYPES.EVALUATION]: "Avaliação",
  [TICKET_TYPES.OTHER]: "Outro"
}

export const TICKET_TYPE_ICONS = {
  [TICKET_TYPES.CANCELLATION]: "mdi-close-circle",
  [TICKET_TYPES.RESCHEDULE]: "mdi-calendar-refresh",
  [TICKET_TYPES.CLASS_CHANGE]: "mdi-swap-horizontal",
  [TICKET_TYPES.COMPLAINT]: "mdi-alert-circle",
  [TICKET_TYPES.QUESTION]: "mdi-help-circle",
  [TICKET_TYPES.FINANCIAL]: "mdi-currency-usd",
  [TICKET_TYPES.DOCUMENTS]: "mdi-file-document",
  [TICKET_TYPES.MAINTENANCE]: "mdi-tools",
  [TICKET_TYPES.TEAM_INFO]: "mdi-account-group",
  [TICKET_TYPES.STUDENT_INFO]: "mdi-information",
  [TICKET_TYPES.EVALUATION]: "mdi-clipboard-check",
  [TICKET_TYPES.OTHER]: "mdi-dots-horizontal"
}

// ==================== PRIORIDADES ====================

export const TICKET_PRIORITIES = {
  P1: "P1",
  P2: "P2",
  P3: "P3"
}

export const TICKET_PRIORITY_LABELS = {
  [TICKET_PRIORITIES.P1]: "🔴 P1 - Urgente",
  [TICKET_PRIORITIES.P2]: "🟡 P2 - Importante",
  [TICKET_PRIORITIES.P3]: "🟢 P3 - Normal"
}

export const TICKET_PRIORITY_COLORS = {
  [TICKET_PRIORITIES.P1]: "danger",
  [TICKET_PRIORITIES.P2]: "warning",
  [TICKET_PRIORITIES.P3]: "success"
}

export const TICKET_PRIORITY_SLA = {
  [TICKET_PRIORITIES.P1]: 8,  // 8 horas
  [TICKET_PRIORITIES.P2]: 48, // 48 horas
  [TICKET_PRIORITIES.P3]: 120 // 5 dias
}

// ==================== STATUS DO TICKET ====================

export const TICKET_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  WAITING: "waiting",
  SCHEDULED: "scheduled",
  RESOLVED: "resolved",
  CLOSED: "closed"
}

export const TICKET_STATUS_LABELS = {
  [TICKET_STATUS.OPEN]: "Aberto",
  [TICKET_STATUS.IN_PROGRESS]: "Em Andamento",
  [TICKET_STATUS.WAITING]: "Aguardando",
  [TICKET_STATUS.SCHEDULED]: "Agendado",
  [TICKET_STATUS.RESOLVED]: "Resolvido",
  [TICKET_STATUS.CLOSED]: "Fechado"
}

// ==================== RESPONSÁVEIS ====================

export const TICKET_ASSIGNEES = {
  RECEPTION: "recepcao",
  TEACHER: "professor",
  TRAINEE: "estagiario",
  MANAGEMENT: "gerencia",
  MAINTENANCE: "manutencao"
}

export const TICKET_ASSIGNEE_LABELS = {
  [TICKET_ASSIGNEES.RECEPTION]: "Recepção",
  [TICKET_ASSIGNEES.TEACHER]: "Professor",
  [TICKET_ASSIGNEES.TRAINEE]: "Estagiário",
  [TICKET_ASSIGNEES.MANAGEMENT]: "Gerência",
  [TICKET_ASSIGNEES.MAINTENANCE]: "Manutenção"
}

// ==================== PÚBLICO DO COMUNICADO ====================

export const BROADCAST_TARGETS = {
  ALL_TEAM: "toda_equipe",
  RECEPTION: "recepcao",
  TEACHERS: "professores",
  MANAGEMENT: "gerencia",
  ALL_STUDENTS: "todos_alunos",
  SPECIFIC_CLASS: "turma_especifica",
  SPECIFIC_STUDENTS: "alunos_especificos"
}

export const BROADCAST_TARGET_LABELS = {
  [BROADCAST_TARGETS.ALL_TEAM]: "Toda Equipe",
  [BROADCAST_TARGETS.RECEPTION]: "Recepção",
  [BROADCAST_TARGETS.TEACHERS]: "Professores",
  [BROADCAST_TARGETS.MANAGEMENT]: "Gerência",
  [BROADCAST_TARGETS.ALL_STUDENTS]: "Todos os Alunos",
  [BROADCAST_TARGETS.SPECIFIC_CLASS]: "Turma Específica",
  [BROADCAST_TARGETS.SPECIFIC_STUDENTS]: "Alunos Específicos"
}

// ==================== AÇÕES DA TIMELINE ====================

export const TICKET_TIMELINE_ACTIONS = {
  TICKET_CREATED: "ticket_created",
  STAGE_CHANGED: "stage_changed",
  PRIORITY_CHANGED: "priority_changed",
  ASSIGNED: "assigned",
  NOTE_ADDED: "note_added",
  EVIDENCE_ADDED: "evidence_added",
  SCHEDULED: "scheduled",
  RESOLVED: "resolved",
  REOPENED: "reopened",
  SLA_ALERT: "sla_alert",
  SLA_OVERDUE: "sla_overdue"
}

// ==================== TICKET DEFAULT ====================

export const TICKET_DEFAULT = {
  // Identificação
  title: "",
  description: "",
  ticketType: "",
  
  // Relacionamento
  studentId: null,
  studentName: null,
  classId: null,
  className: null,
  
  // Prioridade e SLA
  priority: TICKET_PRIORITIES.P3,
  sla: {
    deadline: null,
    alertAt: null,
    isOverdue: false,
    hoursRemaining: null
  },
  
  // Responsabilidade
  assignedTo: null,
  assignedToId: null,
  assignedToName: null,
  
  // Status
  stage: TICKET_STAGES.INBOX,
  status: TICKET_STATUS.OPEN,
  
  // Agendamento
  scheduledFor: null,
  scheduledTime: null,
  
  // Resolução
  resolved: false,
  resolvedAt: null,
  resolvedBy: null,
  resolution: null,
  evidence: null,
  
  // Comunicado
  broadcast: {
    isBroadcast: false,
    target: null,
    targetIds: [],
    sentAt: null,
    sentCount: 0
  },
  
  // Notas
  notes: []
}

// ==================== CAMPOS DO FORMULÁRIO ====================

export const TICKET_FORM_FIELDS = {
  title: { label: "Título", required: true, type: "text" },
  description: { label: "Descrição", required: true, type: "textarea" },
  ticketType: { label: "Tipo", required: true, type: "select", options: TICKET_TYPE_LABELS },
  priority: { label: "Prioridade", required: true, type: "select", options: TICKET_PRIORITY_LABELS },
  assignedTo: { label: "Responsável", required: false, type: "select", options: TICKET_ASSIGNEE_LABELS },
  studentId: { label: "Aluno", required: false, type: "search" },
  scheduledFor: { label: "Agendar Para", required: false, type: "date" },
  scheduledTime: { label: "Horário", required: false, type: "time" }
}

// ==================== REGRAS DE AUTO-PRIORIZAÇÃO ====================

export const AUTO_PRIORITY_RULES = {
  [TICKET_TYPES.COMPLAINT]: TICKET_PRIORITIES.P1,
  [TICKET_TYPES.MAINTENANCE]: TICKET_PRIORITIES.P2,
  [TICKET_TYPES.CANCELLATION]: TICKET_PRIORITIES.P2,
  [TICKET_TYPES.FINANCIAL]: TICKET_PRIORITIES.P2,
  [TICKET_TYPES.RESCHEDULE]: TICKET_PRIORITIES.P3,
  [TICKET_TYPES.QUESTION]: TICKET_PRIORITIES.P3,
  [TICKET_TYPES.DOCUMENTS]: TICKET_PRIORITIES.P3
}

// ==================== REGRAS DE AUTO-ATRIBUIÇÃO ====================

export const AUTO_ASSIGNMENT_RULES = {
  [TICKET_TYPES.COMPLAINT]: TICKET_ASSIGNEES.MANAGEMENT,
  [TICKET_TYPES.MAINTENANCE]: TICKET_ASSIGNEES.MAINTENANCE,
  [TICKET_TYPES.CANCELLATION]: TICKET_ASSIGNEES.RECEPTION,
  [TICKET_TYPES.RESCHEDULE]: TICKET_ASSIGNEES.RECEPTION,
  [TICKET_TYPES.CLASS_CHANGE]: TICKET_ASSIGNEES.RECEPTION,
  [TICKET_TYPES.FINANCIAL]: TICKET_ASSIGNEES.RECEPTION,
  [TICKET_TYPES.DOCUMENTS]: TICKET_ASSIGNEES.RECEPTION,
  [TICKET_TYPES.EVALUATION]: TICKET_ASSIGNEES.TEACHER
}
