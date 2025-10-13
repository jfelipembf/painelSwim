/**
 * CAMPAIGNS CONTEXT - Context para gerenciar estado de Campanhas
 */

import React, { createContext, useContext, useState, useCallback } from 'react'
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
  const loadCampaigns = useCallback(async () => {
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
  }, [showError])

  /**
   * Carrega campanhas ativas
   */
  const loadActiveCampaigns = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchActiveCampaigns()
      return data
    } catch (err) {
      showError(err.message || 'Não foi possível carregar as campanhas ativas.')
      throw err
    } finally {
      setLoading(false)
    }
  }, [showError])

  /**
   * Carrega uma campanha por ID
   */
  const loadCampaignById = useCallback(async (id) => {
    try {
      const data = await fetchCampaignById(id)
      return data
    } catch (err) {
      showError(err.message || 'Não foi possível carregar a campanha.')
      throw err
    }
  }, [showError])

  /**
   * Cria uma nova campanha
   */
  const addCampaign = useCallback(async (campaignData) => {
    try {
      const errors = validateCampaignData(campaignData)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      // Formatar dados
      const formattedData = formatCampaignData(campaignData)
      
      // Atualizar status automaticamente
      formattedData.status = getAutoStatus(formattedData)

      // Criar campanha
      const id = await createCampaign(formattedData)

      // Recarregar lista
      await loadCampaigns()

      showSuccess('Campanha criada com sucesso!')
      return id
    } catch (err) {
      showError(err.message || 'Não foi possível criar a campanha.')
      throw err
    }
  }, [loadCampaigns, showError, showSuccess])

  /**
   * Atualiza uma campanha
   */
  const editCampaign = useCallback(async (id, campaignData) => {
    try {
      // Validar dados
      const errors = validateCampaignData(campaignData)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      // Formatar dados
      const formattedData = formatCampaignData(campaignData)
      
      // Atualizar status automaticamente
      formattedData.status = getAutoStatus(formattedData)

      // Atualizar campanha
      await updateCampaign(id, formattedData)

      // Recarregar lista
      await loadCampaigns()
      showSuccess('Campanha atualizada com sucesso!')
    } catch (err) {
      showError(err.message || 'Não foi possível atualizar a campanha.')
      throw err
    }
  }, [loadCampaigns, showError, showSuccess])

  /**
   * Remove uma campanha
   */
  const removeCampaign = useCallback(async (id) => {
    try {
      // Buscar campanha para pegar URL da imagem
      const campaign = await fetchCampaignById(id)
      
      // Deletar imagem se existir
      if (campaign?.imageUrl) {
        await deleteCampaignImage(id, campaign.imageUrl)
      }

      // Deletar campanha
      await deleteCampaign(id)
      await loadCampaigns()
      showSuccess('Campanha removida com sucesso!')
    } catch (err) {
      showError(err.message || 'Não foi possível excluir a campanha.')
      throw err
    }
  }, [loadCampaigns, showError, showSuccess])

  /**
   * Faz upload de imagem da campanha
   */
  const uploadImage = useCallback(async (id, file) => {
    try {
      const campaign = await fetchCampaignById(id)
      
      if (campaign?.imageUrl) {
        await deleteCampaignImage(id, campaign.imageUrl)
      }
      const imageUrl = await uploadCampaignImage(id, file)
      
      // Recarregar lista
      await loadCampaigns()
      
      return imageUrl
    } catch (err) {
      showError(err.message || 'Não foi possível fazer upload da imagem.')
      throw err
    }
  }, [loadCampaigns, showError, showSuccess])

  /**
   * Remove imagem da campanha
   */
  const removeImage = useCallback(async (id, imageUrl) => {
    try {
      await deleteCampaignImage(id, imageUrl)
      await loadCampaigns()
      showSuccess('Imagem removida com sucesso!')
    } catch (err) {
      showError(err.message || 'Não foi possível remover a imagem.')
      throw err
    }
  }, [loadCampaigns, showError, showSuccess])

  const loadCampaignEligibleMembers = useCallback(async (campaign) => {
    try {
      return await getEligibleCampaignMembers(campaign)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar os alunos elegíveis.')
      throw err
    }
  }, [showError])

  const sendCampaignScheduled = useCallback(async (campaign, members) => {
    try {
      // Cria agenda de envio escalonado
      const schedule = createSendSchedule(members)
      const stats = getScheduleStats(schedule)
      
      // Adiciona à fila de envio
      await addToSendQueue(campaign.id, schedule)
      
      // Atualiza campanha com informações de agendamento
      await updateCampaign(campaign.id, {
        queuedCount: stats.totalMessages,
        queuedAt: new Date(),
        estimatedEndDate: stats.endDate
      })
      
      // Recarrega campanhas
      await loadCampaigns()
      
      showSuccess(
        `Campanha agendada! ${stats.totalMessages} mensagens serão enviadas em ${stats.estimatedDays} dia(s). ` +
        `Média de ${stats.dailyAverage} mensagens/dia.`
      )
      
      return { schedule, stats }
    } catch (err) {
      showError(err.message || 'Falha ao agendar campanha.')
      throw err
    }
  }, [showError, showSuccess, loadCampaigns])

  const sendCampaignManual = useCallback(async (campaign, members) => {
    try {
      const result = await sendCampaignMessagesManual(campaign, members)
      
      // Salva histórico de envio
      await saveCampaignSentHistory(campaign.id, members, result)
      
      // Recarrega campanhas para atualizar contador
      await loadCampaigns()
      
      showSuccess(`Campanha disparada! ${result.sent} enviados, ${result.failed} falharam.`)
      return result
    } catch (err) {
      showError(err.message || 'Falha ao disparar campanha manualmente.')
      throw err
    }
  }, [showError, showSuccess, loadCampaigns])

  const loadCampaignSentHistory = useCallback(async (campaignId) => {
    try {
      return await fetchCampaignSentHistory(campaignId)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar o histórico de envios.')
      throw err
    }
  }, [showError])

  const loadCampaignQueue = useCallback(async (campaignId) => {
    try {
      return await fetchCampaignQueue(campaignId)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar a fila de envios.')
      throw err
    }
  }, [showError])

  const loadCampaignQueueStats = useCallback(async (campaignId) => {
    try {
      return await fetchCampaignQueueStats(campaignId)
    } catch (err) {
      showError(err.message || 'Não foi possível carregar estatísticas da fila.')
      throw err
    }
  }, [showError])

  const value = {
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
    loadCampaignQueueStats
  }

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
