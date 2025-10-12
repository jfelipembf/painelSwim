/**
 * CAMPAIGNS DOMAIN - Regras de negócio e validações
 */

import moment from 'moment'

/**
 * Valida os dados da campanha
 */
export const validateCampaignData = (data) => {
  const errors = []

  // Nome obrigatório
  if (!data.name || data.name.trim() === '') {
    errors.push('Nome da campanha é obrigatório')
  }

  // Nome deve ter pelo menos 3 caracteres
  if (data.name && data.name.trim().length < 3) {
    errors.push('Nome da campanha deve ter pelo menos 3 caracteres')
  }

  // Data de início obrigatória
  if (!data.startDate) {
    errors.push('Data de início é obrigatória')
  }

  // Data de término obrigatória
  if (!data.endDate) {
    errors.push('Data de término é obrigatória')
  }

  // Data de término deve ser maior que data de início
  if (data.startDate && data.endDate) {
    const start = moment(data.startDate)
    const end = moment(data.endDate)
    
    if (end.isBefore(start)) {
      errors.push('Data de término deve ser posterior à data de início')
    }
  }

  // Status obrigatório
  if (!data.status) {
    errors.push('Status é obrigatório')
  }

  return errors
}

/**
 * Formata os dados da campanha para salvar
 */
export const formatCampaignData = (data) => {
  return {
    name: data.name?.trim() || '',
    description: data.description?.trim() || '',
    startDate: data.startDate || null,
    endDate: data.endDate || null,
    status: data.status || 'inactive',
    targetAudience: data.targetAudience || 'all_clients',
    imageUrl: data.imageUrl || null
  }
}

/**
 * Verifica se a campanha está ativa no momento
 */
export const isCampaignActive = (campaign) => {
  if (campaign.status !== 'active') {
    return false
  }

  const now = moment()
  const start = moment(campaign.startDate)
  const end = moment(campaign.endDate)

  return now.isBetween(start, end, 'day', '[]')
}

/**
 * Calcula a duração da campanha em dias
 */
export const getCampaignDuration = (campaign) => {
  if (!campaign.startDate || !campaign.endDate) {
    return 0
  }

  const start = moment(campaign.startDate)
  const end = moment(campaign.endDate)

  return end.diff(start, 'days') + 1
}

/**
 * Calcula quantos dias faltam para a campanha começar
 */
export const getDaysUntilStart = (campaign) => {
  if (!campaign.startDate) {
    return null
  }

  const now = moment()
  const start = moment(campaign.startDate)

  if (start.isBefore(now, 'day')) {
    return 0
  }

  return start.diff(now, 'days')
}

/**
 * Calcula quantos dias faltam para a campanha terminar
 */
export const getDaysUntilEnd = (campaign) => {
  if (!campaign.endDate) {
    return null
  }

  const now = moment()
  const end = moment(campaign.endDate)

  if (end.isBefore(now, 'day')) {
    return 0
  }

  return end.diff(now, 'days')
}

/**
 * Atualiza automaticamente o status da campanha baseado nas datas
 */
export const getAutoStatus = (campaign) => {
  const now = moment()
  const start = moment(campaign.startDate)
  const end = moment(campaign.endDate)

  if (now.isBefore(start, 'day')) {
    return 'scheduled'
  }

  if (now.isAfter(end, 'day')) {
    return 'completed'
  }

  return campaign.status || 'active'
}
