import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import { getAcademyId } from "../utils/getAcademyId"
import {
  createStaff,
  updateStaff,
  deleteStaff,
} from "../../modules/staff"
import { useStaffData } from "../../modules/staff/staff.hooks"
import { uploadImageAndGetUrl } from "../../helpers/storage"

const StaffContext = createContext(null)

export const StaffProvider = ({ children, config }) => {
  const { user } = useAuth()
  const academyId = getAcademyId({ config, user })

  const data = useStaffData({ academyId })
  const [selectedStaff, setSelectedStaff] = useState(null)

  const handlePhotoUpload = useCallback(async ({ id, file }) => {
    if (!file) return null
    try {
      const upload = await uploadImageAndGetUrl({
        entity: `staff/${academyId || "default"}`,
        id,
        file,
      })
      return upload.url
    } catch (error) {
      console.error("upload staff photo", error)
      toast.error("Não foi possível enviar a foto. Verifique a configuração do Firebase Storage.")
      return null
    }
  }, [academyId])

  const handleCreate = useCallback(async (payload) => {
    let photoUrl = payload.photoUrl || ""
    if (payload.photoFile) {
      photoUrl = await handlePhotoUpload({ id: undefined, file: payload.photoFile }) || photoUrl
    }

    const { photoFile, ...dataPayload } = payload
    const id = await createStaff({ academyId, data: { ...dataPayload, photoUrl } })
    toast.success("Funcionário criado com sucesso!")
    return id
  }, [academyId, handlePhotoUpload])

  const handleUpdate = useCallback(async (id, payload) => {
    let photoUrl = payload.photoUrl || ""
    if (payload.photoFile) {
      photoUrl = await handlePhotoUpload({ id, file: payload.photoFile }) || photoUrl
    }

    const { photoFile, ...dataPayload } = payload
    await updateStaff({ id, data: { ...dataPayload, photoUrl } })
    toast.success("Funcionário atualizado com sucesso!")
    return id
  }, [handlePhotoUpload])

  const handleDelete = useCallback(async (id) => {
    await deleteStaff(id)
    toast.success("Funcionário removido com sucesso!")
    return id
  }, [])

  const value = useMemo(() => ({
    academyId,
    ...data,
    selectedStaff,
    setSelectedStaff,
    createStaff: handleCreate,
    updateStaff: handleUpdate,
    deleteStaff: handleDelete,
  }), [academyId, data, handleCreate, handleDelete, handleUpdate, selectedStaff])

  return (
    <StaffContext.Provider value={value}>
      {children}
    </StaffContext.Provider>
  )
}

export const useStaff = () => {
  const context = useContext(StaffContext)
  if (!context) {
    throw new Error("useStaff deve ser usado dentro de um StaffProvider")
  }
  return context
}

export default StaffContext
