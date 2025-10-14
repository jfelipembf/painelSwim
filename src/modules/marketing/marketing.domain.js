// ========================================
// MARKETING BUSINESS LOGIC
// ========================================

import { CAMPAIGN_FORM_FIELDS } from './marketing.types'

// ========================================
// VALIDATIONS
// ========================================

export const validateCampaignData = (data) => {
  const errors = []

  // Validar nome
  if (!data.name || data.name.trim() === '') {
    errors.push('Nome da campanha é obrigatório')
  }

  // Validar data de início
  if (!data.startDate) {
    errors.push('Data de início é obrigatória')
  }

  // Validar data de término
  if (!data.endDate) {
    errors.push('Data de término é obrigatória')
  }

  // Validar se data de término é maior que data de início
  if (data.startDate && data.endDate) {
    const start = new Date(data.startDate)
    const end = new Date(data.endDate)
    
    if (end < start) {
      errors.push('Data de término deve ser posterior à data de início')
    }
  }

  // Validar status
  if (!data.status) {
    errors.push('Status é obrigatório')
  }

  return errors
}

// ========================================
// FORMATTING
// ========================================

export const formatCampaignForDisplay = (campaign) => {
  if (!campaign) return null

  return {
    ...campaign,
    startDate: formatDate(campaign.startDate),
    endDate: formatDate(campaign.endDate),
    imageCount: campaign.images ? campaign.images.length : 0
  }
}

export const formatDate = (date) => {
  if (!date) return ''
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return dateObj.toLocaleDateString('pt-BR')
  } catch (error) {
    return ''
  }
}

export const formatDateForInput = (date) => {
  if (!date) return ''
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return dateObj.toISOString().split('T')[0]
  } catch (error) {
    return ''
  }
}

// ========================================
// BUSINESS RULES
// ========================================

export const isCampaignActive = (campaign) => {
  if (!campaign) return false
  
  const now = new Date()
  const start = new Date(campaign.startDate)
  const end = new Date(campaign.endDate)
  
  return campaign.status === 'active' && now >= start && now <= end
}

export const getCampaignStatus = (campaign) => {
  if (!campaign) return 'unknown'
  
  const now = new Date()
  const start = new Date(campaign.startDate)
  const end = new Date(campaign.endDate)
  
  if (campaign.status !== 'active') {
    return campaign.status
  }
  
  if (now < start) {
    return 'scheduled'
  }
  
  if (now > end) {
    return 'expired'
  }
  
  return 'active'
}

// ========================================
// DATA PREPARATION
// ========================================

export const prepareCampaignForSave = (formData) => {
  return {
    name: formData.name.trim(),
    startDate: formData.startDate,
    endDate: formData.endDate,
    status: formData.status,
    images: formData.images || [],
    description: formData.description ? formData.description.trim() : ''
  }
}

export const prepareCampaignForEdit = (campaign) => {
  if (!campaign) return null

  return {
    ...campaign,
    startDate: formatDateForInput(campaign.startDate),
    endDate: formatDateForInput(campaign.endDate)
  }
}

