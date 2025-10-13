import React, { createContext, useCallback, useContext, useState } from "react"
import { useToast } from "../../../hooks/ui/useToast"
import {
  fetchLeads,
  fetchLeadById,
  createLead as createLeadRequest,
  updateLead as updateLeadRequest,
  deleteLead as deleteLeadRequest,
  changeStage,
  assignConsultant,
  addLeadNote,
  updateLastContact,
  updateNextFollowUp,
  fetchLeadsForFollowUp,
  fetchTodayExperimentals,
  fetchLeadsForReactivation,
  fetchLeadsByPeriod,
  markAsEnrolled,
  markAsLost
} from "../leads.db"
import { mapLead, buildLeadPayload, calculateNextFollowUp } from "../leads.domain"
import { LEAD_DEFAULT, DEFAULT_LEAD_COLUMNS, LEAD_STAGES } from "../leads.types"

const LeadsContext = createContext(null)

export const LeadsProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const [leads, setLeads] = useState([])
  const [columns, setColumns] = useState(DEFAULT_LEAD_COLUMNS)
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState(null)

  const [currentLead, setCurrentLead] = useState(LEAD_DEFAULT)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [currentError, setCurrentError] = useState(null)

  const [saving, setSaving] = useState(false)

  // ==================== CARREGAR LEADS ====================

  const loadLeads = useCallback(async (filters = {}) => {
    try {
      setListLoading(true)
      setListError(null)
      
      const response = await fetchLeads(filters)
      const mappedLeads = response.map(mapLead).filter(Boolean)
      
      // Filtrar leads por consultor (exceto cargos administrativos)
      const authUser = localStorage.getItem("authUser")
      const currentUser = authUser ? JSON.parse(authUser) : null
      
      // Verificar se é cargo administrativo
      const roleName = typeof currentUser?.role === 'string' 
        ? currentUser.role 
        : currentUser?.role?.name || ''
      
      const isAdmin = currentUser?.isSuperAdmin || (roleName && (
        roleName.toLowerCase().includes('ceo') ||
        roleName.toLowerCase().includes('coordenador') ||
        roleName.toLowerCase().includes('diretor') ||
        roleName.toLowerCase().includes('admin')
      ))
      
      // Se for admin, mostrar todos os leads. Senão, filtrar por consultor
      const filteredLeads = (!currentUser || isAdmin) ? mappedLeads : mappedLeads.filter(lead => {
        // Mostrar apenas leads do consultor atual
        return lead.consultantId === currentUser.uid || 
               lead.createdBy === currentUser.uid
      })
      
      setLeads(prevLeads => {
        if (JSON.stringify(prevLeads.map(l => l.id).sort()) === 
            JSON.stringify(filteredLeads.map(l => l.id).sort())) {
          return prevLeads
        }
        return filteredLeads
      })
      
      return filteredLeads
    } catch (error) {
      console.error("Erro ao carregar leads:", error)
      setListError(error?.message || "Erro ao carregar leads")
      showError(error?.message || "Erro ao carregar leads")
      return []
    } finally {
      setListLoading(false)
    }
  }, [showError])

  const loadLeadById = useCallback(async (leadId) => {
    try {
      setCurrentLoading(true)
      setCurrentError(null)
      
      const response = await fetchLeadById(leadId)
      const mappedLead = mapLead(response)
      
      setCurrentLead(mappedLead)
      return mappedLead
    } catch (error) {
      console.error("Erro ao carregar lead:", error)
      setCurrentError(error?.message || "Erro ao carregar lead")
      showError(error?.message || "Erro ao carregar lead")
      return null
    } finally {
      setCurrentLoading(false)
    }
  }, [showError])

  // ==================== CRUD ====================

  const createNewLead = useCallback(async (leadData, consultantId, consultantName) => {
    try {
      setSaving(true)
      
      const authUser = localStorage.getItem("authUser")
      const currentUser = authUser ? JSON.parse(authUser) : null
      
      const payload = buildLeadPayload({
        ...leadData,
        consultantId,
        consultantName,
        assignedTo: "consultor",
        assignedToName: consultantName,
        nextFollowUpAt: calculateNextFollowUp(leadData.stage),
        createdBy: currentUser?.uid || null,
        createdByName: currentUser?.displayName || currentUser?.email || "Sistema",
        createdByPhoto: currentUser?.photoURL || null
      })
      
      const leadId = await createLeadRequest(payload)
      const newLead = await fetchLeadById(leadId)
      const mappedLead = mapLead(newLead)
      
      setLeads(prevLeads => [mappedLead, ...prevLeads])
      
      showSuccess("Lead criado com sucesso!")
      return leadId
    } catch (error) {
      console.error("Erro ao criar lead:", error)
      showError(error?.message || "Erro ao criar lead")
      throw error
    } finally {
      setSaving(false)
    }
  }, [showSuccess, showError])

  const updateExistingLead = useCallback(async (leadId, leadData) => {
    try {
      setSaving(true)
      
      const payload = buildLeadPayload(leadData)
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId ? { ...lead, ...payload } : lead
        )
      )
      
      await updateLeadRequest(leadId, payload)
      
      showSuccess("Lead atualizado com sucesso!")
    } catch (error) {
      console.error("Erro ao atualizar lead:", error)
      showError(error?.message || "Erro ao atualizar lead")
      await loadLeads()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadLeads, showSuccess, showError])

  const deleteLead = useCallback(async (leadId) => {
    try {
      setSaving(true)
      
      setLeads(prevLeads => prevLeads.filter(lead => lead.id !== leadId))
      
      await deleteLeadRequest(leadId)
      
      showSuccess("Lead removido com sucesso!")
    } catch (error) {
      console.error("Erro ao remover lead:", error)
      showError(error?.message || "Erro ao remover lead")
      await loadLeads()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadLeads, showSuccess, showError])

  // ==================== MUDANÇA DE ESTÁGIO ====================

  const changeLeadStage = useCallback(async (leadId, newStage) => {
    try {
      const updateData = { stage: newStage }
      
      // Adicionar prazo de 5 dias se for Negociação
      if (newStage === LEAD_STAGES.NEGOTIATION) {
        const deliveryDate = new Date()
        deliveryDate.setDate(deliveryDate.getDate() + 5)
        updateData.deliveryDate = deliveryDate.toISOString().split('T')[0]
        updateData.deliveryTime = "18:00"
      }
      
      // Remover prazo se for Perdido ou Matriculado
      if (newStage === LEAD_STAGES.LOST || newStage === LEAD_STAGES.ENROLLED) {
        updateData.deliveryDate = null
        updateData.deliveryTime = null
      }
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId ? { ...lead, ...updateData } : lead
        )
      )
      
      await changeStage(leadId, newStage)
      
      if (newStage === LEAD_STAGES.NEGOTIATION) {
        await updateLeadRequest(leadId, {
          deliveryDate: updateData.deliveryDate,
          deliveryTime: updateData.deliveryTime
        })
        
        const formattedDate = new Date(updateData.deliveryDate).toLocaleDateString('pt-BR')
        showSuccess(`Lead movido para Negociação. Prazo de 5 dias adicionado automaticamente (até ${formattedDate}).`)
      }
      
      if (newStage === LEAD_STAGES.LOST || newStage === LEAD_STAGES.ENROLLED) {
        await updateLeadRequest(leadId, {
          deliveryDate: null,
          deliveryTime: null
        })
      }
      
      const nextFollowUp = calculateNextFollowUp(newStage)
      if (nextFollowUp) {
        await updateNextFollowUp(leadId, nextFollowUp)
      }
    } catch (error) {
      console.error("Erro ao mudar estágio:", error)
      showError(error?.message || "Erro ao mudar estágio")
      await loadLeads()
      throw error
    }
  }, [showError, showSuccess, loadLeads])

  // ==================== SUBSTATUS ====================

  const toggleSubstatus = useCallback(async (leadId, substepId) => {
    try {
      const lead = leads.find(l => l.id === leadId)
      if (!lead) return
      
      const currentSubstatus = lead.substatus || []
      const newSubstatus = currentSubstatus.includes(substepId)
        ? currentSubstatus.filter(s => s !== substepId)
        : [...currentSubstatus, substepId]
      
      setLeads(prevLeads => 
        prevLeads.map(l => 
          l.id === leadId ? { ...l, substatus: newSubstatus } : l
        )
      )
      
      await updateLeadRequest(leadId, { substatus: newSubstatus })
    } catch (error) {
      console.error("Erro ao atualizar substatus:", error)
      await loadLeads()
    }
  }, [leads, loadLeads])

  // ==================== NOTAS ====================

  const addStepNote = useCallback(async (leadId, stepId, noteText, userId, userName) => {
    try {
      const lead = leads.find(l => l.id === leadId)
      const stepNotes = lead?.stepNotes || {}
      const stepNotesList = stepNotes[stepId] || []
      
      const newNote = {
        id: Date.now().toString(),
        text: noteText,
        date: new Date(),
        userId,
        userName
      }
      
      const updatedStepNotes = {
        ...stepNotes,
        [stepId]: [...stepNotesList, newNote]
      }
      
      setLeads(prevLeads => 
        prevLeads.map(l => 
          l.id === leadId ? { ...l, stepNotes: updatedStepNotes } : l
        )
      )
      
      await updateLeadRequest(leadId, { stepNotes: updatedStepNotes })
      
      showSuccess("Nota adicionada!")
    } catch (error) {
      console.error("Erro ao adicionar nota:", error)
      showError("Erro ao adicionar nota")
      await loadLeads()
    }
  }, [leads, loadLeads, showSuccess, showError])

  const editStepNote = useCallback(async (leadId, stepId, noteId, newText) => {
    try {
      const lead = leads.find(l => l.id === leadId)
      const stepNotes = lead?.stepNotes || {}
      const stepNotesList = stepNotes[stepId] || []
      
      const updatedNotesList = stepNotesList.map(note => 
        note.id === noteId ? { ...note, text: newText, editedAt: new Date() } : note
      )
      
      const updatedStepNotes = {
        ...stepNotes,
        [stepId]: updatedNotesList
      }
      
      setLeads(prevLeads => 
        prevLeads.map(l => 
          l.id === leadId ? { ...l, stepNotes: updatedStepNotes } : l
        )
      )
      
      await updateLeadRequest(leadId, { stepNotes: updatedStepNotes })
      
      showSuccess("Nota atualizada!")
    } catch (error) {
      console.error("Erro ao editar nota:", error)
      showError("Erro ao editar nota")
      await loadLeads()
    }
  }, [leads, loadLeads, showSuccess, showError])

  const deleteStepNote = useCallback(async (leadId, stepId, noteId) => {
    try {
      const lead = leads.find(l => l.id === leadId)
      const stepNotes = lead?.stepNotes || {}
      const stepNotesList = stepNotes[stepId] || []
      
      const updatedNotesList = stepNotesList.filter(note => note.id !== noteId)
      
      const updatedStepNotes = {
        ...stepNotes,
        [stepId]: updatedNotesList
      }
      
      setLeads(prevLeads => 
        prevLeads.map(l => 
          l.id === leadId ? { ...l, stepNotes: updatedStepNotes } : l
        )
      )
      
      await updateLeadRequest(leadId, { stepNotes: updatedStepNotes })
      
      showSuccess("Nota removida!")
    } catch (error) {
      console.error("Erro ao remover nota:", error)
      showError("Erro ao remover nota")
      await loadLeads()
    }
  }, [leads, loadLeads, showSuccess, showError])

  // ==================== AÇÕES RÁPIDAS ====================

  const enrollLead = useCallback(async (leadId, enrollmentData) => {
    try {
      setSaving(true)
      
      const convertedAt = new Date().toISOString()
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId 
            ? { 
                ...lead, 
                status: 'enrolled', 
                enrollment: enrollmentData,
                deliveryDate: null,
                deliveryTime: null,
                experimental: {
                  ...lead.experimental,
                  converted: true,
                  convertedAt
                }
              } 
            : lead
        )
      )
      
      await markAsEnrolled(leadId, enrollmentData)
      
      await updateLeadRequest(leadId, {
        deliveryDate: null,
        deliveryTime: null,
        'experimental.converted': true,
        'experimental.convertedAt': convertedAt
      })
      
      showSuccess("🎉 Lead matriculado com sucesso!")
    } catch (error) {
      console.error("Erro ao matricular lead:", error)
      showError(error?.message || "Erro ao matricular lead")
      await loadLeads()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadLeads, showSuccess, showError])

  const lostLead = useCallback(async (leadId, lostReason, lostDetails = null) => {
    try {
      setSaving(true)
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId 
            ? { 
                ...lead, 
                status: 'lost', 
                lostReason, 
                lostDetails,
                deliveryDate: null,
                deliveryTime: null
              } 
            : lead
        )
      )
      
      await markAsLost(leadId, lostReason, lostDetails)
      
      await updateLeadRequest(leadId, {
        deliveryDate: null,
        deliveryTime: null
      })
      
      showSuccess("Lead marcado como perdido. Reativação agendada para 90 dias.")
    } catch (error) {
      console.error("Erro ao marcar lead como perdido:", error)
      showError(error?.message || "Erro ao marcar lead como perdido")
      await loadLeads()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadLeads, showSuccess, showError])

  const markAsConfirmedD1 = useCallback(async (leadId) => {
    try {
      setSaving(true)
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId 
            ? { 
                ...lead, 
                experimental: { 
                  ...lead.experimental, 
                  confirmedD1: true 
                } 
              } 
            : lead
        )
      )
      
      await updateLeadRequest(leadId, { 
        'experimental.confirmedD1': true 
      })
      
      showSuccess("Confirmação D-1 registrada!")
    } catch (error) {
      console.error("Erro ao confirmar D-1:", error)
      showError(error?.message || "Erro ao confirmar D-1")
      await loadLeads()
    } finally {
      setSaving(false)
    }
  }, [loadLeads, showSuccess, showError])

  const markAsAttended = useCallback(async (leadId, attended = true) => {
    try {
      setSaving(true)
      
      const newStage = attended ? LEAD_STAGES.NEGOTIATION : LEAD_STAGES.LOST
      
      let deliveryDate = null
      let deliveryTime = null
      
      if (attended) {
        const date = new Date()
        date.setDate(date.getDate() + 5)
        deliveryDate = date.toISOString().split('T')[0]
        deliveryTime = "18:00"
      }
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId 
            ? { 
                ...lead, 
                experimental: { 
                  ...lead.experimental, 
                  attended,
                  noShowCount: attended ? lead.experimental?.noShowCount || 0 : (lead.experimental?.noShowCount || 0) + 1,
                  lastNoShowDate: attended ? lead.experimental?.lastNoShowDate : new Date()
                },
                stage: newStage,
                lastContactAt: new Date(),
                deliveryDate: attended ? deliveryDate : null,
                deliveryTime: attended ? deliveryTime : null
              } 
            : lead
        )
      )
      
      const lead = leads.find(l => l.id === leadId)
      const currentNoShowCount = lead?.experimental?.noShowCount || 0
      
      const updateData = { 
        'experimental.attended': attended,
        'experimental.noShowCount': attended ? 0 : currentNoShowCount + 1,
        'experimental.lastNoShowDate': attended ? null : new Date(),
        stage: newStage,
        lastContactAt: new Date(),
        deliveryDate: attended ? deliveryDate : null,
        deliveryTime: attended ? deliveryTime : null
      }
      
      await updateLeadRequest(leadId, updateData)
      
      if (attended) {
        const formattedDate = new Date(deliveryDate).toLocaleDateString('pt-BR')
        showSuccess(`Comparecimento registrado! Lead movido para Negociação com prazo de 5 dias (até ${formattedDate}).`)
      } else {
        showSuccess("No-show registrado. Lead movido para Perdidos.")
      }
    } catch (error) {
      console.error("Erro ao marcar comparecimento:", error)
      showError(error?.message || "Erro ao marcar comparecimento")
      await loadLeads()
    } finally {
      setSaving(false)
    }
  }, [leads, loadLeads, showSuccess, showError])

  const markAsGhosted = useCallback(async (leadId) => {
    try {
      setSaving(true)
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId 
            ? { 
                ...lead, 
                stage: LEAD_STAGES.LOST,
                lostReason: 'nao_respondeu',
                lastContactAt: new Date(),
                deliveryDate: null,
                deliveryTime: null
              } 
            : lead
        )
      )
      
      await updateLeadRequest(leadId, { 
        stage: LEAD_STAGES.LOST,
        lostReason: 'nao_respondeu',
        lastContactAt: new Date(),
        deliveryDate: null,
        deliveryTime: null
      })
      
      showSuccess("Lead marcado como 'Não responde'. Movido para Perdidos.")
    } catch (error) {
      console.error("Erro ao marcar como ghosted:", error)
      showError(error?.message || "Erro ao atualizar lead")
      await loadLeads()
    } finally {
      setSaving(false)
    }
  }, [loadLeads, showSuccess, showError])

  // ==================== RELATÓRIOS ====================

  const loadFollowUpLeads = useCallback(async () => {
    try {
      setListLoading(true)
      const response = await fetchLeadsForFollowUp()
      return response.map(mapLead).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar leads para follow-up:", error)
      showError("Erro ao carregar leads para follow-up")
      return []
    } finally {
      setListLoading(false)
    }
  }, [showError])

  const loadTodayExperimentals = useCallback(async () => {
    try {
      setListLoading(true)
      const response = await fetchTodayExperimentals()
      return response.map(mapLead).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar experimentais de hoje:", error)
      showError("Erro ao carregar experimentais de hoje")
      return []
    } finally {
      setListLoading(false)
    }
  }, [showError])

  const loadReactivationLeads = useCallback(async () => {
    try {
      setListLoading(true)
      const response = await fetchLeadsForReactivation()
      return response.map(mapLead).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar leads para reativação:", error)
      showError("Erro ao carregar leads para reativação")
      return []
    } finally {
      setListLoading(false)
    }
  }, [showError])

  const loadLeadsByPeriod = useCallback(async (startDate, endDate) => {
    try {
      setListLoading(true)
      const response = await fetchLeadsByPeriod(startDate, endDate)
      return response.map(mapLead).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar leads por período:", error)
      showError("Erro ao carregar leads por período")
      return []
    } finally {
      setListLoading(false)
    }
  }, [showError])

  const assignLeadConsultant = useCallback(async (leadId, consultantId, consultantName) => {
    try {
      setSaving(true)
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId 
            ? { ...lead, consultantId, consultantName } 
            : lead
        )
      )
      
      await assignConsultant(leadId, consultantId, consultantName)
      
      showSuccess(`Lead atribuído a ${consultantName}`)
    } catch (error) {
      console.error("Erro ao atribuir consultor:", error)
      showError(error?.message || "Erro ao atribuir consultor")
      await loadLeads()
    } finally {
      setSaving(false)
    }
  }, [loadLeads, showSuccess, showError])

  const addNote = useCallback(async (leadId, noteText) => {
    try {
      await addLeadNote(leadId, noteText)
      await loadLeads()
      showSuccess("Nota adicionada!")
    } catch (error) {
      console.error("Erro ao adicionar nota:", error)
      showError("Erro ao adicionar nota")
    }
  }, [loadLeads, showSuccess, showError])

  const registerContact = useCallback(async (leadId, contactType) => {
    try {
      await updateLastContact(leadId, contactType)
      await loadLeads()
      showSuccess("Contato registrado!")
    } catch (error) {
      console.error("Erro ao registrar contato:", error)
      showError("Erro ao registrar contato")
    }
  }, [loadLeads, showSuccess, showError])

  const value = {
    // Estado
    leads,
    setLeads,
    columns,
    currentLead,
    listLoading,
    currentLoading,
    saving,
    listError,
    currentError,
    
    // Carregar
    loadLeads,
    loadLeadById,
    
    // CRUD
    createNewLead,
    updateExistingLead,
    deleteLead,
    
    // Operações
    changeLeadStage,
    toggleSubstatus,
    addStepNote,
    editStepNote,
    deleteStepNote,
    assignLeadConsultant,
    addNote,
    registerContact,
    
    // Ações rápidas
    markAsConfirmedD1,
    markAsAttended,
    markAsGhosted,
    enrollLead,
    lostLead,
    
    // Relatórios
    loadFollowUpLeads,
    loadTodayExperimentals,
    loadReactivationLeads,
    loadLeadsByPeriod,
    
    // Setters
    setCurrentLead
  }

  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>
}

export const useLeads = () => {
  const context = useContext(LeadsContext)
  if (!context) {
    throw new Error("useLeads must be used within a LeadsProvider")
  }
  return context
}
