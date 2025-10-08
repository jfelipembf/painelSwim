import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import { getAcademyId } from "../utils/getAcademyId"
import {
  createActivity,
  updateActivity,
  deleteActivity,
} from "../../modules/activities"
import { uploadImageAndGetUrl } from "../../helpers/storage"
import { useActivitiesData } from "../../modules/activities/activities.hooks"

const ActivitiesContext = createContext(null)

export const ActivitiesProvider = ({ children, config }) => {
  const { user } = useAuth()
  const academyId = getAcademyId({ config, user })

  const data = useActivitiesData({ academyId })
  const [selectedActivity, setSelectedActivity] = useState(null)

  const handleCreate = useCallback(async (payload) => {
    let imageUrl = payload.imageUrl || ""
    if (payload.imageFile) {
      try {
        const upload = await uploadImageAndGetUrl({
          entity: `activities/${academyId || "default"}`,
          id: payload.imageKey || undefined,
          file: payload.imageFile,
        })
        imageUrl = upload.url
      } catch (error) {
        console.error("upload activity image", error)
        toast.error("Não foi possível enviar a imagem. Verifique a configuração do Firebase Storage.")
      }
    }

    const { imageFile, ...data } = payload
    const id = await createActivity({ academyId, data: { ...data, imageUrl } })
    toast.success("Atividade criada com sucesso!")
    return id
  }, [academyId])

  const handleUpdate = useCallback(async (id, payload) => {
    let imageUrl = payload.imageUrl || ""
    if (payload.imageFile) {
      try {
        const upload = await uploadImageAndGetUrl({
          entity: `activities/${academyId || "default"}`,
          id,
          file: payload.imageFile,
        })
        imageUrl = upload.url
      } catch (error) {
        console.error("upload activity image", error)
        toast.error("Não foi possível enviar a imagem. Verifique a configuração do Firebase Storage.")
      }
    }

    const { imageFile, ...data } = payload
    await updateActivity({ id, data: { ...data, imageUrl } })
    toast.success("Atividade atualizada com sucesso!")
    return id
  }, [academyId])

  const handleDelete = useCallback(async (id) => {
    await deleteActivity(id)
    toast.success("Atividade removida com sucesso!")
    return id
  }, [])

  const value = useMemo(() => ({
    academyId,
    ...data,
    selectedActivity,
    setSelectedActivity,
    createActivity: handleCreate,
    updateActivity: handleUpdate,
    deleteActivity: handleDelete,
  }), [academyId, data, handleCreate, handleDelete, handleUpdate, selectedActivity])

  return (
    <ActivitiesContext.Provider value={value}>
      {children}
    </ActivitiesContext.Provider>
  )
}

export const useActivities = () => {
  const context = useContext(ActivitiesContext)
  if (!context) {
    throw new Error("useActivities deve ser usado dentro de um ActivitiesProvider")
  }
  return context
}

export default ActivitiesContext
