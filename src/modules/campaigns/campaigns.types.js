/**
 * CAMPAIGNS TYPES - Tipos e constantes do módulo de Campanhas
 */

export const CAMPAIGNS_COLLECTION = 'campaigns'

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

export const CAMPAIGN_TARGET_AUDIENCE = {
  ACTIVE_CLIENTS: 'active_clients',
  INACTIVE_CLIENTS: 'inactive_clients',
  ALL_CLIENTS: 'all_clients'
}

export const CAMPAIGN_TARGET_AUDIENCE_LABELS = {
  [CAMPAIGN_TARGET_AUDIENCE.ACTIVE_CLIENTS]: 'Clientes Ativos',
  [CAMPAIGN_TARGET_AUDIENCE.INACTIVE_CLIENTS]: 'Clientes Inativos',
  [CAMPAIGN_TARGET_AUDIENCE.ALL_CLIENTS]: 'Todos os Clientes'
}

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
  targetAudience: {
    label: 'Público-Alvo',
    required: true,
    type: 'select',
    options: Object.entries(CAMPAIGN_TARGET_AUDIENCE_LABELS).map(([value, label]) => ({
      value,
      label
    }))
  }
}
