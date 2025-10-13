import moment from "moment"
import {
  TICKET_STAGES,
  TICKET_PRIORITIES,
  TICKET_STATUS,
  TICKET_PRIORITY_SLA,
  AUTO_PRIORITY_RULES,
  AUTO_ASSIGNMENT_RULES,
  TICKET_TIMELINE_ACTIONS
} from "./tickets.types"

// ==================== MAPEAMENTO ====================

export const mapTicket = (doc) => {
  if (!doc || !doc.id) return null
  
  const data = doc.data ? doc.data() : doc
  
  return {
    id: doc.id,
    ...data,
    createdAt: data.createdAt?.toDate?.() || data.createdAt,
    updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
    scheduledFor: data.scheduledFor?.toDate?.() || data.scheduledFor,
    resolvedAt: data.resolvedAt?.toDate?.() || data.resolvedAt,
    sla: {
      ...data.sla,
      deadline: data.sla?.deadline?.toDate?.() || data.sla?.deadline,
      alertAt: data.sla?.alertAt?.toDate?.() || data.sla?.alertAt
    },
    broadcast: {
      ...data.broadcast,
      sentAt: data.broadcast?.sentAt?.toDate?.() || data.broadcast?.sentAt
    }
  }
}

export const buildTicketPayload = (values) => {
  const collaborator = Array.isArray(values.collaborators) && values.collaborators.length > 0
    ? values.collaborators[0]
    : {
        id: values.collaboratorId,
        name: values.collaboratorName,
        phone: values.collaboratorPhone,
        photo: values.collaboratorPhoto
      }

  return {
    title: values.title?.trim() || "",
    description: values.description?.trim() || "",
    ticketType: values.ticketType || "",
    studentId: values.studentId || null,
    studentName: values.studentName || null,
    classId: values.classId || null,
    className: values.className || null,
    priority: values.priority || TICKET_PRIORITIES.P3,
    sla: values.sla || {
      deadline: null,
      alertAt: null,
      isOverdue: false,
      hoursRemaining: null
    },
    assignedTo: values.assignedTo || null,
    assignedToId: values.assignedToId || collaborator?.id || null,
    assignedToName: values.assignedToName || collaborator?.name || null,
    stage: values.stage || TICKET_STAGES.INBOX,
    status: values.status || TICKET_STATUS.OPEN,
    scheduledFor: values.scheduledFor || null,
    scheduledTime: values.scheduledTime || null,
    deliveryDate: values.deliveryDate || null,
    deliveryTime: values.deliveryTime || null,
    value: values.value ? parseFloat(values.value) : null,
    teacherId: values.teacherId || collaborator?.id || null,
    teacherName: values.teacherName || collaborator?.name || null,
    teacherPhoto: values.teacherPhoto || collaborator?.photo || null,
    teacherPhone: values.teacherPhone || collaborator?.phone || null,
    collaboratorId: collaborator?.id || null,
    collaboratorName: collaborator?.name || null,
    collaboratorPhone: collaborator?.phone || null,
    collaboratorPhoto: collaborator?.photo || null,
    createdBy: values.createdBy || null,
    createdByName: values.createdByName || null,
    createdByPhoto: values.createdByPhoto || null,
    resolved: values.resolved || false,
    resolvedAt: values.resolvedAt || null,
    resolvedBy: values.resolvedBy || null,
    resolution: values.resolution || null,
    evidence: values.evidence || null,
    broadcast: values.broadcast || {
      isBroadcast: false,
      target: null,
      targetIds: [],
      sentAt: null,
      sentCount: 0
    },
    notes: values.notes || []
  }
}

// ==================== VALIDAÇÕES ====================

export const validateTicketData = (data) => {
  const errors = []
  
  if (!data.title || data.title.trim().length < 5) {
    errors.push("Título deve ter pelo menos 5 caracteres")
  }
  
  if (!data.description || data.description.trim().length < 10) {
    errors.push("Descrição deve ter pelo menos 10 caracteres")
  }
  
  if (!data.ticketType) {
    errors.push("Tipo de ticket é obrigatório")
  }
  
  if (!data.priority) {
    errors.push("Prioridade é obrigatória")
  }
  
  return errors
}

// ==================== REGRAS DE NEGÓCIO ====================

/**
 * Calcula SLA baseado na prioridade
 */
export const calculateSLA = (priority, createdAt = new Date()) => {
  const slaHours = TICKET_PRIORITY_SLA[priority] || 120
  const deadline = moment(createdAt).add(slaHours, 'hours').toDate()
  const alertAt = moment(deadline).subtract(slaHours * 0.2, 'hours').toDate() // Alerta em 80% do SLA
  
  return {
    deadline,
    alertAt,
    isOverdue: false,
    hoursRemaining: slaHours
  }
}

/**
 * Atualiza status do SLA
 */
export const updateSLAStatus = (sla) => {
  if (!sla || !sla.deadline) return sla
  
  const now = moment()
  const deadline = moment(sla.deadline)
  const hoursRemaining = deadline.diff(now, 'hours', true)
  
  return {
    ...sla,
    isOverdue: now.isAfter(deadline),
    hoursRemaining: Math.max(0, hoursRemaining)
  }
}

/**
 * Verifica se SLA está em alerta
 */
export const isSLAInAlert = (sla) => {
  if (!sla || !sla.alertAt) return false
  return moment().isAfter(moment(sla.alertAt)) && !sla.isOverdue
}

/**
 * Verifica se SLA está vencido
 */
export const isSLAOverdue = (sla) => {
  return sla?.isOverdue || false
}

/**
 * Calcula cor do SLA
 */
export const getSLAColor = (sla) => {
  if (!sla) return "secondary"
  if (sla.isOverdue) return "danger"
  if (isSLAInAlert(sla)) return "warning"
  return "success"
}

/**
 * Formata tempo restante do SLA
 */
export const formatSLARemaining = (sla) => {
  if (!sla || !sla.hoursRemaining) return "N/A"
  
  const hours = Math.floor(sla.hoursRemaining)
  const minutes = Math.floor((sla.hoursRemaining - hours) * 60)
  
  if (hours > 24) {
    const days = Math.floor(hours / 24)
    return `${days}d ${hours % 24}h`
  }
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  
  return `${minutes}m`
}

/**
 * Auto-prioriza ticket baseado no tipo
 */
export const autoPrioritize = (ticketType) => {
  return AUTO_PRIORITY_RULES[ticketType] || TICKET_PRIORITIES.P3
}

/**
 * Auto-atribui ticket baseado no tipo
 */
export const autoAssign = (ticketType) => {
  return AUTO_ASSIGNMENT_RULES[ticketType] || null
}

/**
 * Verifica se ticket pode ser resolvido
 */
export const canResolve = (ticket) => {
  // Ticket deve ter resolução e evidência
  return ticket.resolution && ticket.resolution.trim().length > 0
}

/**
 * Verifica se ticket está aguardando
 */
export const isWaiting = (ticket) => {
  return [
    TICKET_STAGES.WAITING_STUDENT,
    TICKET_STAGES.WAITING_TEACHER,
    TICKET_STAGES.WAITING_MANAGEMENT
  ].includes(ticket.stage)
}

/**
 * Verifica se ticket está agendado
 */
/**
 * Calcula tempo de resolução
 */
export const calculateResolutionTime = (ticket) => {
  if (!ticket.resolvedAt || !ticket.createdAt) return null
  
  const duration = moment.duration(moment(ticket.resolvedAt).diff(moment(ticket.createdAt)))
  const hours = duration.asHours()
  
  if (hours < 1) {
    return `${Math.floor(duration.asMinutes())} minutos`
  }
  if (hours < 24) {
    return `${Math.floor(hours)} horas`
  }
  return `${Math.floor(duration.asDays())} dias`
}

/**
 * Agrupa tickets por estágio
 */
export const groupTicketsByStage = (tickets) => {
  return tickets.reduce((acc, ticket) => {
    const stage = ticket.stage || TICKET_STAGES.INBOX
    if (!acc[stage]) acc[stage] = []
    acc[stage].push(ticket)
    return acc
  }, {})
}

/**
 * Agrupa tickets por prioridade
 */
export const groupTicketsByPriority = (tickets) => {
  return tickets.reduce((acc, ticket) => {
    const priority = ticket.priority || TICKET_PRIORITIES.P3
    if (!acc[priority]) acc[priority] = []
    acc[priority].push(ticket)
    return acc
  }, {})
}

/**
 * Agrupa tickets por tipo
 */
export const groupTicketsByType = (tickets) => {
  return tickets.reduce((acc, ticket) => {
    const type = ticket.ticketType || 'outro'
    if (!acc[type]) acc[type] = []
    acc[type].push(ticket)
    return acc
  }, {})
}

/**
 * Agrupa tickets por responsável
 */
export const groupTicketsByAssignee = (tickets) => {
  return tickets.reduce((acc, ticket) => {
    const assignee = ticket.assignedTo || 'unassigned'
    if (!acc[assignee]) {
      acc[assignee] = {
        assignedTo: ticket.assignedTo,
        assignedToName: ticket.assignedToName || 'Não Atribuído',
        tickets: []
      }
    }
    acc[assignee].tickets.push(ticket)
    return acc
  }, {})
}

/**
 * Calcula métricas gerais
 */
export const calculateTicketMetrics = (tickets) => {
  const total = tickets.length
  const open = tickets.filter(t => t.status === TICKET_STATUS.OPEN).length
  const resolved = tickets.filter(t => t.resolved).length
  const overdue = tickets.filter(t => isSLAOverdue(t.sla)).length
  
  const avgResolutionTime = tickets
    .filter(t => t.resolvedAt && t.createdAt)
    .reduce((sum, t) => {
      const hours = moment(t.resolvedAt).diff(moment(t.createdAt), 'hours')
      return sum + hours
    }, 0) / (resolved || 1)
  
  const slaCompliance = resolved > 0 
    ? ((resolved - overdue) / resolved * 100).toFixed(2)
    : 100
  
  return {
    total,
    open,
    resolved,
    overdue,
    avgResolutionTime: avgResolutionTime.toFixed(1),
    slaCompliance,
    resolutionRate: total > 0 ? ((resolved / total) * 100).toFixed(2) : 0
  }
}

/**
 * Calcula métricas por responsável
 */
export const calculateAssigneeMetrics = (tickets, assignee) => {
  const assigneeTickets = tickets.filter(t => t.assignedTo === assignee)
  return calculateTicketMetrics(assigneeTickets)
}

/**
 * Filtra tickets por período
 */
export const filterTicketsByPeriod = (tickets, startDate, endDate) => {
  return tickets.filter(t => {
    const created = moment(t.createdAt)
    return created.isBetween(moment(startDate), moment(endDate), null, '[]')
  })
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
 * Formata data relativa
 */
export const formatRelativeDate = (date) => {
  if (!date) return ""
  return moment(date).fromNow()
}

/**
 * Formata data completa
 */
export const formatFullDate = (date) => {
  if (!date) return ""
  return moment(date).format("DD/MM/YYYY HH:mm")
}

/**
 * Verifica se o ticket está atrasado (1 hora após data/hora de entrega)
 */
export const isTicketOverdue = (deliveryDate, deliveryTime) => {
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
