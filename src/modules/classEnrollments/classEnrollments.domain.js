import { CLASS_ENROLLMENT_DEFAULT } from "./classEnrollments.types"
import {
  ENROLLMENT_STATUS,
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_ORIGIN,
  ENROLLMENT_ORIGIN_LABELS,
} from "../../constants/activityStatus"

const sanitizeString = value => (value ?? "").toString().trim()
const toNumber = value => {
  const numberValue = Number(value)
  return Number.isNaN(numberValue) ? null : numberValue
}
const toBoolean = value => value === true

// Mapear matrícula do banco para o formato da aplicação
export const mapEnrollment = record => {
  if (!record) return { ...CLASS_ENROLLMENT_DEFAULT }

  return {
    ...CLASS_ENROLLMENT_DEFAULT,
    id: record.id || null,
    idSession: record.idSession || null,
    idConfiguration: record.idConfiguration || null,
    idMember: record.idMember || null,
    idProspect: record.idProspect || null,
    idEmployee: record.idEmployee || null,
    slotNumber: toNumber(record.slotNumber),
    enrollmentDate: sanitizeString(record.enrollmentDate),
    status: record.status || ENROLLMENT_STATUS.ACTIVE,
    origin: toNumber(record.origin) ?? ENROLLMENT_ORIGIN.RECEPTION_SINGLE,
    justifiedAbsence: toBoolean(record.justifiedAbsence),
    exclusive: toBoolean(record.exclusive),
    replacement: toBoolean(record.replacement),
    suspended: toBoolean(record.suspended),
    removed: toBoolean(record.removed),
    notes: sanitizeString(record.notes),
    active: toBoolean(record.active),
  }
}

// Construir payload para salvar no banco
export const buildEnrollmentPayload = values => {
  const { id, ...rest } = values || {}

  return {
    idSession: values?.idSession || null,
    idConfiguration: values?.idConfiguration || null,
    idMember: values?.idMember || null,
    idProspect: values?.idProspect || null,
    idEmployee: values?.idEmployee || null,
    slotNumber: toNumber(values?.slotNumber),
    enrollmentDate: sanitizeString(values?.enrollmentDate),
    status: values?.status || ENROLLMENT_STATUS.ACTIVE,
    origin: toNumber(values?.origin) ?? ENROLLMENT_ORIGIN.RECEPTION_SINGLE,
    justifiedAbsence: toBoolean(values?.justifiedAbsence),
    exclusive: toBoolean(values?.exclusive),
    replacement: toBoolean(values?.replacement),
    suspended: toBoolean(values?.suspended),
    removed: toBoolean(values?.removed),
    notes: sanitizeString(values?.notes),
    active: values?.active !== undefined ? toBoolean(values?.active) : true, // ✅ Default true
  }
}

// Obter label do status da matrícula
export const getEnrollmentStatusLabel = status => {
  return ENROLLMENT_STATUS_LABELS[status] || "Desconhecido"
}

// Obter label da origem da matrícula
export const getEnrollmentOriginLabel = origin => {
  return ENROLLMENT_ORIGIN_LABELS[origin] || "Desconhecido"
}

// Validar matrícula antes de salvar
export const validateEnrollment = enrollment => {
  const errors = []

  // ✅ Permitir matrícula na turma (idConfiguration) sem sessão específica
  // Isso permite que o aluno apareça em todas as recorrências
  if (!enrollment.idSession && !enrollment.idConfiguration) {
    errors.push("Sessão ou Turma é obrigatória")
  }

  if (!enrollment.idMember && !enrollment.idProspect && !enrollment.idEmployee) {
    errors.push("É necessário informar um aluno, prospect ou colaborador")
  }

  if (!enrollment.enrollmentDate) {
    errors.push("Data da matrícula é obrigatória")
  }

  return errors
}

// Verificar se aluno já está matriculado na sessão
export const isAlreadyEnrolled = (enrollments, idSession, idMember) => {
  return enrollments.some(
    enrollment =>
      enrollment.idSession === idSession &&
      enrollment.idMember === idMember &&
      enrollment.active &&
      !enrollment.removed &&
      enrollment.status !== ENROLLMENT_STATUS.CANCELLED
  )
}

// Contar matrículas ativas de uma sessão
export const countActiveEnrollments = enrollments => {
  return enrollments.filter(
    enrollment =>
      enrollment.active &&
      !enrollment.removed &&
      enrollment.status !== ENROLLMENT_STATUS.CANCELLED
  ).length
}

// Verificar se pode matricular (capacidade disponível)
export const canEnroll = (session, enrollments) => {
  if (!session) {
    return { canEnroll: false, reason: "Sessão não encontrada" }
  }

  if (session.cancelled) {
    return { canEnroll: false, reason: "Sessão cancelada" }
  }

  if (!session.active) {
    return { canEnroll: false, reason: "Sessão inativa" }
  }

  const activeEnrollments = countActiveEnrollments(enrollments)
  
  if (activeEnrollments >= session.capacity) {
    return { 
      canEnroll: false, 
      reason: "Turma lotada",
      waitingList: true // Indica que pode entrar na fila de espera
    }
  }
  
  return { canEnroll: true }
}
