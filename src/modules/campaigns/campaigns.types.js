import { MEMBER_STATUS } from '../members/members.types'

/**
 * CAMPAIGNS TYPES - Tipos e constantes do módulo de Campanhas
 */

export const CAMPAIGNS_COLLECTION = 'campaigns'
export const CAMPAIGN_QUEUE_COLLECTION = 'campaignQueue'

// Configurações de envio escalonado
export const SEND_CONFIG = {
  BLOCK_SIZE_MIN: 3,           // Mínimo de mensagens por bloco
  BLOCK_SIZE_MAX: 8,           // Máximo de mensagens por bloco
  INTERVAL_MIN: 45,            // Intervalo mínimo entre blocos (segundos)
  INTERVAL_MAX: 180,           // Intervalo máximo entre blocos (segundos)
  BUSINESS_HOURS_START: 9,     // Horário comercial início (9h)
  BUSINESS_HOURS_END: 18,      // Horário comercial fim (18h)
  MAX_DAILY_MESSAGES: 200      // Máximo de mensagens por dia
}

export const QUEUE_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SENT: 'sent',
  FAILED: 'failed',
  SCHEDULED: 'scheduled'
}

export const QUEUE_STATUS_LABELS = {
  [QUEUE_STATUS.PENDING]: 'Pendente',
  [QUEUE_STATUS.PROCESSING]: 'Processando',
  [QUEUE_STATUS.SENT]: 'Enviado',
  [QUEUE_STATUS.FAILED]: 'Falhou',
  [QUEUE_STATUS.SCHEDULED]: 'Agendado'
}

export const CAMPAIGN_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed'
}

export const CAMPAIGN_STATUS_LABELS = {
  [CAMPAIGN_STATUS.ACTIVE]: 'Ativa',
  [CAMPAIGN_STATUS.INACTIVE]: 'Inativa',
  [CAMPAIGN_STATUS.SCHEDULED]: 'Agendada',
  [CAMPAIGN_STATUS.COMPLETED]: 'Concluída'
}

export const CAMPAIGN_CLIENT_STATUS_OPTIONS = [
  { value: 'all', label: 'Todos os Status' },
  { value: MEMBER_STATUS.ACTIVE, label: 'Ativo' },
  { value: MEMBER_STATUS.INACTIVE, label: 'Inativo' },
  { value: MEMBER_STATUS.BLOCKED, label: 'Bloqueado' },
  { value: MEMBER_STATUS.CANCELED, label: 'Cancelado' }
]

export const CAMPAIGN_FORM_FIELDS = {
  name: {
    label: 'Nome da Campanha',
    required: true,
    type: 'text',
    placeholder: 'Ex: Campanha Verão 2025'
  },
  description: {
    label: 'Descrição',
    required: false,
    type: 'textarea',
    placeholder: 'Descreva os objetivos e detalhes da campanha'
  },
  startDate: {
    label: 'Data de Início',
    required: true,
    type: 'date'
  },
  endDate: {
    label: 'Data de Término',
    required: true,
    type: 'date'
  },
  imageUrl: {
    label: 'Imagem da Campanha',
    required: false,
    type: 'file',
    accept: 'image/*'
  },
  status: {
    label: 'Status',
    required: true,
    type: 'select',
    options: Object.entries(CAMPAIGN_STATUS_LABELS).map(([value, label]) => ({
      value,
      label
    }))
  },
  memberStatus: {
    label: 'Status do Cliente',
    required: true,
    type: 'select',
    options: CAMPAIGN_CLIENT_STATUS_OPTIONS
  }
}
