import { CLASS_SESSION_DEFAULT } from "./classSessions.types"
import { ACTIVITY_STATUS, ACTIVITY_STATUS_LABELS } from "../../constants/activityStatus"

const sanitizeString = value => (value ?? "").toString().trim()
const toNumber = value => {
  const numberValue = Number(value)
  return Number.isNaN(numberValue) ? 0 : numberValue
}
const toBoolean = value => value !== false

// Mapear sessão do banco para o formato da aplicação
export const mapSession = record => {
  if (!record) return { ...CLASS_SESSION_DEFAULT }

  return {
    ...CLASS_SESSION_DEFAULT,
    id: record.id || null,
    idConfiguration: record.idConfiguration || null,
    idActivity: record.idActivity || null,
    idArea: record.idArea || null,
    idInstructor: record.idInstructor || null,
    activityDate: sanitizeString(record.activityDate),
    startTime: sanitizeString(record.startTime),
    endTime: sanitizeString(record.endTime),
    capacity: toNumber(record.capacity),
    ocupation: toNumber(record.ocupation),
    status: toNumber(record.status),
    allowChoosingSpot: toBoolean(record.allowChoosingSpot),
    confirmed: toBoolean(record.confirmed),
    cancelled: toBoolean(record.cancelled),
    cancelReason: sanitizeString(record.cancelReason),
    notes: sanitizeString(record.notes),
    active: toBoolean(record.active),
  }
}

// Construir payload para salvar no banco
export const buildSessionPayload = values => {
  const { id, ...rest } = values || {}

  return {
    idConfiguration: values?.idConfiguration || null,
    idActivity: values?.idActivity || null,
    idArea: values?.idArea || null,
    idInstructor: values?.idInstructor || null,
    activityDate: sanitizeString(values?.activityDate),
    startTime: sanitizeString(values?.startTime),
    endTime: sanitizeString(values?.endTime),
    capacity: toNumber(values?.capacity),
    ocupation: toNumber(values?.ocupation),
    status: toNumber(values?.status),
    allowChoosingSpot: toBoolean(values?.allowChoosingSpot),
    confirmed: toBoolean(values?.confirmed),
    cancelled: toBoolean(values?.cancelled),
    cancelReason: sanitizeString(values?.cancelReason),
    notes: sanitizeString(values?.notes),
    active: toBoolean(values?.active),
  }
}

// Calcular status da sessão baseado na ocupação
export const calculateSessionStatus = (ocupation, capacity, cancelled = false, confirmed = true) => {
  if (cancelled) return ACTIVITY_STATUS.CANCELLED
  if (!confirmed) return ACTIVITY_STATUS.FREE

  const occupancyPercentage = capacity > 0 ? (ocupation / capacity) * 100 : 0

  if (ocupation === 0) return ACTIVITY_STATUS.FREE
  if (occupancyPercentage >= 100) return ACTIVITY_STATUS.FULL
  if (occupancyPercentage >= 80) return ACTIVITY_STATUS.AVAILABLE // Quase lotada
  if (ocupation > 0) return ACTIVITY_STATUS.AVAILABLE

  return ACTIVITY_STATUS.FREE
}

// Obter label do status
export const getSessionStatusLabel = status => {
  return ACTIVITY_STATUS_LABELS[status] || "Desconhecido"
}

// Verificar se sessão está disponível para matrícula
export const isSessionAvailable = session => {
  if (!session) return false
  if (session.cancelled) return false
  if (!session.active) return false
  if (session.ocupation >= session.capacity) return false

  const availableStatuses = [
    ACTIVITY_STATUS.FREE,
    ACTIVITY_STATUS.AVAILABLE,
  ]

  return availableStatuses.includes(session.status)
}

// Gerar sessões recorrentes a partir de uma configuração
export const generateRecurringSessions = (configuration, startDate, endDate) => {
  const sessions = []
  const start = new Date(startDate)
  const end = new Date(endDate)
  const weekday = configuration.weekday // 0-6 (Domingo-Sábado)

  // Encontrar a primeira ocorrência do dia da semana
  let currentDate = new Date(start)
  while (currentDate.getDay() !== weekday) {
    currentDate.setDate(currentDate.getDate() + 1)
  }

  // Gerar sessões semanais até a data final
  while (currentDate <= end) {
    const sessionDate = currentDate.toISOString().split("T")[0]

    sessions.push({
      idConfiguration: configuration.id,
      idActivity: configuration.idService,
      idArea: configuration.idArea,
      idInstructor: configuration.idInstructor,
      activityDate: sessionDate,
      startTime: configuration.startTime,
      endTime: configuration.endTime,
      capacity: configuration.maxCapacity,
      ocupation: 0,
      status: ACTIVITY_STATUS.AVAILABLE,
      allowChoosingSpot: false,
      confirmed: false,
      cancelled: false,
      cancelReason: "",
      notes: "",
      active: true,
    })

    // Avançar para a próxima semana
    currentDate.setDate(currentDate.getDate() + 7)
  }

  return sessions
}
