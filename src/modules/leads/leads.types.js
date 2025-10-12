// ==================== COLEÇÕES ====================

export const LEADS_COLLECTION = "leads"
export const LEAD_TIMELINE_COLLECTION = "leadTimeline"

// ==================== ESTÁGIOS DO LEAD (SIMPLIFICADO) ====================

export const LEAD_STAGES = {
  NEW_LEADS: "novos_leads",           // Novo contato + Qualificação
  EXPERIMENTAL: "experimental",        // Experimental (agendada/confirmada/não confirmou)
  NEGOTIATION: "negociacao",          // Compareceu + Proposta + Negociando
  ENROLLED: "matriculado",            // Matriculado
  LOST: "perdido"                     // Perdidos + Reagendar
}

// Sub-status internos do card (checkboxes)
export const LEAD_SUBSTATUS = {
  // Novos Leads
  CONTACTED: "contatado",
  QUALIFIED: "qualificado",
  
  // Experimental
  SCHEDULED: "agendada",
  CONFIRMED_D1: "confirmado_d1",
  ATTENDED: "compareceu",
  NO_SHOW: "faltou",
  
  // Negociação
  PROPOSAL_SENT: "proposta_enviada",
  PROPOSAL_VIEWED: "proposta_visualizada",
  NEGOTIATING: "negociando",
  
  // Perdidos
  RESCHEDULING: "reagendando"
}

export const LEAD_STAGE_LABELS = {
  [LEAD_STAGES.NEW_LEADS]: "Novos Leads",
  [LEAD_STAGES.EXPERIMENTAL]: "Experimental",
  [LEAD_STAGES.NEGOTIATION]: "Negociação",
  [LEAD_STAGES.ENROLLED]: "Matriculado",
  [LEAD_STAGES.LOST]: "Perdidos"
}

// ==================== COLUNAS PRÉ-CONFIGURADAS (SIMPLIFICADO) ====================

export const DEFAULT_LEAD_COLUMNS = [
  { 
    id: "novos_leads", 
    name: "Novos Leads", 
    order: 0,
    description: "Contato inicial e qualificação",
    color: "#3498db",
    icon: "mdi-account-plus",
    substeps: [
      { id: "contacted", label: "Primeiro contato feito", icon: "mdi-phone" },
      { id: "qualified", label: "Lead qualificado", icon: "mdi-check-circle" }
    ]
  },
  { 
    id: "experimental", 
    name: "Experimental", 
    order: 1,
    description: "Aula experimental",
    color: "#f39c12",
    icon: "mdi-calendar-check",
    substeps: [
      { id: "scheduled", label: "Experimental agendada", icon: "mdi-calendar" },
      { id: "confirmed", label: "Confirmado D-1", icon: "mdi-check" },
      { id: "attended", label: "Compareceu", icon: "mdi-account-check" }
    ]
  },
  { 
    id: "negociacao", 
    name: "Negociação", 
    order: 2,
    description: "Proposta e negociação",
    color: "#16a085",
    icon: "mdi-handshake",
    substeps: [
      { id: "proposal_sent", label: "Proposta enviada", icon: "mdi-email" },
      { id: "proposal_viewed", label: "Proposta visualizada", icon: "mdi-eye" },
      { id: "negotiating", label: "Em negociação", icon: "mdi-handshake" }
    ]
  },
  { 
    id: "matriculado", 
    name: "Matriculado", 
    order: 3,
    description: "Convertido!",
    color: "#27ae60",
    icon: "mdi-check-circle"
  },
  { 
    id: "perdido", 
    name: "Perdidos", 
    order: 4,
    description: "Não convertidos",
    color: "#95a5a6",
    icon: "mdi-close-circle"
  }
]

// ==================== FONTES DE LEAD ====================

export const LEAD_SOURCES = {
  WHATSAPP: "whatsapp",
  INSTAGRAM: "instagram",
  FACEBOOK: "facebook",
  GOOGLE: "google",
  REFERRAL: "indicacao",
  WEBSITE: "site",
  PHONE: "telefone",
  WALK_IN: "presencial",
  OTHER: "outro"
}

export const LEAD_SOURCE_LABELS = {
  [LEAD_SOURCES.WHATSAPP]: "WhatsApp",
  [LEAD_SOURCES.INSTAGRAM]: "Instagram",
  [LEAD_SOURCES.FACEBOOK]: "Facebook",
  [LEAD_SOURCES.GOOGLE]: "Google",
  [LEAD_SOURCES.REFERRAL]: "Indicação",
  [LEAD_SOURCES.WEBSITE]: "Site",
  [LEAD_SOURCES.PHONE]: "Telefone",
  [LEAD_SOURCES.WALK_IN]: "Presencial",
  [LEAD_SOURCES.OTHER]: "Outro"
}

// ==================== MODALIDADES ====================

export const MODALITIES = {
  ADULT_SWIMMING: "natacao_adulto",
  KIDS_SWIMMING: "natacao_infantil",
  BABY_SWIMMING: "natacao_baby",
  HYDROGYMNASTICS: "hidroginastica",
  HYDROTHERAPY: "hidroterapia"
}

export const MODALITY_LABELS = {
  [MODALITIES.ADULT_SWIMMING]: "Natação Adulto",
  [MODALITIES.KIDS_SWIMMING]: "Natação Infantil",
  [MODALITIES.BABY_SWIMMING]: "Natação Baby",
  [MODALITIES.HYDROGYMNASTICS]: "Hidroginástica",
  [MODALITIES.HYDROTHERAPY]: "Hidroterapia"
}

// ==================== TURNOS ====================

export const SHIFTS = {
  MORNING: "manha",
  AFTERNOON: "tarde",
  EVENING: "noite"
}

export const SHIFT_LABELS = {
  [SHIFTS.MORNING]: "Manhã",
  [SHIFTS.AFTERNOON]: "Tarde",
  [SHIFTS.EVENING]: "Noite"
}

// ==================== TEMPERATURA DO LEAD ====================

export const LEAD_TEMPERATURE = {
  HOT: "quente",
  WARM: "morno",
  COLD: "frio"
}

export const LEAD_TEMPERATURE_LABELS = {
  [LEAD_TEMPERATURE.HOT]: "🔥 Quente",
  [LEAD_TEMPERATURE.WARM]: "🌡️ Morno",
  [LEAD_TEMPERATURE.COLD]: "❄️ Frio"
}

export const LEAD_TEMPERATURE_COLORS = {
  [LEAD_TEMPERATURE.HOT]: "danger",
  [LEAD_TEMPERATURE.WARM]: "warning",
  [LEAD_TEMPERATURE.COLD]: "info"
}

// ==================== MOTIVOS DE PERDA ====================

export const LOST_REASONS = {
  PRICE: "preco",
  SCHEDULE: "horario",
  DISTANCE: "distancia",
  COMPETITOR: "concorrente",
  NO_RESPONSE: "nao_respondeu",
  NOT_INTERESTED: "nao_interessado",
  HEALTH: "saude",
  OTHER: "outro"
}

export const LOST_REASON_LABELS = {
  [LOST_REASONS.PRICE]: "Preço",
  [LOST_REASONS.SCHEDULE]: "Horário",
  [LOST_REASONS.DISTANCE]: "Distância",
  [LOST_REASONS.COMPETITOR]: "Concorrente",
  [LOST_REASONS.NO_RESPONSE]: "Não Respondeu",
  [LOST_REASONS.NOT_INTERESTED]: "Não Interessado",
  [LOST_REASONS.HEALTH]: "Problemas de Saúde",
  [LOST_REASONS.OTHER]: "Outro"
}

// ==================== PLANOS ====================

export const PLANS = {
  MONTHLY: "mensal",
  QUARTERLY: "trimestral",
  BIANNUAL: "semestral",
  ANNUAL: "anual"
}

export const PLAN_LABELS = {
  [PLANS.MONTHLY]: "Mensal",
  [PLANS.QUARTERLY]: "Trimestral",
  [PLANS.BIANNUAL]: "Semestral",
  [PLANS.ANNUAL]: "Anual"
}

// ==================== PRIORIDADES ====================

export const PRIORITIES = {
  URGENT: "urgente",
  HIGH: "alta",
  NORMAL: "normal",
  LOW: "baixa"
}

export const PRIORITY_LABELS = {
  [PRIORITIES.URGENT]: "🔴 Urgente",
  [PRIORITIES.HIGH]: "🟠 Alta",
  [PRIORITIES.NORMAL]: "🟡 Normal",
  [PRIORITIES.LOW]: "🟢 Baixa"
}

export const PRIORITY_COLORS = {
  [PRIORITIES.URGENT]: "danger",
  [PRIORITIES.HIGH]: "warning",
  [PRIORITIES.NORMAL]: "info",
  [PRIORITIES.LOW]: "success"
}

// ==================== AÇÕES DA TIMELINE ====================

export const TIMELINE_ACTIONS = {
  LEAD_CREATED: "lead_created",
  STAGE_CHANGED: "stage_changed",
  QUALIFIED: "qualified",
  EXPERIMENTAL_SCHEDULED: "experimental_scheduled",
  REMINDER_SENT: "reminder_sent",
  CONFIRMED: "confirmed",
  ATTENDED: "attended",
  NO_SHOW: "no_show",
  PROPOSAL_SENT: "proposal_sent",
  FOLLOW_UP: "follow_up",
  ENROLLED: "enrolled",
  LOST: "lost",
  NOTE_ADDED: "note_added",
  ASSIGNED: "assigned"
}

// ==================== LEAD DEFAULT ====================

export const LEAD_DEFAULT = {
  // Identificação
  name: "",
  phone: "",
  email: "",
  source: "",
  
  // Qualificação
  objective: "",
  modality: "",
  preferredShift: "",
  preferredDays: [],
  isQualified: false,
  
  // Experimental
  experimental: {
    scheduled: false,
    date: null,
    time: null,
    teacherId: null,
    teacherName: null,
    confirmedD1: false,
    attended: null,
    teacherFeedback: null,
    noShowCount: 0,
    lastNoShowDate: null
  },
  
  // Proposta
  proposal: {
    sent: false,
    plan: null,
    price: null,
    discount: null,
    sentAt: null,
    viewedAt: null
  },
  
  // Status
  stage: LEAD_STAGES.NEW_LEADS,
  substatus: [], // Array de substatus completados
  stepNotes: {}, // Objeto com notas por step: { stepId: [{ text, date, user }] }
  priority: PRIORITIES.NORMAL,
  temperature: LEAD_TEMPERATURE.WARM,
  
  // Perda
  lost: false,
  lostReason: null,
  lostDetails: null,
  reactivationDate: null,
  
  // Comunicação
  lastContactAt: null,
  lastContactType: null,
  nextFollowUpAt: null,
  contactAttempts: 0,
  
  // Responsável
  assignedTo: null,
  assignedToName: null,
  consultantId: null,
  consultantName: null,
  
  // Vínculo com Member (cliente cadastrado)
  memberId: null,
  memberPhoto: null,
  
  // Notas
  notes: []
}

// ==================== CAMPOS DO FORMULÁRIO ====================

export const LEAD_FORM_FIELDS = {
  name: { label: "Nome Completo", required: true, type: "text" },
  phone: { label: "Telefone", required: true, type: "tel" },
  email: { label: "E-mail", required: false, type: "email" },
  source: { label: "Fonte", required: true, type: "select", options: LEAD_SOURCE_LABELS },
  objective: { label: "Objetivo", required: false, type: "textarea" },
  modality: { label: "Modalidade", required: false, type: "select", options: MODALITY_LABELS },
  preferredShift: { label: "Turno Preferido", required: false, type: "select", options: SHIFT_LABELS },
  temperature: { label: "Temperatura", required: false, type: "select", options: LEAD_TEMPERATURE_LABELS },
  priority: { label: "Prioridade", required: false, type: "select", options: PRIORITY_LABELS }
}
