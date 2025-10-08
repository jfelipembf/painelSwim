import { createContext, useCallback, useContext, useMemo } from "react"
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

  const handlePhotoUpload = useCallback(async ({ id, file }) => {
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
  }, [academyId])

  const handleCreate = useCallback(async (payload) => {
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
  }, [academyId, handlePhotoUpload])

  const handleUpdate = useCallback(async (id, payload) => {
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
  }, [handlePhotoUpload])

  const handleDelete = useCallback(async (id) => {
    await deleteClient(id)
    toast.success("Cliente removido com sucesso!")
    return id
  }, [])

  const value = useMemo(() => ({
    academyId,
    ...data,
    createClient: handleCreate,
    updateClient: handleUpdate,
    deleteClient: handleDelete,
  }), [academyId, data, handleCreate, handleDelete, handleUpdate])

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
