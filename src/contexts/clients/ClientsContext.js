import { createContext, useContext, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import {
  createClient,
  updateClient,
  deleteClient,
} from "../../modules/clients"
import { useClientsData } from "../../modules/clients/clients.hooks"
import { uploadImageAndGetUrl } from "../../helpers/storage"
import {
  createEnrollment,
  softDeleteEnrollment,
} from "../../modules/enrollments"

const ClientsContext = createContext(null)

export const ClientsProvider = ({ children, config }) => {
  const { user } = useAuth()
  const academyId = config?.academyId ?? user?.academyId ?? null

  const data = useClientsData({ academyId })
  const [selectedClient, setSelectedClient] = useState(null)

  const handlePhotoUpload = async ({ id, file }) => {
    if (!file) return null
    try {
      const upload = await uploadImageAndGetUrl({
        entity: `clients/${academyId || "default"}`,
        id,
        file,
      })
      return upload.url
    } catch (error) {
      console.error("upload client photo", error)
      toast.error("Não foi possível enviar a foto. Verifique o Firebase Storage.")
      return null
    }
  }

  const handleCreate = async (payload) => {
    let photoUrl = payload.photoUrl || ""
    if (payload.photoFile) {
      photoUrl = await handlePhotoUpload({ id: undefined, file: payload.photoFile }) || photoUrl
    }

    const { photoFile, matriculas, enrollments, ...dataPayload } = payload
    const id = await createClient({
      academyId,
      data: {
        ...dataPayload,
        photoUrl,
        enrollments: Array.isArray(enrollments)
          ? enrollments
          : (Array.isArray(matriculas) ? matriculas : []),
      },
    })
    toast.success("Cliente criado com sucesso!")
    return id
  }

  const handleUpdate = async (id, payload) => {
    let photoUrl = payload.photoUrl || ""
    if (payload.photoFile) {
      photoUrl = await handlePhotoUpload({ id, file: payload.photoFile }) || photoUrl
    }

    const { photoFile, matriculas, enrollments, ...dataPayload } = payload
    await updateClient({
      id,
      data: {
        ...dataPayload,
        photoUrl,
        ...(Array.isArray(enrollments)
          ? { enrollments }
          : (Array.isArray(matriculas) ? { enrollments: matriculas } : {})),
      },
    })
    toast.success("Cliente atualizado com sucesso!")
    return id
  }

  const handleDelete = async (id) => {
    await deleteClient(id)
    toast.success("Cliente removido com sucesso!")
    return id
  }

  const getClientById = (clientId) =>
    (data.clients || []).find((item) => String(item.id) === String(clientId)) || null

  const handleEnrollInSchedule = async ({ clientId, schedule, existingEnrollments = [] }) => {
    if (!clientId || !schedule) throw new Error("Dados incompletos para matrícula.")
    const client = getClientById(clientId)
    if (!client) throw new Error("Cliente não encontrado para matrícula.")

    const scheduleId = schedule.scheduleId || schedule.id
    if (!scheduleId) throw new Error("É necessário informar o scheduleId da turma.")

    const alreadyEnrolled = Array.isArray(existingEnrollments)
      && existingEnrollments.some((item) => String(item.scheduleId) === String(scheduleId))
    if (alreadyEnrolled) {
      toast.info("Cliente já está matriculado nesta turma.")
      return null
    }

    const clientSnapshot = {
      id: client.id,
      firstName: client.firstName || "",
      lastName: client.lastName || "",
      fullName: client.fullName || `${client.firstName || ""} ${client.lastName || ""}`.trim() || client.email,
      photoUrl: client.photoUrl || "",
      email: client.email || "",
    }

    const scheduleSnapshot = {
      id: scheduleId,
      activityId: schedule.activityId || null,
      activityName: schedule.activityName || schedule.title || "",
      startTime: schedule.startTime || "",
      endTime: schedule.endTime || "",
      time: schedule.time || "",
      dayOfWeek: schedule.dayOfWeek ?? null,
      areaId: schedule.areaId || null,
      areaName: schedule.areaName || schedule.location || "",
      teacherId: schedule.staffId || schedule.teacherId || null,
      teacher: schedule.teacher || "",
    }

    await createEnrollment({
      data: {
        academyId,
        clientId,
        scheduleId,
        status: schedule.status || "active",
        enrolledAt: schedule.enrolledAt || new Date().toISOString(),
        clientSnapshot,
        scheduleSnapshot,
      },
    })

    toast.success("Matrícula realizada com sucesso!")
    return scheduleId
  }

  const handleRemoveEnrollment = async ({ enrollmentId }) => {
    if (!enrollmentId) throw new Error("Dados incompletos para remover matrícula.")
    await softDeleteEnrollment(enrollmentId)
    toast.success("Matrícula removida com sucesso!")
    return enrollmentId
  }

  const value = useMemo(() => ({
    academyId,
    ...data,
    selectedClient,
    setSelectedClient,
    createClient: handleCreate,
    updateClient: handleUpdate,
    deleteClient: handleDelete,
    enrollClient: handleEnrollInSchedule,
    removeEnrollment: handleRemoveEnrollment,
  }), [academyId, data, selectedClient])

  return (
    <ClientsContext.Provider value={value}>
      {children}
    </ClientsContext.Provider>
  )
}

export const useClients = () => {
  const context = useContext(ClientsContext)
  if (!context) {
    throw new Error("useClients deve ser usado dentro de um ClientsProvider")
  }
  return context
}

export default ClientsContext
