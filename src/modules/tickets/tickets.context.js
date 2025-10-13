import React, { createContext, useCallback, useContext, useState } from "react"
import { useToast } from "../../hooks/ui/useToast"
import moment from "moment"
import {
  fetchTickets,
  fetchTicketById,
  createTicket as createTicketRequest,
  updateTicket as updateTicketRequest,
  deleteTicket as deleteTicketRequest,
  assignTicket,
  changeTicketStage,
  changeTicketPriority,
  resolveTicket,
  reopenTicket,
  addTicketNote,
  addTicketEvidence,
  updateTicketSLA,
  sendBroadcast,
  fetchOverdueTickets,
  fetchSLAAlertTickets,
  fetchTicketsByStudent,
  fetchOpenTicketsByAssignee,
  fetchPendingBroadcasts,
  fetchStaleWaitingTickets,
  fetchTicketsByPeriod
} from "./tickets.db"
import { 
  mapTicket, 
  buildTicketPayload, 
  calculateSLA, 
  autoPrioritize, 
  autoAssign 
} from "./tickets.domain"
import { TICKET_DEFAULT, DEFAULT_TICKET_COLUMNS } from "./tickets.types"
import { sendWhatsAppText } from "../../services/evolutionApi"
import { PERMISSIONS } from "../../constants/permissions"

const TicketsContext = createContext(null)

export const TicketsProvider = ({ children }) => {
  const { showSuccess, showError, showWarning, showInfo } = useToast()

  const [tickets, setTickets] = useState([])
  const [columns, setColumns] = useState(DEFAULT_TICKET_COLUMNS)
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState(null)

  const [currentTicket, setCurrentTicket] = useState(TICKET_DEFAULT)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [currentError, setCurrentError] = useState(null)

  const [saving, setSaving] = useState(false)

  // ==================== CARREGAR TICKETS ====================

  const getCurrentUser = useCallback(() => {
    try {
      const authUser = localStorage.getItem("authUser")
      if (!authUser) return null
      return JSON.parse(authUser)
    } catch (error) {
      console.error("Erro ao obter usuário autenticado:", error)
      return null
    }
  }, [])

  const canViewAllTickets = useCallback((user) => {
    if (!user) return false

    // ✅ Verificar se é Super Admin (user.isSuperAdmin OU role.isSuperAdmin)
    const role = user.role
    const isSuperAdmin = Boolean(
      user?.isSuperAdmin === true || 
      (role && typeof role === 'object' && role.isSuperAdmin === true)
    )
    
    if (isSuperAdmin) return true

    // ✅ Verificar se tem permissão específica para ver todos os tickets
    if (role && typeof role === 'object' && Array.isArray(role.permissions)) {
      return role.permissions.includes(PERMISSIONS.TICKETS_VIEW_ALL)
    }

    return false
  }, [])

  const filterTicketsForUser = useCallback((ticketsList, user) => {
    if (!user) return []

    if (canViewAllTickets(user)) {
      return ticketsList
    }

    const userId = user.uid
    if (!userId) return []

    return ticketsList.filter(ticket => {
      return (
        ticket.collaboratorId === userId ||
        ticket.assignedToId === userId ||
        ticket.createdBy === userId
      )
    })
  }, [canViewAllTickets])

  const loadTickets = useCallback(async (filters = {}) => {
    try {
      setListLoading(true)
      setListError(null)
      
      const response = await fetchTickets(filters)
      const mappedTickets = response.map(mapTicket).filter(Boolean)
      const currentUser = getCurrentUser()
      const visibleTickets = filterTicketsForUser(mappedTickets, currentUser)
      
      // Atualiza apenas se houver mudanças
      setTickets(prevTickets => {
        if (JSON.stringify(prevTickets.map(t => t.id).sort()) === 
            JSON.stringify(visibleTickets.map(t => t.id).sort())) {
          return prevTickets
        }
        return visibleTickets
      })
      
      return visibleTickets
    } catch (error) {
      console.error("Erro ao carregar tickets:", error)
      setListError(error?.message || "Erro ao carregar tickets")
      showError(error?.message || "Erro ao carregar tickets")
      return []
    } finally {
      setListLoading(false)
    }
  }, [getCurrentUser, filterTicketsForUser, showError])

  const loadTicketById = useCallback(async (ticketId) => {
    try {
      setCurrentLoading(true)
      setCurrentError(null)
      
      const response = await fetchTicketById(ticketId)
      const mappedTicket = mapTicket(response)
      const currentUser = getCurrentUser()

      if (!mappedTicket) {
        setCurrentTicket(null)
        return null
      }

      if (!canViewAllTickets(currentUser)) {
        const userId = currentUser?.uid
        const canView = userId && (
          mappedTicket.collaboratorId === userId ||
          mappedTicket.assignedToId === userId ||
          mappedTicket.createdBy === userId
        )

        if (!canView) {
          setCurrentTicket(null)
          showWarning("Você não tem permissão para visualizar este ticket.")
          return null
        }
      }
      
      setCurrentTicket(mappedTicket)
      return mappedTicket
    } catch (error) {
      console.error("Erro ao carregar ticket:", error)
      setCurrentError(error?.message || "Erro ao carregar ticket")
      showError(error?.message || "Erro ao carregar ticket")
      return null
    } finally {
      setCurrentLoading(false)
    }
  }, [showError])

  // ==================== CRUD ====================

  const notifyCollaborator = useCallback(async (ticket, delayMs = 0) => {
    if (!ticket?.collaboratorPhone) {
      return
    }

    try {
      const collaboratorName = ticket.collaboratorName || ticket.assignedToName || "colaborador"
      const firstName = collaboratorName.split(" ")[0] || collaboratorName

      const formattedDate = ticket.deliveryDate
        ? moment(ticket.deliveryDate).format("DD/MM/YYYY")
        : null
      const formattedTime = ticket.deliveryTime || null

      const priorityLabels = {
        P1: "alta",
        P2: "média",
        P3: "baixa"
      }
      const priorityLabel = priorityLabels[ticket.priority] || "baixa"

      const lines = [
        `Olá ${firstName}! 👋`,
        "\n",
        "Você recebeu uma nova tarefa:",
        "\n",
        `📝 *${ticket.title || "Ticket"}*`,
      ]

      if (ticket.description) {
        lines.push(`📄 ${ticket.description}`)
      }

      if (formattedDate) {
        lines.push(
          `\n📅 Prazo: *${formattedDate}${formattedTime ? ` às ${formattedTime}` : ""}*`
        )
      }

      if (ticket.priority) {
        lines.push(`⚡ Prioridade: *${priorityLabel}*`)
      }

      lines.push("\nVamos juntos manter o fluxo em dia! 💪", "\n", "_A2 Aquática_")

      const message = lines.join("\n")

      if (delayMs > 0) {
        await new Promise(resolve => setTimeout(resolve, delayMs))
      }

      await sendWhatsAppText({
        number: ticket.collaboratorPhone,
        text: message
      })

      showInfo(`Notificação enviada para ${collaboratorName}.`)
    } catch (error) {
      console.error("Erro ao enviar WhatsApp do ticket:", error)
      showWarning("Ticket criado, mas não foi possível enviar o WhatsApp para o colaborador.")
    }
  }, [showInfo, showWarning])

  const createNewTicket = useCallback(async (ticketData, options = {}) => {
    try {
      setSaving(true)

      // Auto-priorizar e auto-atribuir baseado no tipo
      const priority = ticketData.priority || autoPrioritize(ticketData.ticketType)
      const assignedTo = ticketData.assignedTo || autoAssign(ticketData.ticketType)
      
      // Calcular SLA
      const sla = calculateSLA(priority)
      
      // Obter usuário atual
      const authUser = localStorage.getItem("authUser")
      const currentUser = authUser ? JSON.parse(authUser) : null
      
      const payload = buildTicketPayload({
        ...ticketData,
        priority,
        assignedTo,
        sla,
        createdBy: currentUser?.uid || null,
        createdByName: currentUser?.displayName || currentUser?.email || "Sistema",
        createdByPhoto: currentUser?.photoURL || null
      })
      
      const ticketId = await createTicketRequest(payload)
      
      // Buscar apenas o ticket criado e adicionar à lista
      const newTicket = await fetchTicketById(ticketId)
      const mappedTicket = mapTicket(newTicket)
      
      setTickets(prevTickets => [mappedTicket, ...prevTickets])
      
      showSuccess("Ticket criado com sucesso!")

      const delayMs = typeof options.notificationDelayMs === "number" ? options.notificationDelayMs : 0
      notifyCollaborator(mappedTicket, delayMs)
      return ticketId
    } catch (error) {
      console.error("Erro ao criar ticket:", error)
      showError(error?.message || "Erro ao criar ticket")
      throw error
    } finally {
      setSaving(false)
    }
  }, [showSuccess, showError, notifyCollaborator])

  const updateExistingTicket = useCallback(async (ticketId, ticketData) => {
    try {
      setSaving(true)
      
      const payload = buildTicketPayload(ticketData)
      
      // Atualização otimista
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId ? { ...ticket, ...payload } : ticket
        )
      )
      
      await updateTicketRequest(ticketId, payload)
      
      showSuccess("Ticket atualizado com sucesso!")
    } catch (error) {
      console.error("Erro ao atualizar ticket:", error)
      showError(error?.message || "Erro ao atualizar ticket")
      // Em caso de erro, recarrega
      await loadTickets()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadTickets, showSuccess, showError])

  const deleteTicket = useCallback(async (ticketId) => {
    try {
      setSaving(true)
      
      // Atualização otimista
      setTickets(prevTickets => prevTickets.filter(ticket => ticket.id !== ticketId))
      
      await deleteTicketRequest(ticketId)
      
      showSuccess("Ticket removido com sucesso!")
    } catch (error) {
      console.error("Erro ao remover ticket:", error)
      showError(error?.message || "Erro ao remover ticket")
      // Em caso de erro, recarrega
      await loadTickets()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadTickets, showSuccess, showError])

  // ==================== OPERAÇÕES ESPECÍFICAS ====================

  const assignTicketTo = useCallback(async (ticketId, assignedTo, assignedToId, assignedToName) => {
    try {
      setSaving(true)
      
      // Atualização otimista
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId 
            ? { ...ticket, assignedTo, assignedToId, assignedToName } 
            : ticket
        )
      )
      
      await assignTicket(ticketId, assignedTo, assignedToId, assignedToName)
      
      showSuccess(`Ticket atribuído a ${assignedToName}`)
    } catch (error) {
      console.error("Erro ao atribuir ticket:", error)
      showError(error?.message || "Erro ao atribuir ticket")
      await loadTickets()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadTickets, showSuccess, showError])

  const changeStage = useCallback(async (ticketId, newStage) => {
    try {
      // Atualização otimista - atualiza UI imediatamente
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId ? { ...ticket, stage: newStage } : ticket
        )
      )
      
      // Atualizar no Firebase em background
      await changeTicketStage(ticketId, newStage)
      
      // Não precisa recarregar tudo, já atualizamos localmente
      // await loadTickets()
    } catch (error) {
      console.error("Erro ao mudar estágio:", error)
      showError(error?.message || "Erro ao mudar estágio")
      // Em caso de erro, recarrega para sincronizar
      await loadTickets()
      throw error
    }
  }, [showError, loadTickets])

  const changePriority = useCallback(async (ticketId, newPriority) => {
    try {
      setSaving(true)
      
      // Recalcular SLA
      const newSLA = calculateSLA(newPriority)
      
      // Atualização otimista
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId 
            ? { ...ticket, priority: newPriority, sla: newSLA } 
            : ticket
        )
      )
      
      await changeTicketPriority(ticketId, newPriority, newSLA)
      
      showSuccess("Prioridade atualizada!")
    } catch (error) {
      console.error("Erro ao mudar prioridade:", error)
      showError(error?.message || "Erro ao mudar prioridade")
      await loadTickets()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadTickets, showSuccess, showError])

  const resolveTicketNow = useCallback(async (ticketId, resolution, evidence, userId, userName) => {
    try {
      setSaving(true)
      
      // Atualização otimista
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId 
            ? { ...ticket, status: 'resolved', resolution, resolvedAt: new Date(), resolvedBy: userName } 
            : ticket
        )
      )
      
      await resolveTicket(ticketId, resolution, evidence, userId, userName)
      
      showSuccess("✅ Ticket resolvido com sucesso!")
    } catch (error) {
      console.error("Erro ao resolver ticket:", error)
      showError(error?.message || "Erro ao resolver ticket")
      await loadTickets()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadTickets, showSuccess, showError])

  const reopenTicketNow = useCallback(async (ticketId, reason) => {
    try {
      setSaving(true)
      
      // Atualização otimista
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId 
            ? { ...ticket, status: 'open', reopenReason: reason, reopenedAt: new Date() } 
            : ticket
        )
      )
      
      await reopenTicket(ticketId, reason)
      
      showSuccess("Ticket reaberto!")
    } catch (error) {
      console.error("Erro ao reabrir ticket:", error)
      showError(error?.message || "Erro ao reabrir ticket")
      await loadTickets()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadTickets, showSuccess, showError])

  const addNote = useCallback(async (ticketId, note, userId, userName) => {
    try {
      await addTicketNote(ticketId, note, userId, userName)
      await loadTicketById(ticketId)
      
      showSuccess("Nota adicionada!")
    } catch (error) {
      console.error("Erro ao adicionar nota:", error)
      showError(error?.message || "Erro ao adicionar nota")
      throw error
    }
  }, [loadTicketById, showSuccess, showError])

  const addEvidence = useCallback(async (ticketId, evidenceUrl, description) => {
    try {
      await addTicketEvidence(ticketId, evidenceUrl, description)
      await loadTicketById(ticketId)
      
      showSuccess("Evidência adicionada!")
    } catch (error) {
      console.error("Erro ao adicionar evidência:", error)
      showError(error?.message || "Erro ao adicionar evidência")
      throw error
    }
  }, [loadTicketById, showSuccess, showError])

  const updateSLA = useCallback(async (ticketId, slaData) => {
    try {
      // Atualização otimista
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId 
            ? { ...ticket, sla: slaData } 
            : ticket
        )
      )
      
      await updateTicketSLA(ticketId, slaData)
    } catch (error) {
      console.error("Erro ao atualizar SLA:", error)
      await loadTickets()
    }
  }, [loadTickets])

  const sendBroadcastMessage = useCallback(async (ticketId, target, targetIds, message) => {
    try {
      setSaving(true)
      
      // Atualização otimista
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === ticketId 
            ? { ...ticket, broadcastSent: true, broadcastAt: new Date() } 
            : ticket
        )
      )
      
      await sendBroadcast(ticketId, target, targetIds, message)
      
      showSuccess(`📢 Comunicado enviado para ${targetIds.length} destinatário(s)!`)
    } catch (error) {
      console.error("Erro ao enviar comunicado:", error)
      showError(error?.message || "Erro ao enviar comunicado")
      await loadTickets()
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadTickets, showSuccess, showError])

  // ==================== RELATÓRIOS ====================

  const loadOverdueTickets = useCallback(async () => {
    try {
      const response = await fetchOverdueTickets()
      return response.map(mapTicket).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar tickets vencidos:", error)
      return []
    }
  }, [])

  const loadSLAAlertTickets = useCallback(async () => {
    try {
      const response = await fetchSLAAlertTickets()
      return response.map(mapTicket).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar tickets em alerta:", error)
      return []
    }
  }, [])

  const loadTicketsByStudent = useCallback(async (studentId) => {
    try {
      const response = await fetchTicketsByStudent(studentId)
      return response.map(mapTicket).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar tickets do aluno:", error)
      return []
    }
  }, [])

  const loadOpenTicketsByAssignee = useCallback(async (assignedTo) => {
    try {
      const response = await fetchOpenTicketsByAssignee(assignedTo)
      return response.map(mapTicket).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar tickets do responsável:", error)
      return []
    }
  }, [])

  const loadPendingBroadcasts = useCallback(async () => {
    try {
      const response = await fetchPendingBroadcasts()
      return response.map(mapTicket).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar comunicados pendentes:", error)
      return []
    }
  }, [])

  const loadStaleWaiting = useCallback(async () => {
    try {
      const response = await fetchStaleWaitingTickets()
      return response.map(mapTicket).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar tickets parados:", error)
      return []
    }
  }, [])

  const loadTicketsByPeriod = useCallback(async (startDate, endDate, filters = {}) => {
    try {
      const response = await fetchTicketsByPeriod(startDate, endDate, filters)
      return response.map(mapTicket).filter(Boolean)
    } catch (error) {
      console.error("Erro ao carregar tickets por período:", error)
      return []
    }
  }, [])

  const value = {
    // Estado
    tickets,
    columns,
    currentTicket,
    listLoading,
    currentLoading,
    saving,
    listError,
    currentError,
    
    // Carregar
    loadTickets,
    loadTicketById,
    
    // CRUD
    createNewTicket,
    updateExistingTicket,
    deleteTicket,
    
    // Operações
    assignTicketTo,
    changeStage,
    changePriority,
    resolveTicketNow,
    reopenTicketNow,
    addNote,
    addEvidence,
    updateSLA,
    sendBroadcastMessage,
    
    // Relatórios
    loadOverdueTickets,
    loadSLAAlertTickets,
    loadTicketsByStudent,
    loadOpenTicketsByAssignee,
    loadPendingBroadcasts,
    loadStaleWaiting,
    loadTicketsByPeriod,
    
    // Setters
    setCurrentTicket
  }

  return <TicketsContext.Provider value={value}>{children}</TicketsContext.Provider>
}

export const useTickets = () => {
  const context = useContext(TicketsContext)
  if (!context) {
    throw new Error("useTickets deve ser usado dentro de um TicketsProvider")
  }
  return context
}
