// ========================================
// MARKETING TYPES
// ========================================

import { STATUS, STATUS_LABELS } from '../../constants/status'

export const MARKETING_COLLECTION = 'marketing'

// Campos do formulário de campanha
export const CAMPAIGN_FORM_FIELDS = {
  name: {
    label: 'Nome da Campanha',
    required: true,
    type: 'text',
    placeholder: 'Digite o nome da campanha'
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
  status: {
    label: 'Status',
    required: true,
    type: 'select',
    options: Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))
  },
  images: {
    label: 'Imagens da Campanha',
    required: false,
    type: 'file',
    multiple: true,
    accept: 'image/*'
  },
  description: {
    label: 'Descrição',
    required: false,
    type: 'textarea',
    placeholder: 'Descreva os objetivos da campanha'
  }
}

// Dados iniciais do formulário
export const INITIAL_CAMPAIGN_DATA = {
  name: '',
  startDate: '',
  endDate: '',
  status: STATUS.ACTIVE,
  images: [],
  description: '',
  createdAt: null,
  updatedAt: null
}

// Labels para exibição
export const CAMPAIGN_LABELS = {
  name: 'Campanha',
  startDate: 'Início',
  endDate: 'Término',
  status: 'Status',
  images: 'Imagens',
  description: 'Descrição'
}

