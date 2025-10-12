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
import { LEADS_COLLECTION, LEAD_TIMELINE_COLLECTION } from "./leads.types"

const getBackend = () => {
  const backend = getFirebaseBackend()
  return { firestore: backend.firestore }
}

// ==================== CRUD BÁSICO ====================

export const fetchLeads = async (filters = {}) => {
  const { firestore } = getBackend()
  const leadsRef = collection(firestore, LEADS_COLLECTION)
  
  let q = query(leadsRef, orderBy("createdAt", "desc"))
  
  // Filtros
  if (filters.stage) {
    q = query(q, where("stage", "==", filters.stage))
  }
  
  if (filters.consultantId) {
    q = query(q, where("consultantId", "==", filters.consultantId))
  }
  
  if (filters.source) {
    q = query(q, where("source", "==", filters.source))
  }
  
  if (filters.lost !== undefined) {
    q = query(q, where("lost", "==", filters.lost))
  }
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export const fetchLeadById = async (leadId) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  const snapshot = await getDoc(leadRef)
  
  if (!snapshot.exists()) {
    throw new Error("Lead não encontrado")
  }
  
  return { id: snapshot.id, ...snapshot.data() }
}

export const createLead = async (leadData) => {
  const { firestore } = getBackend()
  const leadsRef = collection(firestore, LEADS_COLLECTION)
  
  const docRef = await addDoc(leadsRef, {
    ...leadData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
  
  return docRef.id
}

export const updateLead = async (leadId, leadData) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    ...leadData,
    updatedAt: serverTimestamp()
  })
}

export const deleteLead = async (leadId) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await deleteDoc(leadRef)
}

// ==================== OPERAÇÕES ESPECÍFICAS ====================

/**
 * Agenda aula experimental
 */
export const scheduleExperimental = async (leadId, experimentalData) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    experimental: {
      scheduled: true,
      date: experimentalData.date,
      time: experimentalData.time,
      teacherId: experimentalData.teacherId,
      teacherName: experimentalData.teacherName,
      confirmedD1: false,
      attended: null,
      teacherFeedback: null,
      noShowCount: 0,
      lastNoShowDate: null
    },
    stage: "experimental_agendada",
    updatedAt: serverTimestamp()
  })
}

/**
 * Confirma presença D-1
 */
export const confirmD1 = async (leadId) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    "experimental.confirmedD1": true,
    stage: "confirmado_d1",
    updatedAt: serverTimestamp()
  })
}

/**
 * Marca comparecimento
 */
export const markAttendance = async (leadId, attended, teacherFeedback = null) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  const updateData = {
    "experimental.attended": attended,
    updatedAt: serverTimestamp()
  }
  
  if (attended) {
    updateData.stage = "compareceu"
    if (teacherFeedback) {
      updateData["experimental.teacherFeedback"] = teacherFeedback
    }
  } else {
    // No-show
    const lead = await fetchLeadById(leadId)
    const noShowCount = (lead.experimental?.noShowCount || 0) + 1
    
    updateData["experimental.noShowCount"] = noShowCount
    updateData["experimental.lastNoShowDate"] = serverTimestamp()
    updateData.stage = "reagendar"
    
    // Se já teve 3 no-shows, marcar como perdido
    if (noShowCount >= 3) {
      updateData.lost = true
      updateData.lostReason = "nao_respondeu"
      updateData.stage = "perdido"
    }
  }
  
  await updateDoc(leadRef, updateData)
}

/**
 * Envia proposta
 */
export const sendProposal = async (leadId, proposalData) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    proposal: {
      sent: true,
      plan: proposalData.plan,
      price: proposalData.price,
      discount: proposalData.discount || null,
      sentAt: serverTimestamp(),
      viewedAt: null
    },
    stage: "proposta_enviada",
    updatedAt: serverTimestamp()
  })
}

/**
 * Marca lead como matriculado
 */
export const markAsEnrolled = async (leadId, enrollmentData) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    stage: "matriculado",
    enrolledAt: serverTimestamp(),
    enrollmentData: enrollmentData || null,
    updatedAt: serverTimestamp()
  })
}

/**
 * Marca lead como perdido
 */
export const markAsLost = async (leadId, lostReason, lostDetails = null) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  // Agendar reativação para 90 dias
  const reactivationDate = new Date()
  reactivationDate.setDate(reactivationDate.getDate() + 90)
  
  await updateDoc(leadRef, {
    lost: true,
    lostReason,
    lostDetails,
    reactivationDate,
    stage: "perdido",
    updatedAt: serverTimestamp()
  })
}

/**
 * Muda estágio do lead
 */
export const changeStage = async (leadId, newStage) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    stage: newStage,
    updatedAt: serverTimestamp()
  })
}

/**
 * Atribui consultor
 */
export const assignConsultant = async (leadId, consultantId, consultantName) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    consultantId,
    consultantName,
    assignedTo: "consultor",
    assignedToName: consultantName,
    updatedAt: serverTimestamp()
  })
}

/**
 * Adiciona nota ao lead
 */
export const addLeadNote = async (leadId, note, userId, userName) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  const lead = await fetchLeadById(leadId)
  
  const notes = lead.notes || []
  notes.push({
    id: Date.now().toString(),
    text: note,
    userId,
    userName,
    createdAt: new Date()
  })
  
  await updateDoc(leadRef, {
    notes,
    updatedAt: serverTimestamp()
  })
}

/**
 * Atualiza último contato
 */
export const updateLastContact = async (leadId, contactType) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    lastContactAt: serverTimestamp(),
    lastContactType: contactType,
    updatedAt: serverTimestamp()
  })
}

/**
 * Atualiza próximo follow-up
 */
export const updateNextFollowUp = async (leadId, nextFollowUpDate) => {
  const { firestore } = getBackend()
  const leadRef = doc(firestore, LEADS_COLLECTION, leadId)
  
  await updateDoc(leadRef, {
    nextFollowUpAt: nextFollowUpDate,
    updatedAt: serverTimestamp()
  })
}

// ==================== TIMELINE ====================

export const addTimelineEntry = async (leadId, timelineEntry) => {
  const { firestore } = getBackend()
  const timelineRef = collection(firestore, LEAD_TIMELINE_COLLECTION)
  
  await addDoc(timelineRef, {
    leadId,
    ...timelineEntry,
    createdAt: serverTimestamp()
  })
}

export const fetchLeadTimeline = async (leadId) => {
  const { firestore } = getBackend()
  const timelineRef = collection(firestore, LEAD_TIMELINE_COLLECTION)
  
  const q = query(
    timelineRef,
    where("leadId", "==", leadId),
    orderBy("createdAt", "desc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

// ==================== RELATÓRIOS ====================

/**
 * Busca leads por período
 */
export const fetchLeadsByPeriod = async (startDate, endDate, filters = {}) => {
  const { firestore } = getBackend()
  const leadsRef = collection(firestore, LEADS_COLLECTION)
  
  let q = query(
    leadsRef,
    where("createdAt", ">=", startDate),
    where("createdAt", "<=", endDate),
    orderBy("createdAt", "desc")
  )
  
  if (filters.consultantId) {
    q = query(q, where("consultantId", "==", filters.consultantId))
  }
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca leads para follow-up
 */
export const fetchLeadsForFollowUp = async () => {
  const { firestore } = getBackend()
  const leadsRef = collection(firestore, LEADS_COLLECTION)
  
  const now = new Date()
  
  const q = query(
    leadsRef,
    where("nextFollowUpAt", "<=", now),
    where("lost", "==", false),
    where("stage", "!=", "matriculado"),
    orderBy("nextFollowUpAt", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca experimentais de hoje
 */
export const fetchTodayExperimentals = async () => {
  const { firestore } = getBackend()
  const leadsRef = collection(firestore, LEADS_COLLECTION)
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  
  const q = query(
    leadsRef,
    where("experimental.scheduled", "==", true),
    where("experimental.date", ">=", today),
    where("experimental.date", "<", tomorrow),
    orderBy("experimental.date", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

/**
 * Busca leads para reativação
 */
export const fetchLeadsForReactivation = async () => {
  const { firestore } = getBackend()
  const leadsRef = collection(firestore, LEADS_COLLECTION)
  
  const today = new Date()
  
  const q = query(
    leadsRef,
    where("lost", "==", true),
    where("reactivationDate", "<=", today),
    orderBy("reactivationDate", "asc")
  )
  
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}
