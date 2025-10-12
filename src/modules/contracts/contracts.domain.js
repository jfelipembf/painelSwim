/**
 * CONTRACTS DOMAIN - Regras de negócio e validações
 */

import { CONTRACT_DURATION_LABELS } from './contracts.types'

/**
 * Valida os dados do contrato
 */
export const validateContractData = (data) => {
  const errors = []

  // Nome obrigatório
  if (!data.name || data.name.trim() === '') {
    errors.push('Nome do contrato é obrigatório')
  }

  // Nome deve ter pelo menos 3 caracteres
  if (data.name && data.name.trim().length < 3) {
    errors.push('Nome do contrato deve ter pelo menos 3 caracteres')
  }

  // Duração obrigatória
  if (!data.duration || data.duration <= 0) {
    errors.push('Duração deve ser maior que zero')
  }

  // Valor obrigatório
  if (!data.value || data.value <= 0) {
    errors.push('Valor deve ser maior que zero')
  }

  return errors
}

/**
 * Formata os dados do contrato para salvar
 */
export const formatContractData = (data) => {
  return {
    name: data.name?.trim() || '',
    duration: parseInt(data.duration) || 0,
    durationUnit: data.durationUnit || 'months',
    value: parseFloat(data.value) || 0,
    active: Boolean(data.active)
  }
}

/**
 * Formata a duração para exibição
 */
export const formatDuration = (duration, unit) => {
  if (!duration) return '-'
  const unitLabel = CONTRACT_DURATION_LABELS[unit] || 'Meses'
  return `${duration} ${unitLabel}`
}

/**
 * Formata o valor para exibição
 */
export const formatCurrency = (value) => {
  if (!value) return 'R$ 0,00'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}
