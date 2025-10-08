import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import { getAcademyId } from "../utils/getAcademyId"
import {
  createTask,
  deleteTask,
  updateTask,
  TASK_STATUS_LABELS,
} from "../../modules/tasks"
import { useTasksData } from "../../modules/tasks/tasks.hooks"
import { uploadImageAndGetUrl, uploadFile } from "../../helpers/storage"

const TasksContext = createContext(null)

export const TasksProvider = ({ children, config }) => {
  const { user } = useAuth()
  const academyId = getAcademyId({ config, user })

  const data = useTasksData({ academyId })
  const [selectedTask, setSelectedTask] = useState(null)

  const buildFilesPayload = useCallback(async ({ data, taskId }) => {
    const payload = { ...data }

    if (payload.imageFile) {
      const upload = await uploadImageAndGetUrl({
        entity: `tasks/${academyId || "default"}`,
        id: taskId,
        file: payload.imageFile,
      })
      payload.imageUrl = upload.url
      payload.imagePath = upload.path
    }

    if (payload.documentFile) {
      const extension = payload.documentFile.name?.split(".").pop() || "dat"
      const uploadPath = `tasks/${academyId || "default"}/${taskId || Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`
      const url = await uploadFile({ path: uploadPath, file: payload.documentFile, contentType: payload.documentFile.type })
      payload.documentUrl = url
      payload.documentPath = uploadPath
      payload.documentName = payload.documentFile.name || "Documento"
    }

    delete payload.imageFile
    delete payload.documentFile

    return payload
  }, [academyId])

  const handleCreate = useCallback(async (payload) => {
    const tempId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const dataWithFiles = await buildFilesPayload({ data: payload, taskId: tempId })
    const id = await createTask({ academyId, data: dataWithFiles })
    toast.success("Tarefa criada com sucesso!")
    return id
  }, [academyId, buildFilesPayload])

  const handleUpdate = useCallback(async (id, payload) => {
    const dataWithFiles = await buildFilesPayload({ data: payload, taskId: id })
    await updateTask({ id, data: dataWithFiles })
    toast.success("Tarefa atualizada!")
    return id
  }, [buildFilesPayload])

  const handleDelete = useCallback(async (id) => {
    await deleteTask(id)
    toast.success("Tarefa removida")
    return id
  }, [])

  const value = useMemo(() => ({
    academyId,
    ...data,
    selectedTask,
    setSelectedTask,
    createTask: handleCreate,
    updateTask: handleUpdate,
    deleteTask: handleDelete,
    statusLabels: TASK_STATUS_LABELS,
  }), [academyId, data, handleCreate, handleDelete, handleUpdate, selectedTask])

  return (
    <TasksContext.Provider value={value}>
      {children}
    </TasksContext.Provider>
  )
}

export const useTasks = () => {
  const context = useContext(TasksContext)
  if (!context) {
    throw new Error("useTasks deve ser usado dentro de um TasksProvider")
  }
  return context
}

export default TasksContext
