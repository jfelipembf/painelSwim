import {
  listenClients,
  createClientDoc,
  updateClientDoc,
  deleteClientDoc,
} from "./clients.firebase"

export const subscribeClients = ({ academyId, onData, onError }) =>
  listenClients({ academyId, onData, onError })

export const createClient = (params) => createClientDoc(params)
export const updateClient = (params) => updateClientDoc(params)
export const deleteClient = (id) => deleteClientDoc(id)
