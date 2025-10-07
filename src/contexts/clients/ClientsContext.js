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
        matriculas: Array.isArray(matriculas) ? matriculas : (Array.isArray(enrollments) ? enrollments : []),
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

    const { photoFile, matriculas, ...dataPayload } = payload
    await updateClient({
      id,
      data: {
        ...dataPayload,
        photoUrl,
        ...(matriculas ? { matriculas } : {}),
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

  const getEnrollments = (client) => {
    if (!client) return []
    const list = client.enrollments || client.meta?.matriculas || []
    return Array.isArray(list) ? list : []
  }

  const handleEnrollInSchedule = async ({ clientId, enrollment }) => {
    if (!clientId || !enrollment) throw new Error("Dados incompletos para matrícula.")
    const client = getClientById(clientId)
    if (!client) throw new Error("Cliente não encontrado para matrícula.")

    const currentEnrollments = getEnrollments(client)
    const scheduleId = enrollment.scheduleId || enrollment.id
    if (!scheduleId) throw new Error("É necessário informar o scheduleId da turma.")

    const alreadyEnrolled = currentEnrollments.some((item) => String(item.scheduleId) === String(scheduleId))
    if (alreadyEnrolled) {
      toast.info("Cliente já está matriculado nesta turma.")
      return clientId
    }

    const normalized = {
      ...enrollment,
      scheduleId,
      id: enrollment.id || scheduleId,
      status: enrollment.status || "ativo",
      enrolledAt: enrollment.enrolledAt || new Date().toISOString(),
    }

    await updateClient({ id: clientId, data: { matriculas: [...currentEnrollments, normalized] } })
    toast.success("Matrícula realizada com sucesso!")
    return clientId
  }

  const handleRemoveEnrollment = async ({ clientId, scheduleId }) => {
    if (!clientId || !scheduleId) throw new Error("Dados incompletos para remover matrícula.")
    const client = getClientById(clientId)
    if (!client) throw new Error("Cliente não encontrado para remover matrícula.")

    const currentEnrollments = getEnrollments(client)
    const next = currentEnrollments.filter(
      (item) => String(item.scheduleId) !== String(scheduleId)
    )

    await updateClient({ id: clientId, data: { matriculas: next } })
    toast.success("Matrícula removida com sucesso!")
    return clientId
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
