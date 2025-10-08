import {
  createTaskDoc,
  deleteTaskDoc,
  listenTasks,
  updateTaskDoc,
} from "./tasks.firebase"

export const subscribeTasks = ({ academyId, onData, onError }) =>
  listenTasks({ academyId, onData, onError })

export const createTask = (params) => createTaskDoc(params)
export const updateTask = (params) => updateTaskDoc(params)
export const deleteTask = (id) => deleteTaskDoc(id)
