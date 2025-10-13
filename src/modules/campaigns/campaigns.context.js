/**
 * CAMPAIGNS CONTEXT - Context otimizado para gerenciar estado de Campanhas
 * 
 * OTIMIZAÇÕES:
 * - Atualização local do estado sem recarregar do Firestore
 * - useMemo para evitar recriação do value
 * - Remoção de dependências desnecessárias nos useCallback
 * - Cache de dados para evitar chamadas repetidas
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { useToast } from '../../hooks/ui/useToast'
import {
  fetchCampaigns,
  fetchActiveCampaigns,
  fetchCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  uploadCampaignImage,
  deleteCampaignImage,
  saveCampaignSentHistory,
  fetchCampaignSentHistory,
  addToSendQueue,
  fetchCampaignQueue,
  fetchCampaignQueueStats
} from './campaigns.db'
import {
  getEligibleCampaignMembers,
  sendCampaignMessagesManual
} from './campaigns.manual'
import {
  validateCampaignData,
  formatCampaignData,
  getAutoStatus,
  createSendSchedule,
  getScheduleStats
} from './campaigns.domain'

const CampaignsContext = createContext()

export const CampaignsProvider = ({ children }) => {
  const { showError, showSuccess } = useToast()
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(false)

  /**
   * Carrega todas as campanhas
   */
  const loadCampaigns = useCallback(async (forceReload = false) => {
    // Se já tem dados e não é force reload, não recarrega
    if (campaigns.length > 0 && !forceReload) {
      return campaigns
    }

    setLoading(true)
    try {
      const data = await fetchCampaigns()
      setCampaigns(data)
      return data
    } catch (err) {
      showError(err.message || 'Não foi possível carregar as campanhas.')
      throw err
    } finally {
      setLoading(false)
    }
  }, [campaigns.length, showError])

  /**
   * Carrega campanhas ativas (não afeta o estado principal)
   */
  const loadActiveCampaigns = useCallback(async () => {
    try {
      return await fetchActiveCampaigns()
    } catch (err) {
      showError(err.message || 'Não foi possível carregar as campanhas ativas.')
      throw err
    }
  }, [showError])

  /**
   * Carrega uma campanha por ID (busca no cache primeiro)
   */
  const loadCampaignById = useCallback(async (id) => {
    try {
      // Tenta buscar do cache local primeiro
      const cached = campaigns.find(c => c.id === id)
      if (cached) {
        return cached
      }
      
      // Se não encontrou, busca do Firestore
      const data = await fetchCampaignById(id)
      return data
    } catch (err) {
      showError(err.message || 'Não foi possível carregar a campanha.')
      throw err
    }
  }, [campaigns, showError])

  /**
   * Cria uma nova campanha (atualiza estado local)
   */
  const addCampaign = useCallback(async (campaignData) => {
    try {
      const errors = validateCampaignData(campaignData)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      const formattedData = formatCampaignData(campaignData)
      formattedData.status = getAutoStatus(formattedData)

      const id = await createCampaign(formattedData)

      // Atualiza estado local sem recarregar do Firestore
      const newCampaign = { 
        ...formattedData, 
        id,
        sentCount: 0,
        queuedCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      setCampaigns(prev => [newCampaign, ...prev])

      showSuccess('Campanha criada com sucesso!')
      return id
    } catch (err) {
      showError(err.message || 'Não foi possível criar a campanha.')
      throw err
    }
  }, [showError, showSuccess])

  /**
   * Atualiza uma campanha (atualiza estado local)
   */
  const editCampaign = useCallback(async (id, campaignData) => {
    try {
      const errors = validateCampaignData(campaignData)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      const formattedData = formatCampaignData(campaignData)
      formattedData.status = getAutoStatus(formattedData)

      await updateCampaign(id, formattedData)

      // Atualiza estado local sem recarregar do Firestore
      setCampaigns(prev => prev.map(c => 
        c.id === id ? { ...c, ...formattedData, updatedAt: new Date() } : c
      ))
      
      showSuccess('Campanha atualizada com sucesso!')
    } catch (err) {
      showError(err.message || 'Não foi possível atualizar a campanha.')
      throw err
    }
  }, [showError, showSuccess])

  /**
   * Remove uma campanha (atualiza estado local)
   */
  const removeCampaign = useCallback(async (id) => {
    try {
      // Busca campanha do estado local (evita chamada ao Firestore)
      const campaign = campaigns.find(c => c.id === id)
      
      if (campaign?.imageUrl) {
        await deleteCampaignImage(id, campaign.imageUrl)
      }

      await deleteCampaign(id)
      
      // Atualiza estado local sem recarregar do Firestore
      setCampaigns(prev => prev.filter(c => c.id !== id))
      
      showSuccess('Campanha removida com sucesso!')
    } catch (err) {
      showError(err.message || 'Não foi possível excluir a campanha.')
      throw err
    }
  }, [campaigns, showError, showSuccess])

  /**
   * Faz upload de imagem da campanha (atualiza estado local)
   */
  const uploadImage = useCallback(async (id, file) => {
    try {
      const campaign = campaigns.find(c => c.id === id)
      
      if (campaign?.imageUrl) {
        await deleteCampaignImage(id, campaign.imageUrl)
      }
      
      const imageUrl = await uploadCampaignImage(id, file)
      
      // Atualiza estado local sem recarregar do Firestore
      setCampaigns(prev => prev.map(c => 
        c.id === id ? { ...c, imageUrl, updatedAt: new Date() } : c
      ))
      
      showSuccess('Imagem enviada com sucesso!')
      return imageUrl
    } catch (err) {
      showError(err.message || 'Não foi possível fazer upload da imagem.')
      throw err
    }
  }, [campaigns, showError, showSuccess])

  /**
   * Remove imagem da campanha (atualiza estado local)
   */
  const removeImage = useCallback(async (id, imageUrl) => {
    try {
      await deleteCampaignImage(id, imageUrl)
      
      // Atualiza estado local sem recarregar do Firestore
      setCampaigns(prev => prev.map(c => 
        c.id === id ? { ...c, imageUrl: null, updatedAt: new Date() } : c
      ))
      
      showSuccess('Imagem removida com sucesso!')
    } catch (err) {
      showError(err.message || 'Não foi possível remover a imagem.')
      throw err
    }
  }, [showError, showSuccess])

  /**
   * Carrega membros elegíveis (não afeta estado)
   */
  const loadCampaignEligibleMembers = useCallback(async (campaign) => {
    try {
      return await getEligibleCampaignMembers(campaign)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar os alunos elegíveis.')
      throw err
    }
  }, [showError])

  /**
   * Envia campanha agendada (atualiza estado local)
   */
  const sendCampaignScheduled = useCallback(async (campaign, members) => {
    try {
      const schedule = createSendSchedule(members)
      const stats = getScheduleStats(schedule)
      
      await addToSendQueue(campaign.id, schedule)
      
      await updateCampaign(campaign.id, {
        queuedCount: stats.totalMessages,
        queuedAt: new Date(),
        estimatedEndDate: stats.endDate
      })
      
      // Atualiza estado local sem recarregar do Firestore
      setCampaigns(prev => prev.map(c => 
        c.id === campaign.id ? { 
          ...c, 
          queuedCount: stats.totalMessages,
          queuedAt: new Date(),
          estimatedEndDate: stats.endDate,
          updatedAt: new Date()
        } : c
      ))
      
      showSuccess(
        `Campanha agendada! ${stats.totalMessages} mensagens serão enviadas em ${stats.estimatedDays} dia(s). ` +
        `Média de ${stats.dailyAverage} mensagens/dia.`
      )
      
      return { schedule, stats }
    } catch (err) {
      showError(err.message || 'Falha ao agendar campanha.')
      throw err
    }
  }, [showError, showSuccess])

  /**
   * Envia campanha manual (atualiza estado local)
   */
  const sendCampaignManual = useCallback(async (campaign, members) => {
    try {
      const result = await sendCampaignMessagesManual(campaign, members)
      
      await saveCampaignSentHistory(campaign.id, members, result)
      
      // Atualiza estado local sem recarregar do Firestore
      setCampaigns(prev => prev.map(c => 
        c.id === campaign.id ? { 
          ...c, 
          sentCount: (c.sentCount || 0) + result.sent,
          lastSentAt: new Date(),
          updatedAt: new Date()
        } : c
      ))
      
      showSuccess(`Campanha disparada! ${result.sent} enviados, ${result.failed} falharam.`)
      return result
    } catch (err) {
      showError(err.message || 'Falha ao disparar campanha manualmente.')
      throw err
    }
  }, [showError, showSuccess])

  /**
   * Carrega histórico de envios (não afeta estado)
   */
  const loadCampaignSentHistory = useCallback(async (campaignId) => {
    try {
      return await fetchCampaignSentHistory(campaignId)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar o histórico de envios.')
      throw err
    }
  }, [showError])

  /**
   * Carrega fila de envios (não afeta estado)
   */
  const loadCampaignQueue = useCallback(async (campaignId) => {
    try {
      return await fetchCampaignQueue(campaignId)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar a fila de envios.')
      throw err
    }
  }, [showError])

  /**
   * Carrega estatísticas da fila (não afeta estado)
   */
  const loadCampaignQueueStats = useCallback(async (campaignId) => {
    try {
      return await fetchCampaignQueueStats(campaignId)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar estatísticas da fila.')
      throw err
    }
  }, [showError])

  /**
   * Atualiza campanha específica no estado (útil para atualizações da Cloud Function)
   */
  const updateCampaignInState = useCallback((campaignId, updates) => {
    setCampaigns(prev => prev.map(c => 
      c.id === campaignId ? { ...c, ...updates, updatedAt: new Date() } : c
    ))
  }, [])

  // Memoiza o value para evitar re-renders desnecessários
  const value = useMemo(() => ({
    campaigns,
    loading,
    loadCampaigns,
    loadActiveCampaigns,
    loadCampaignById,
    addCampaign,
    editCampaign,
    removeCampaign,
    uploadImage,
    removeImage,
    loadCampaignEligibleMembers,
    sendCampaignScheduled,
    sendCampaignManual,
    loadCampaignSentHistory,
    loadCampaignQueue,
    loadCampaignQueueStats,
    updateCampaignInState
  }), [
    campaigns,
    loading,
    loadCampaigns,
    loadActiveCampaigns,
    loadCampaignById,
    addCampaign,
    editCampaign,
    removeCampaign,
    uploadImage,
    removeImage,
    loadCampaignEligibleMembers,
    sendCampaignScheduled,
    sendCampaignManual,
    loadCampaignSentHistory,
    loadCampaignQueue,
    loadCampaignQueueStats,
    updateCampaignInState
  ])

  return (
    <CampaignsContext.Provider value={value}>
      {children}
    </CampaignsContext.Provider>
  )
}

export const useCampaigns = () => {
  const context = useContext(CampaignsContext)
  if (!context) {
    throw new Error('useCampaigns must be used within a CampaignsProvider')
  }
  return context
}
