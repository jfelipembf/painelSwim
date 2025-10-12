/**
 * CONTRACTS TYPES - Tipos e constantes do módulo de Contratos
 */

export const CONTRACTS_COLLECTION = 'contracts'

export const CONTRACT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
}

export const CONTRACT_STATUS_LABELS = {
  [CONTRACT_STATUS.ACTIVE]: 'Ativo',
  [CONTRACT_STATUS.INACTIVE]: 'Inativo'
}

export const CONTRACT_DURATION_UNITS = {
  DAYS: 'days',
  MONTHS: 'months',
  YEARS: 'years'
}

export const CONTRACT_DURATION_LABELS = {
  [CONTRACT_DURATION_UNITS.DAYS]: 'Dias',
  [CONTRACT_DURATION_UNITS.MONTHS]: 'Meses',
  [CONTRACT_DURATION_UNITS.YEARS]: 'Anos'
}

export const CONTRACT_DEFAULT = {
  id: null,
  name: '',
  duration: null,
  durationUnit: CONTRACT_DURATION_UNITS.MONTHS,
  value: null,
  active: true,
  createdAt: null,
  updatedAt: null
}

export const CONTRACT_TABLE_COLUMNS = [
  { key: 'name', label: 'Nome do Contrato' },
  { key: 'duration', label: 'Duração' },
  { key: 'value', label: 'Valor' },
  { key: 'active', label: 'Status' }
]

export const CONTRACT_FORM_FIELDS = {
  name: {
    label: 'Nome do Contrato',
    required: true,
    type: 'text',
    placeholder: 'Ex: Plano Mensal'
  },
  duration: {
    label: 'Duração',
    required: true,
    type: 'number',
    placeholder: 'Ex: 1, 3, 6, 12'
  },
  durationUnit: {
    label: 'Unidade',
    required: true,
    type: 'select',
    options: Object.entries(CONTRACT_DURATION_LABELS).map(([value, label]) => ({
      value,
      label
    }))
  },
  value: {
    label: 'Valor (R$)',
    required: true,
    type: 'number',
    placeholder: 'Ex: 150.00'
  },
  active: {
    label: 'Ativo',
    required: false,
    type: 'checkbox'
  }
}
