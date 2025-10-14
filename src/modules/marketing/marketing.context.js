// ========================================
// MARKETING CONTEXT
// ========================================

import React, { createContext, useContext, useState, useCallback } from 'react'
import {
  fetchAllCampaigns,
  fetchCampaignById,
  fetchActiveCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign
} from './marketing.db'
import {
  validateCampaignData,
  prepareCampaignForSave,
  prepareCampaignForEdit
} from './marketing.domain'
import { INITIAL_CAMPAIGN_DATA } from './marketing.types'

const MarketingContext = createContext()

export const useMarketing = () => {
  const context = useContext(MarketingContext)
  if (!context) {
    throw new Error('useMarketing deve ser usado dentro de MarketingProvider')
  }
  return context
}

export const MarketingProvider = ({ children }) => {
  const [campaigns, setCampaigns] = useState([])
  const [campaignsLoading, setCampaignsLoading] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState(INITIAL_CAMPAIGN_DATA)
  const [isEditing, setIsEditing] = useState(false)

  // ========================================
  // LOAD CAMPAIGNS
  // ========================================

  const loadCampaigns = useCallback(async () => {
    setCampaignsLoading(true)
    try {
      const data = await fetchAllCampaigns()
      setCampaigns(data)
      return data
    } catch (error) {
      console.error('Erro ao carregar campanhas:', error)
      throw error
    } finally {
      setCampaignsLoading(false)
    }
  }, [])

  const loadActiveCampaigns = useCallback(async () => {
    setCampaignsLoading(true)
    try {
      const data = await fetchActiveCampaigns()
      return data
    } catch (error) {
      console.error('Erro ao carregar campanhas ativas:', error)
      throw error
    } finally {
      setCampaignsLoading(false)
    }
  }, [])

  // ========================================
  // MODAL CONTROL
  // ========================================

  const openModal = useCallback(() => {
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setFormData(INITIAL_CAMPAIGN_DATA)
    setIsEditing(false)
    setSelectedCampaign(null)
  }, [])

  // ========================================
  // FORM CONTROL
  // ========================================

  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }, [])

  const resetForm = useCallback(() => {
    setFormData(INITIAL_CAMPAIGN_DATA)
    setIsEditing(false)
    setSelectedCampaign(null)
  }, [])

  // ========================================
  // CRUD OPERATIONS
  // ========================================

  const handleCreate = useCallback(async (data = formData) => {
    try {
      // Validar dados
      const errors = validateCampaignData(data)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      // Preparar dados
      const preparedData = prepareCampaignForSave(data)

      // Criar campanha
      const newCampaign = await createCampaign(preparedData)

      // Atualizar lista
      setCampaigns(prev => [newCampaign, ...prev])

      // Limpar formulário e fechar modal
      resetForm()
      closeModal()

      return newCampaign
    } catch (error) {
      console.error('Erro ao criar campanha:', error)
      throw error
    }
  }, [formData, resetForm, closeModal])

  const handleUpdate = useCallback(async (id, data = formData) => {
    try {
      // Validar dados
      const errors = validateCampaignData(data)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      // Preparar dados
      const preparedData = prepareCampaignForSave(data)

      // Atualizar campanha
      const updatedCampaign = await updateCampaign(id, preparedData)

      // Atualizar lista
      setCampaigns(prev =>
        prev.map(campaign =>
          campaign.id === id ? { ...campaign, ...updatedCampaign } : campaign
        )
      )

      // Limpar formulário e fechar modal
      resetForm()
      closeModal()

      return updatedCampaign
    } catch (error) {
      console.error('Erro ao atualizar campanha:', error)
      throw error
    }
  }, [formData, resetForm, closeModal])

  const handleDelete = useCallback(async (id) => {
    try {
      await deleteCampaign(id)

      // Remover da lista
      setCampaigns(prev => prev.filter(campaign => campaign.id !== id))

      return { id }
    } catch (error) {
      console.error('Erro ao deletar campanha:', error)
      throw error
    }
  }, [])

  const handleEdit = useCallback((campaign) => {
    const preparedData = prepareCampaignForEdit(campaign)
    setFormData(preparedData)
    setSelectedCampaign(campaign)
    setIsEditing(true)
    openModal()
  }, [openModal])

  // ========================================
  // CONTEXT VALUE
  // ========================================

  const value = {
    // State
    campaigns,
    campaignsLoading,
    selectedCampaign,
    modalOpen,
    formData,
    isEditing,

    // Actions
    loadCampaigns,
    loadActiveCampaigns,
    openModal,
    closeModal,
    handleInputChange,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleEdit,
    resetForm,
    setFormData
  }

  return (
    <MarketingContext.Provider value={value}>
      {children}
    </MarketingContext.Provider>
  )
}

