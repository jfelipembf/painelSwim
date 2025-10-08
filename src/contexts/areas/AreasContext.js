import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import { getAcademyId } from "../utils/getAcademyId"
import {
  createArea,
  updateArea,
  deleteArea,
} from "../../modules/areas"
import { useAreasData } from "../../modules/areas/areas.hooks"
import { uploadImageAndGetUrl } from "../../helpers/storage"

const AreasContext = createContext(null)

export const AreasProvider = ({ children, config }) => {
  const { user } = useAuth()
  const academyId = getAcademyId({ config, user })

  const data = useAreasData({ academyId })
  const [selectedArea, setSelectedArea] = useState(null)

  const handlePhotoUpload = useCallback(async ({ id, file }) => {
    if (!file) return null
    try {
      const upload = await uploadImageAndGetUrl({
        entity: `areas/${academyId || "default"}`,
        id,
        file,
      })
      return upload.url
    } catch (error) {
      console.error("upload area photo", error)
      toast.error("Não foi possível enviar a imagem. Verifique o Firebase Storage.")
      return null
    }
  }, [academyId])

  const handleCreate = useCallback(async (payload) => {
    let photoUrl = payload.photoUrl || ""
    if (payload.photoFile) {
      photoUrl = await handlePhotoUpload({ id: undefined, file: payload.photoFile }) || photoUrl
    }

    const { photoFile, ...dataPayload } = payload
    const id = await createArea({ academyId, data: { ...dataPayload, photoUrl } })
    toast.success("Área criada com sucesso!")
    return id
  }, [academyId, handlePhotoUpload])

  const handleUpdate = useCallback(async (id, payload) => {
    let photoUrl = payload.photoUrl || ""
    if (payload.photoFile) {
      photoUrl = await handlePhotoUpload({ id, file: payload.photoFile }) || photoUrl
    }

    const { photoFile, ...dataPayload } = payload
    await updateArea({ id, data: { ...dataPayload, photoUrl } })
    toast.success("Área atualizada com sucesso!")
    return id
  }, [handlePhotoUpload])

  const handleDelete = useCallback(async (id) => {
    await deleteArea(id)
    toast.success("Área removida com sucesso!")
    return id
  }, [])

  const value = useMemo(() => ({
    academyId,
    ...data,
    selectedArea,
    setSelectedArea,
    createArea: handleCreate,
    updateArea: handleUpdate,
    deleteArea: handleDelete,
  }), [academyId, data, handleCreate, handleDelete, handleUpdate, selectedArea])

  return (
    <AreasContext.Provider value={value}>
      {children}
    </AreasContext.Provider>
  )
}

export const useAreas = () => {
  const context = useContext(AreasContext)
  if (!context) {
    throw new Error("useAreas deve ser usado dentro de um AreasProvider")
  }
  return context
}

export default AreasContext
