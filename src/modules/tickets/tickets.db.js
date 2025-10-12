import { getFirebaseBackend } from "../../helpers/firebase_helper"
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch
} from "firebase/firestore"
import { TICKETS_COLLECTION, TICKET_TIMELINE_COLLECTION } from "./tickets.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  return { firestore: backend.firestore }
}

// ==================== CRUD BÁSICO ====================

export const fetchTickets = async (filters = {}) => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  let q = query(ticketsRef, orderBy("createdAt", "desc"))
  
  // Filtros
  if (filters.stage) {
    q = query(q, where("stage", "==", filters.stage))
  }
  
  if (filters.priority) {
    q = query(q, where("priority", "==", filters.priority))
  }
  
  if (filters.assignedTo) {
    q = query(q, where("assignedTo", "==", filters.assignedTo))
  }
  
  if (filters.ticketType) {
    q = query(q, where("ticketType", "==", filters.ticketType))
  }
  
  if (filters.resolved !== undefined) {
    q = query(q, where("resolved", "==", filters.resolved))
  }
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export const fetchTicketById = async (ticketId) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  const snapshot = await getDoc(ticketRef)
  
  if (!snapshot.exists()) {
    throw new Error("Ticket não encontrado")
  }
  
  return { id: snapshot.id, ...snapshot.data() }
}

export const createTicket = async (ticketData) => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const docRef = await addDoc(ticketsRef, {
    ...ticketData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
  
  return docRef.id
}

export const updateTicket = async (ticketId, ticketData) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    ...ticketData,
    updatedAt: serverTimestamp()
  })
}

export const deleteTicket = async (ticketId) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await deleteDoc(ticketRef)
}

// ==================== OPERAÇÕES ESPECÍFICAS ====================

/**
 * Atribui responsável ao ticket
 */
export const assignTicket = async (ticketId, assignedTo, assignedToId, assignedToName) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    assignedTo,
    assignedToId,
    assignedToName,
    updatedAt: serverTimestamp()
  })
}

/**
 * Muda estágio do ticket
 */
export const changeTicketStage = async (ticketId, newStage) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    stage: newStage,
    updatedAt: serverTimestamp()
  })
}

/**
 * Muda prioridade do ticket
 */
export const changeTicketPriority = async (ticketId, newPriority, newSLA) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    priority: newPriority,
    sla: newSLA,
    updatedAt: serverTimestamp()
  })
}

/**
 * Agenda ticket para data futura
 */
export const scheduleTicket = async (ticketId, scheduledFor, scheduledTime) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    scheduledFor,
    scheduledTime,
    stage: "agendado",
    status: "scheduled",
    updatedAt: serverTimestamp()
  })
}

/**
 * Resolve ticket
 */
export const resolveTicket = async (ticketId, resolution, evidence, userId, userName) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    resolved: true,
    resolvedAt: serverTimestamp(),
    resolvedBy: userId,
    resolvedByName: userName,
    resolution,
    evidence,
    stage: "concluido",
    status: "resolved",
    updatedAt: serverTimestamp()
  })
}

/**
 * Reabre ticket
 */
export const reopenTicket = async (ticketId, reason) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    resolved: false,
    resolvedAt: null,
    resolvedBy: null,
    resolvedByName: null,
    stage: "inbox",
    status: "open",
    reopenReason: reason,
    updatedAt: serverTimestamp()
  })
}

/**
 * Adiciona nota ao ticket
 */
export const addTicketNote = async (ticketId, note, userId, userName) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  const ticket = await fetchTicketById(ticketId)
  
  const notes = ticket.notes || []
  notes.push({
    id: Date.now().toString(),
    text: note,
    userId,
    userName,
    createdAt: new Date()
  })
  
  await updateDoc(ticketRef, {
    notes,
    updatedAt: serverTimestamp()
  })
}

/**
 * Adiciona evidência ao ticket
 */
export const addTicketEvidence = async (ticketId, evidenceUrl, description) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    evidence: evidenceUrl,
    evidenceDescription: description,
    updatedAt: serverTimestamp()
  })
}

/**
 * Atualiza SLA do ticket
 */
export const updateTicketSLA = async (ticketId, slaData) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    sla: slaData,
    updatedAt: serverTimestamp()
  })
}

/**
 * Envia comunicado
 */
export const sendBroadcast = async (ticketId, target, targetIds, message) => {
  const { firestore } = getBackend()
  const ticketRef = doc(firestore, TICKETS_COLLECTION, ticketId)
  
  await updateDoc(ticketRef, {
    "broadcast.isBroadcast": true,
    "broadcast.target": target,
    "broadcast.targetIds": targetIds,
    "broadcast.message": message,
    "broadcast.sentAt": serverTimestamp(),
    "broadcast.sentCount": targetIds.length,
    stage: "comunicados",
    updatedAt: serverTimestamp()
  })
}

// ==================== TIMELINE ====================

export const addTicketTimelineEntry = async (ticketId, timelineEntry) => {
  const { firestore } = getBackend()
  const timelineRef = collection(firestore, TICKET_TIMELINE_COLLECTION)
  
  await addDoc(timelineRef, {
    ticketId,
    ...timelineEntry,
    createdAt: serverTimestamp()
  })
}

export const fetchTicketTimeline = async (ticketId) => {
  const { firestore } = getBackend()
  const timelineRef = collection(firestore, TICKET_TIMELINE_COLLECTION)
  
  const q = query(
    timelineRef,
    where("ticketId", "==", ticketId),
    orderBy("createdAt", "desc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

// ==================== RELATÓRIOS ====================

/**
 * Busca tickets por período
 */
export const fetchTicketsByPeriod = async (startDate, endDate, filters = {}) => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  let q = query(
    ticketsRef,
    where("createdAt", ">=", startDate),
    where("createdAt", "<=", endDate),
    orderBy("createdAt", "desc")
  )
  
  if (filters.assignedTo) {
    q = query(q, where("assignedTo", "==", filters.assignedTo))
  }
  
  if (filters.priority) {
    q = query(q, where("priority", "==", filters.priority))
  }
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca tickets com SLA vencido
 */
export const fetchOverdueTickets = async () => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const q = query(
    ticketsRef,
    where("resolved", "==", false),
    where("sla.isOverdue", "==", true),
    orderBy("sla.deadline", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca tickets em alerta de SLA
 */
export const fetchSLAAlertTickets = async () => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const now = new Date()
  
  const q = query(
    ticketsRef,
    where("resolved", "==", false),
    where("sla.alertAt", "<=", now),
    where("sla.isOverdue", "==", false),
    orderBy("sla.alertAt", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca tickets agendados para hoje
 */
export const fetchTodayScheduledTickets = async () => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  
  const q = query(
    ticketsRef,
    where("stage", "==", "agendado"),
    where("scheduledFor", ">=", today),
    where("scheduledFor", "<", tomorrow),
    orderBy("scheduledFor", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca tickets por aluno
 */
export const fetchTicketsByStudent = async (studentId) => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const q = query(
    ticketsRef,
    where("studentId", "==", studentId),
    orderBy("createdAt", "desc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca tickets não resolvidos por responsável
 */
export const fetchOpenTicketsByAssignee = async (assignedTo) => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const q = query(
    ticketsRef,
    where("assignedTo", "==", assignedTo),
    where("resolved", "==", false),
    orderBy("priority", "asc"),
    orderBy("createdAt", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca comunicados pendentes
 */
export const fetchPendingBroadcasts = async () => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const q = query(
    ticketsRef,
    where("broadcast.isBroadcast", "==", true),
    where("broadcast.sentAt", "==", null),
    orderBy("createdAt", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca tickets aguardando há mais de 24h
 */
export const fetchStaleWaitingTickets = async () => {
  const { firestore } = getBackend()
  const ticketsRef = collection(firestore, TICKETS_COLLECTION)
  
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  
  const q = query(
    ticketsRef,
    where("status", "==", "waiting"),
    where("updatedAt", "<=", yesterday),
    orderBy("updatedAt", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}
