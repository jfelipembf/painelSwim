import { createContext, useCallback, useContext, useMemo } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import { useClients } from "../clients/ClientsContext"
import { getAcademyId } from "../utils/getAcademyId"
import {
  createEnrollment,
  updateEnrollment,
  withdrawEnrollment as cancelEnrollment,
  EnrollmentStatus,
} from "../../modules/enrollments"

const EnrollmentsContext = createContext(null)

const toStringSafe = (value) => (value === null || value === undefined ? "" : String(value))

const buildClientSnapshot = (client) => {
  if (!client) return null
  return {
    id: client.id || null,
    firstName: client.firstName || "",
    lastName: client.lastName || "",
    fullName: client.fullName || `${client.firstName || ""} ${client.lastName || ""}`.trim() || client.email || "",
    photoUrl: client.photoUrl || "",
    email: client.email || "",
    phone: client.phone || client.meta?.telefone || "",
  }
}

const buildScheduleSnapshot = (schedule) => {
  if (!schedule) return null
  const scheduleId = schedule.scheduleId || schedule.id
  return {
    id: scheduleId || null,
    activityId: schedule.activityId || null,
    activityName: schedule.activityName || schedule.title || "",
    areaId: schedule.areaId || null,
    areaName: schedule.areaName || schedule.location || "",
    teacherId: schedule.staffId || schedule.teacherId || null,
    teacherName: schedule.teacher || "",
    dayOfWeek: schedule.dayOfWeek ?? null,
    startTime: schedule.startTime || schedule.time || "",
    endTime: schedule.endTime || "",
    startDate: schedule.startDate || null,
    endDate: schedule.endDate || null,
    plan: schedule.plan || schedule.plano || "",
    price: schedule.price ?? schedule.valor ?? null,
    color: schedule.color || schedule.activityColor || null,
    capacity: schedule.capacity || null,
  }
}

export const EnrollmentsProvider = ({ children, config }) => {
  const { user } = useAuth()
  const { clients } = useClients()
  const academyId = getAcademyId({ config, user })

  const findClientById = useCallback((clientId) => {
    if (!clientId) return null
    return (clients || []).find((item) => toStringSafe(item.id) === toStringSafe(clientId)) || null
  }, [clients])

  const handleEnrollClient = useCallback(async ({
    clientId,
    schedule,
    client: clientInput = null,
    status = EnrollmentStatus.ACTIVE,
    enrolledAt = null,
    lastEvaluations = {},
    existingEnrollments = [],
  }) => {
    if (!clientId) throw new Error("É necessário informar o clientId para matricular.")
    if (!schedule) throw new Error("É necessário informar a turma (schedule) para matricular.")

    const scheduleId = schedule.scheduleId || schedule.id
    if (!scheduleId) throw new Error("Schedule informado não possui scheduleId/id.")

    const alreadyEnrolled = Array.isArray(existingEnrollments)
      && existingEnrollments.some((item) => toStringSafe(item.scheduleId || item.id) === toStringSafe(scheduleId))

    if (alreadyEnrolled) {
      toast.info("Cliente já está matriculado nesta turma.")
      return null
    }

    const client = clientInput || findClientById(clientId)
    if (!client) throw new Error("Cliente não encontrado para matrícula.")

    const clientSnapshot = buildClientSnapshot(client)
    const scheduleSnapshot = buildScheduleSnapshot({ ...schedule, scheduleId })
    const resolvedAcademyId = getAcademyId({
      config: academyId,
      fallback: schedule,
    }) || academyId

    const payload = {
      academyId: resolvedAcademyId,
      clientId,
      scheduleId,
      status,
      enrolledAt: enrolledAt || schedule.enrolledAt || new Date().toISOString(),
      clientSnapshot,
      scheduleSnapshot,
      lastEvaluations: lastEvaluations || {},
    }

    const id = await createEnrollment({ data: payload })
    toast.success("Matrícula realizada com sucesso!")
    return id
  }, [academyId, findClientById])

  const handleUpdateEnrollment = useCallback(async ({ id, data }) => {
    if (!id) throw new Error("É necessário informar o ID da matrícula para atualizar.")
    await updateEnrollment({ id, data })
    return id
  }, [])

  const handleWithdrawEnrollment = useCallback(async ({ enrollmentId, softDelete = false }) => {
    if (!enrollmentId) throw new Error("É necessário informar o ID da matrícula para remover.")

    if (softDelete) {
      await updateEnrollment({
        id: enrollmentId,
        data: {
          status: EnrollmentStatus.CANCELED,
          canceledAt: new Date().toISOString(),
          deletedAt: new Date().toISOString(),
        },
      })
    } else {
      await cancelEnrollment(enrollmentId)
    }

    toast.success("Matrícula removida com sucesso!")
    return enrollmentId
  }, [])

  const value = useMemo(() => ({
    academyId,
    enrollClient: handleEnrollClient,
    updateEnrollment: handleUpdateEnrollment,
    withdrawEnrollment: handleWithdrawEnrollment,
    buildClientSnapshot,
    buildScheduleSnapshot,
  }), [academyId, handleEnrollClient, handleUpdateEnrollment, handleWithdrawEnrollment])

  return (
    <EnrollmentsContext.Provider value={value}>
      {children}
    </EnrollmentsContext.Provider>
  )
}

export const useEnrollments = () => {
  const context = useContext(EnrollmentsContext)
  if (!context) {
    throw new Error("useEnrollments deve ser usado dentro de um EnrollmentsProvider")
  }
  return context
}

export default EnrollmentsContext
