import {
  listenAreas,
  createAreaDoc,
  updateAreaDoc,
  deleteAreaDoc,
} from "./areas.firebase"

export const subscribeAreas = ({ academyId, onData, onError }) =>
  listenAreas({ academyId, onData, onError })

export const createArea = (params) => createAreaDoc(params)
export const updateArea = (params) => updateAreaDoc(params)
export const deleteArea = (id) => deleteAreaDoc(id)
