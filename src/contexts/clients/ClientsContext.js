import { createContext, useContext, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import { getAcademyId } from "../utils/getAcademyId"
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
  const academyId = getAcademyId({ config, user })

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

  const value = useMemo(() => ({
    academyId,
    ...data,
    selectedClient,
    setSelectedClient,
    createClient: handleCreate,
    updateClient: handleUpdate,
    deleteClient: handleDelete,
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
