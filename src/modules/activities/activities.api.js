import {
  createActivityDoc,
  deleteActivityDoc,
  listenActivities,
  updateActivityDoc,
} from "./activities.firebase"

export const subscribeActivities = ({ academyId, onData, onError }) =>
  listenActivities({ academyId, onData, onError })

export const createActivity = (params) => createActivityDoc(params)
export const updateActivity = (params) => updateActivityDoc(params)
export const deleteActivity = (id) => deleteActivityDoc(id)
