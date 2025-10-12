import moment from "moment"
import {
  LEAD_STAGES,
  LEAD_TEMPERATURE,
  PRIORITIES,
  TIMELINE_ACTIONS
} from "./leads.types"

// ==================== MAPEAMENTO ====================

export const mapLead = (doc) => {
  if (!doc || !doc.id) return null
  
  const data = doc.data ? doc.data() : doc
  
  return {
    id: doc.id,
    ...data,
    createdAt: data.createdAt?.toDate?.() || data.createdAt,
    updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
    lastContactAt: data.lastContactAt?.toDate?.() || data.lastContactAt,
    nextFollowUpAt: data.nextFollowUpAt?.toDate?.() || data.nextFollowUpAt,
    experimental: {
      ...data.experimental,
      date: data.experimental?.date?.toDate?.() || data.experimental?.date,
      lastNoShowDate: data.experimental?.lastNoShowDate?.toDate?.() || data.experimental?.lastNoShowDate
    },
    proposal: {
      ...data.proposal,
      sentAt: data.proposal?.sentAt?.toDate?.() || data.proposal?.sentAt,
      viewedAt: data.proposal?.viewedAt?.toDate?.() || data.proposal?.viewedAt
    },
    reactivationDate: data.reactivationDate?.toDate?.() || data.reactivationDate
  }
}

export const buildLeadPayload = (values) => {
  return {
    name: values.name?.trim() || "",
    phone: values.phone?.trim() || "",
    email: values.email?.trim() || "",
    source: values.source || "",
    objective: values.objective?.trim() || "",
    modality: values.modality || "",
    preferredShift: values.preferredShift || "",
    preferredDays: values.preferredDays || [],
    isQualified: values.isQualified || false,
    experimental: values.experimental || {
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
    proposal: values.proposal || {
      sent: false,
      plan: null,
      price: null,
      discount: null,
      sentAt: null,
      viewedAt: null
    },
    stage: values.stage || LEAD_STAGES.NEW_LEADS,
    substatus: values.substatus || [],
    priority: values.priority || PRIORITIES.NORMAL,
    temperature: values.temperature || LEAD_TEMPERATURE.WARM,
    deliveryDate: values.deliveryDate || null,
    deliveryTime: values.deliveryTime || null,
    value: values.value ? parseFloat(values.value) : null,
    teacherId: values.teacherId || null,
    teacherName: values.teacherName || null,
    teacherPhoto: values.teacherPhoto || null,
    createdBy: values.createdBy || null,
    createdByName: values.createdByName || null,
    createdByPhoto: values.createdByPhoto || null,
    lost: values.lost || false,
    lostReason: values.lostReason || null,
    lostDetails: values.lostDetails || null,
    reactivationDate: values.reactivationDate || null,
    lastContactAt: values.lastContactAt || null,
    lastContactType: values.lastContactType || null,
    nextFollowUpAt: values.nextFollowUpAt || null,
    contactAttempts: values.contactAttempts || 0,
    assignedTo: values.assignedTo || null,
    assignedToName: values.assignedToName || null,
    consultantId: values.consultantId || null,
    consultantName: values.consultantName || null,
    notes: values.notes || [],
    stepNotes: values.stepNotes || {}
  }
}

// ==================== VALIDAÇÕES ====================

export const validateLeadData = (data) => {
  const errors = []
  
  if (!data.name || data.name.trim().length < 3) {
    errors.push("Nome deve ter pelo menos 3 caracteres")
  }
  
  if (!data.phone || data.phone.trim().length < 10) {
    errors.push("Telefone inválido")
  }
  
  if (data.email && !isValidEmail(data.email)) {
    errors.push("E-mail inválido")
  }
  
  if (!data.source) {
    errors.push("Fonte é obrigatória")
  }
  
  return errors
}

export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

// ==================== REGRAS DE NEGÓCIO ====================

/**
 * Verifica se o lead pode avançar para o próximo estágio
 */
export const canAdvanceStage = (lead, targetStage) => {
  const rules = {
    [LEAD_STAGES.QUALIFYING]: () => true,
    [LEAD_STAGES.EXPERIMENTAL_SCHEDULED]: () => {
      return lead.isQualified && lead.modality && lead.preferredShift
    },
    [LEAD_STAGES.CONFIRMED_D1]: () => {
      return lead.experimental?.scheduled && lead.experimental?.date
    },
    [LEAD_STAGES.ATTENDED]: () => {
      return lead.experimental?.attended === true
    },
    [LEAD_STAGES.PROPOSAL_SENT]: () => {
      return lead.experimental?.attended === true
    },
    [LEAD_STAGES.ENROLLED]: () => {
      return lead.proposal?.sent === true
    }
  }
  
  const rule = rules[targetStage]
  return rule ? rule() : true
}

/**
 * Calcula a temperatura do lead baseado em atividade
 */
export const calculateLeadTemperature = (lead) => {
  if (!lead.lastContactAt) return LEAD_TEMPERATURE.COLD
  
  const daysSinceContact = moment().diff(moment(lead.lastContactAt), 'days')
  
  if (daysSinceContact <= 2) return LEAD_TEMPERATURE.HOT
  if (daysSinceContact <= 7) return LEAD_TEMPERATURE.WARM
  return LEAD_TEMPERATURE.COLD
}

/**
 * Calcula próximo follow-up baseado no estágio
 */
export const calculateNextFollowUp = (stage) => {
  const followUpRules = {
    [LEAD_STAGES.NEW_CONTACT]: 2, // 2 horas
    [LEAD_STAGES.QUALIFYING]: 24, // 1 dia
    [LEAD_STAGES.EXPERIMENTAL_SCHEDULED]: null, // aguarda D-1
    [LEAD_STAGES.CONFIRMED_D1]: null, // aguarda aula
    [LEAD_STAGES.NOT_CONFIRMED]: 2, // 2 horas
    [LEAD_STAGES.ATTENDED]: 2, // 2 horas
    [LEAD_STAGES.RESCHEDULE]: 24, // 1 dia
    [LEAD_STAGES.PROPOSAL_SENT]: 48, // 2 dias
    [LEAD_STAGES.NEGOTIATION]: 24 // 1 dia
  }
  
  const hours = followUpRules[stage]
  return hours ? moment().add(hours, 'hours').toDate() : null
}

/**
 * Verifica se o lead está atrasado para follow-up
 */
export const isFollowUpOverdue = (lead) => {
  if (!lead.nextFollowUpAt) return false
  return moment().isAfter(moment(lead.nextFollowUpAt))
}

/**
 * Calcula dias até a experimental
 */
export const daysUntilExperimental = (lead) => {
  if (!lead.experimental?.date) return null
  return moment(lead.experimental.date).diff(moment(), 'days')
}

/**
 * Verifica se deve enviar lembrete D-1
 */
export const shouldSendD1Reminder = (lead) => {
  if (!lead.experimental?.scheduled) return false
  if (lead.experimental?.confirmedD1) return false
  
  const days = daysUntilExperimental(lead)
  return days === 1
}

/**
 * Calcula taxa de conversão do consultor
 */
export const calculateConversionRate = (leads) => {
  const total = leads.length
  if (total === 0) return 0
  
  const enrolled = leads.filter(l => l.stage === LEAD_STAGES.ENROLLED).length
  return ((enrolled / total) * 100).toFixed(2)
}

/**
 * Calcula valor total agendado (experimentais)
 */
export const calculateScheduledValue = (leads, avgTicket = 250) => {
  const scheduled = leads.filter(l => 
    l.experimental?.scheduled && 
    !l.lost
  ).length
  
  return scheduled * avgTicket
}

/**
 * Calcula valor total convertido
 */
export const calculateConvertedValue = (leads) => {
  return leads
    .filter(l => l.stage === LEAD_STAGES.ENROLLED && l.proposal?.price)
    .reduce((sum, l) => sum + (l.proposal.price || 0), 0)
}

/**
 * Calcula no-show rate
 */
export const calculateNoShowRate = (leads) => {
  const withExperimental = leads.filter(l => l.experimental?.scheduled)
  if (withExperimental.length === 0) return 0
  
  const noShows = withExperimental.filter(l => l.experimental?.attended === false).length
  return ((noShows / withExperimental.length) * 100).toFixed(2)
}

/**
 * Agrupa leads por estágio
 */
export const groupLeadsByStage = (leads) => {
  return leads.reduce((acc, lead) => {
    const stage = lead.stage || LEAD_STAGES.NEW_CONTACT
    if (!acc[stage]) acc[stage] = []
    acc[stage].push(lead)
    return acc
  }, {})
}

/**
 * Agrupa leads por consultor
 */
export const groupLeadsByConsultant = (leads) => {
  return leads.reduce((acc, lead) => {
    const consultant = lead.consultantId || 'unassigned'
    if (!acc[consultant]) {
      acc[consultant] = {
        consultantId: lead.consultantId,
        consultantName: lead.consultantName || 'Não Atribuído',
        leads: []
      }
    }
    acc[consultant].leads.push(lead)
    return acc
  }, {})
}

/**
 * Calcula métricas por consultor
 */
export const calculateConsultantMetrics = (leads, consultantId) => {
  const consultantLeads = leads.filter(l => l.consultantId === consultantId)
  
  return {
    totalLeads: consultantLeads.length,
    qualifiedLeads: consultantLeads.filter(l => l.isQualified).length,
    experimentalsScheduled: consultantLeads.filter(l => l.experimental?.scheduled).length,
    experimentalsAttended: consultantLeads.filter(l => l.experimental?.attended === true).length,
    proposalsSent: consultantLeads.filter(l => l.proposal?.sent).length,
    enrolled: consultantLeads.filter(l => l.stage === LEAD_STAGES.ENROLLED).length,
    lost: consultantLeads.filter(l => l.lost).length,
    conversionRate: calculateConversionRate(consultantLeads),
    noShowRate: calculateNoShowRate(consultantLeads),
    scheduledValue: calculateScheduledValue(consultantLeads),
    convertedValue: calculateConvertedValue(consultantLeads)
  }
}

/**
 * Cria entrada na timeline
 */
export const createTimelineEntry = (action, details, user) => {
  return {
    action,
    details,
    user: user || 'Sistema',
    timestamp: new Date()
  }
}

/**
 * Formata telefone
 */
export const formatPhone = (phone) => {
  if (!phone) return ""
  const cleaned = phone.replace(/\D/g, "")
  
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`
  }
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`
  }
  return phone
}

/**
 * Formata data relativa
 */
export const formatRelativeDate = (date) => {
  if (!date) return ""
  return moment(date).fromNow()
}

/**
 * Verifica se o lead está atrasado (1 hora após data/hora de entrega)
 */
export const isLeadOverdue = (deliveryDate, deliveryTime) => {
  if (!deliveryDate) return false
  
  try {
    // Combina data e hora
    const deliveryDateTime = deliveryTime 
      ? moment(`${deliveryDate} ${deliveryTime}`, 'YYYY-MM-DD HH:mm')
      : moment(deliveryDate).endOf('day')
    
    // Adiciona 1 hora de tolerância
    const overdueThreshold = deliveryDateTime.add(1, 'hour')
    
    // Verifica se já passou do prazo
    return moment().isAfter(overdueThreshold)
  } catch (error) {
    console.error('Erro ao verificar atraso:', error)
    return false
  }
}

/**
 * Calcula tempo de atraso
 */
export const getOverdueTime = (deliveryDate, deliveryTime) => {
  if (!deliveryDate) return ""
  
  try {
    const deliveryDateTime = deliveryTime 
      ? moment(`${deliveryDate} ${deliveryTime}`, 'YYYY-MM-DD HH:mm')
      : moment(deliveryDate).endOf('day')
    
    const overdueThreshold = deliveryDateTime.add(1, 'hour')
    const now = moment()
    
    if (!now.isAfter(overdueThreshold)) return ""
    
    const duration = moment.duration(now.diff(overdueThreshold))
    const hours = Math.floor(duration.asHours())
    const minutes = duration.minutes()
    
    if (hours > 24) {
      const days = Math.floor(hours / 24)
      return `${days}d ${hours % 24}h atrasado`
    }
    
    if (hours > 0) {
      return `${hours}h ${minutes}m atrasado`
    }
    
    return `${minutes}m atrasado`
  } catch (error) {
    return ""
  }
}

/**
 * Formata data completa
 */
export const formatFullDate = (date) => {
  if (!date) return ""
  return moment(date).format("DD/MM/YYYY HH:mm")
}

/**
 * Calcula o badge de status do lead baseado no fluxo
 * Retorna { icon, color, text, tooltip } ou null
 */
export const getLeadStatusBadge = (lead) => {
  if (!lead) return null
  
  // 1. Agendou e sumiu (ghosted) - mais de 2 dias sem confirmar
  if (lead.experimental?.scheduled && !lead.experimental.confirmedD1) {
    const daysSinceScheduled = moment().diff(moment(lead.experimental.date), 'days')
    if (daysSinceScheduled > 2) {
      return { 
        icon: 'mdi-ghost', 
        color: 'secondary', 
        text: 'Sumiu', 
        tooltip: 'Agendou experimental e não respondeu mais' 
      }
    }
    // Aguardando confirmação
    return { 
      icon: 'mdi-clock-alert', 
      color: 'warning', 
      text: 'Confirmar', 
      tooltip: 'Aguardando confirmação D-1' 
    }
  }
  
  // 2. Confirmou mas não compareceu (no-show)
  if (lead.experimental?.confirmedD1 && lead.experimental.attended === false) {
    return { 
      icon: 'mdi-close-circle', 
      color: 'danger', 
      text: 'No-show', 
      tooltip: 'Confirmou presença mas faltou' 
    }
  }
  
  // 3. Compareceu mas não converteu (sem proposta enviada)
  if (lead.experimental?.attended === true && !lead.proposal?.sent) {
    return { 
      icon: 'mdi-repeat', 
      color: 'info', 
      text: 'Reengajar', 
      tooltip: 'Participou da experimental, enviar proposta' 
    }
  }
  
  // 4. Sumiu pós-experimental (proposta enviada, sem resposta)
  if (lead.experimental?.attended === true && lead.proposal?.sent) {
    const daysSinceProposal = moment().diff(moment(lead.proposal.sentAt), 'days')
    if (daysSinceProposal > 3) {
      return { 
        icon: 'mdi-sleep', 
        color: 'secondary', 
        text: 'Inativo', 
        tooltip: 'Sem resposta após proposta enviada' 
      }
    }
  }
  
  // 5. Tem substatus "scheduled" mas não "attended"
  if (lead.substatus?.includes('scheduled') && !lead.substatus?.includes('attended')) {
    if (lead.substatus?.includes('confirmed')) {
      return { 
        icon: 'mdi-calendar-check', 
        color: 'success', 
        text: 'Confirmado', 
        tooltip: 'Experimental confirmada' 
      }
    }
    return { 
      icon: 'mdi-clock-alert', 
      color: 'warning', 
      text: 'Agendado', 
      tooltip: 'Experimental agendada' 
    }
  }
  
  // 6. Apenas pediu info, não agendou
  if (!lead.experimental?.scheduled && !lead.substatus?.includes('scheduled')) {
    const daysSinceContact = lead.lastContactAt 
      ? moment().diff(moment(lead.lastContactAt), 'days') 
      : 999
    
    if (daysSinceContact > 2) {
      return { 
        icon: 'mdi-phone-off', 
        color: 'secondary', 
        text: 'Sem resposta', 
        tooltip: 'Pediu informações mas não respondeu mais' 
      }
    }
    
    return { 
      icon: 'mdi-message-text', 
      color: 'info', 
      text: 'Info enviada', 
      tooltip: 'Informações enviadas, aguardando decisão' 
    }
  }
  
  return null
}
