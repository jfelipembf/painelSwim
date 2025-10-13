import { getFunctions, httpsCallable } from 'firebase/functions'
import { getFirebaseBackend } from '../../helpers/firebase_helper'

export const triggerCampaignDispatch = async (campaignId, options = {}) => {
  if (!campaignId) {
    throw new Error('ID da campanha é obrigatório para disparo manual')
  }

  const firebaseBackend = getFirebaseBackend()
  const app = firebaseBackend?.firebaseApp || firebaseBackend?.app

  if (!app) {
    throw new Error('Firebase não inicializado para chamar Cloud Functions')
  }

  const functions = getFunctions(app, 'southamerica-east1')
  const sendCampaignMessages = httpsCallable(functions, 'sendCampaignMessages')

  const payload = {
    campaignId,
    force: true,
  }

  if (options?.testPhone) {
    payload.testPhone = options.testPhone
  }

  return sendCampaignMessages(payload).then(res => res.data)
}
