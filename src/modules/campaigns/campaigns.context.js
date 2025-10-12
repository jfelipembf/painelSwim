/**
 * CAMPAIGNS CONTEXT - Context para gerenciar estado de Campanhas
 */

import React, { createContext, useContext, useState, useCallback } from 'react'
import {
  fetchCampaigns,
  fetchActiveCampaigns,
  fetchCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  uploadCampaignImage,
  deleteCampaignImage
} from './campaigns.db'
import {
  validateCampaignData,
  formatCampaignData,
  getAutoStatus
} from './campaigns.domain'

const CampaignsContext = createContext()

export const CampaignsProvider = ({ children }) => {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Carrega todas as campanhas
   */
  const loadCampaigns = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchCampaigns()
      setCampaigns(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Carrega campanhas ativas
   */
  const loadActiveCampaigns = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchActiveCampaigns()
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Carrega uma campanha por ID
   */
  const loadCampaignById = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchCampaignById(id)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Cria uma nova campanha
   */
  const addCampaign = useCallback(async (campaignData) => {
    setLoading(true)
    setError(null)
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

      // Criar campanha
      const id = await createCampaign(formattedData)

      // Recarregar lista
      await loadCampaigns()

      return id
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadCampaigns])

  /**
   * Atualiza uma campanha
   */
  const editCampaign = useCallback(async (id, campaignData) => {
    setLoading(true)
    setError(null)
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
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadCampaigns])

  /**
   * Remove uma campanha
   */
  const removeCampaign = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      // Buscar campanha para pegar URL da imagem
      const campaign = await fetchCampaignById(id)
      
      // Deletar imagem se existir
      if (campaign?.imageUrl) {
        await deleteCampaignImage(id, campaign.imageUrl)
      }

      // Deletar campanha
      await deleteCampaign(id)

      // Recarregar lista
      await loadCampaigns()
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadCampaigns])

  /**
   * Faz upload de imagem da campanha
   */
  const uploadImage = useCallback(async (id, file) => {
    setLoading(true)
    setError(null)
    try {
      const imageUrl = await uploadCampaignImage(id, file)
      
      // Recarregar lista
      await loadCampaigns()
      
      return imageUrl
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadCampaigns])

  /**
   * Remove imagem da campanha
   */
  const removeImage = useCallback(async (id, imageUrl) => {
    setLoading(true)
    setError(null)
    try {
      await deleteCampaignImage(id, imageUrl)
      
      // Recarregar lista
      await loadCampaigns()
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadCampaigns])

  const value = {
    campaigns,
    loading,
    error,
    loadCampaigns,
    loadActiveCampaigns,
    loadCampaignById,
    addCampaign,
    editCampaign,
    removeCampaign,
    uploadImage,
    removeImage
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
