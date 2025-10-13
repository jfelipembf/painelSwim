/**
 * CAMPAIGNS DOMAIN - Regras de negócio e validações
 */

import moment from 'moment'
import { SEND_CONFIG } from './campaigns.types'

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

  if (!data.memberStatus) {
    errors.push('Status do cliente é obrigatório')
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
    memberStatus: data.memberStatus || 'all',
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

/**
 * Gera número aleatório entre min e max
 */
const randomBetween = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * Embaralha array (Fisher-Yates shuffle)
 */
const shuffleArray = (array) => {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * Verifica se horário está dentro do horário comercial
 */
const isBusinessHours = (date) => {
  const hour = date.hour()
  const dayOfWeek = date.day()
  
  // Ignora fins de semana (0 = domingo, 6 = sábado)
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return false
  }
  
  return hour >= SEND_CONFIG.BUSINESS_HOURS_START && hour < SEND_CONFIG.BUSINESS_HOURS_END
}

/**
 * Calcula próximo horário comercial disponível
 */
const getNextBusinessHour = (date) => {
  let nextDate = moment(date)
  
  // Se for fim de semana, pula para segunda-feira
  while (nextDate.day() === 0 || nextDate.day() === 6) {
    nextDate.add(1, 'day').hour(SEND_CONFIG.BUSINESS_HOURS_START).minute(0).second(0)
  }
  
  // Se estiver fora do horário comercial
  if (nextDate.hour() < SEND_CONFIG.BUSINESS_HOURS_START) {
    nextDate.hour(SEND_CONFIG.BUSINESS_HOURS_START).minute(0).second(0)
  } else if (nextDate.hour() >= SEND_CONFIG.BUSINESS_HOURS_END) {
    nextDate.add(1, 'day').hour(SEND_CONFIG.BUSINESS_HOURS_START).minute(0).second(0)
    
    // Verifica novamente se não caiu em fim de semana
    while (nextDate.day() === 0 || nextDate.day() === 6) {
      nextDate.add(1, 'day')
    }
  }
  
  return nextDate
}

/**
 * Cria agenda de envio escalonado para membros
 * Retorna array de objetos com member e scheduledAt
 */
export const createSendSchedule = (members) => {
  if (!members || members.length === 0) {
    return []
  }

  // Embaralha membros para ordem aleatória
  const shuffledMembers = shuffleArray(members)
  const schedule = []
  
  let currentTime = moment()
  
  // Se não estiver em horário comercial, ajusta para próximo horário
  if (!isBusinessHours(currentTime)) {
    currentTime = getNextBusinessHour(currentTime)
  }
  
  let dailyCount = 0
  let currentDay = currentTime.format('YYYY-MM-DD')
  
  let i = 0
  while (i < shuffledMembers.length) {
    // Determina tamanho do bloco (aleatório)
    const blockSize = randomBetween(SEND_CONFIG.BLOCK_SIZE_MIN, SEND_CONFIG.BLOCK_SIZE_MAX)
    
    // Processa bloco de membros
    for (let j = 0; j < blockSize && i < shuffledMembers.length; j++, i++) {
      const member = shuffledMembers[i]
      
      // Verifica limite diário
      if (dailyCount >= SEND_CONFIG.MAX_DAILY_MESSAGES) {
        // Avança para próximo dia útil
        currentTime.add(1, 'day').hour(SEND_CONFIG.BUSINESS_HOURS_START).minute(0).second(0)
        currentTime = getNextBusinessHour(currentTime)
        currentDay = currentTime.format('YYYY-MM-DD')
        dailyCount = 0
      }
      
      // Verifica se ainda está em horário comercial
      if (!isBusinessHours(currentTime)) {
        currentTime = getNextBusinessHour(currentTime)
        currentDay = currentTime.format('YYYY-MM-DD')
        dailyCount = 0
      }
      
      schedule.push({
        member,
        scheduledAt: currentTime.toDate(),
        scheduledAtTimestamp: currentTime.valueOf()
      })
      
      dailyCount++
      
      // Adiciona pequeno delay dentro do bloco (5-15 segundos)
      currentTime.add(randomBetween(5, 15), 'seconds')
    }
    
    // Intervalo maior entre blocos
    const intervalSeconds = randomBetween(SEND_CONFIG.INTERVAL_MIN, SEND_CONFIG.INTERVAL_MAX)
    currentTime.add(intervalSeconds, 'seconds')
  }
  
  return schedule
}

/**
 * Calcula estatísticas do agendamento
 */
export const getScheduleStats = (schedule) => {
  if (!schedule || schedule.length === 0) {
    return {
      totalMessages: 0,
      startDate: null,
      endDate: null,
      estimatedDays: 0,
      dailyAverage: 0
    }
  }
  
  const startDate = moment(schedule[0].scheduledAt)
  const endDate = moment(schedule[schedule.length - 1].scheduledAt)
  const estimatedDays = endDate.diff(startDate, 'days') + 1
  
  return {
    totalMessages: schedule.length,
    startDate: startDate.toDate(),
    endDate: endDate.toDate(),
    estimatedDays,
    dailyAverage: Math.ceil(schedule.length / estimatedDays)
  }
}
