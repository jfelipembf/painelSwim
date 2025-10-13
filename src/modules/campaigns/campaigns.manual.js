import { collection, getDocs, query, where } from 'firebase/firestore'
import { getFirebaseBackend } from '../../helpers/firebase_helper'
import { sendWhatsAppText, sendWhatsAppMedia } from '../../services/evolutionApi'

const sanitizeString = value => (typeof value === 'string' ? value.trim() : '')

const resolveMessageText = campaign => {
  const message = sanitizeString(campaign.message)
  if (message) return message

  const description = sanitizeString(campaign.description)
  if (description) return description

  return ''
}

const extractPhoneFromMember = member => {
  const primary = sanitizeString(member.phone)
  if (primary) return primary

  const contacts = Array.isArray(member.contacts) ? member.contacts : []
  for (const contact of contacts) {
    const phone = sanitizeString(contact?.description)
    if (phone) {
      return phone
    }
  }

  return ''
}

export const getEligibleCampaignMembers = async campaign => {
  if (!campaign) {
    throw new Error('Campanha não informada')
  }

  const backend = getFirebaseBackend()
  const { firestore } = backend
  if (!firestore) {
    throw new Error('Firebase Firestore não inicializado')
  }

  const memberStatusFilter = sanitizeString(campaign.memberStatus) || 'all'

  const membersCol = collection(firestore, 'members')
  let membersQuery

  // Se memberStatusFilter for 'all', busca todos os membros
  if (memberStatusFilter === 'all') {
    membersQuery = query(membersCol)
  } else {
    // Caso contrário, filtra pelo status específico
    membersQuery = query(membersCol, where('status', '==', memberStatusFilter))
  }

  const snapshot = await getDocs(membersQuery)
  const members = []

  snapshot.forEach(docSnap => {
    const data = docSnap.data()
    const memberStatus = sanitizeString(data.status)
    const phone = extractPhoneFromMember(data)

    members.push({
      id: docSnap.id,
      firstName: sanitizeString(data.firstName),
      lastName: sanitizeString(data.lastName),
      fullName: sanitizeString(data.fullName) || `${sanitizeString(data.firstName)} ${sanitizeString(data.lastName)}`.trim(),
      status: memberStatus,
      memberStatus,
      phone,
      raw: data
    })
  })

  return members
}

export const sendCampaignMessagesManual = async (campaign, members) => {
  if (!campaign) {
    throw new Error('Campanha não informada')
  }

  if (!Array.isArray(members) || members.length === 0) {
    throw new Error('Nenhum aluno selecionado para disparo')
  }

  const messageTemplate = resolveMessageText(campaign)
  if (!messageTemplate) {
    throw new Error('A campanha não possui mensagem ou descrição configurada.')
  }

  const description = sanitizeString(campaign.description)
  const imageUrl = sanitizeString(campaign.imageUrl)

  const results = {
    total: members.length,
    sent: 0,
    failed: 0,
    errors: []
  }

  for (const member of members) {
    const phone = sanitizeString(member.phone)
    if (!phone) {
      results.failed += 1
      results.errors.push({ memberId: member.id, reason: 'Telefone não informado' })
      continue
    }

    const firstName = sanitizeString(member.firstName) || sanitizeString(member.fullName).split(' ')[0] || 'Aluno'
    const personalizedMessage = messageTemplate.replace(/\{nome\}/gi, firstName)
    const caption = imageUrl
      ? description && description !== personalizedMessage
        ? `${personalizedMessage}\n\n${description}`
        : personalizedMessage
      : null

    try {
      if (imageUrl) {
        await sendWhatsAppMedia({ number: phone, mediaUrl: imageUrl, caption })
      } else {
        await sendWhatsAppText({ number: phone, text: personalizedMessage })
      }
      results.sent += 1
    } catch (error) {
      results.failed += 1
      results.errors.push({ memberId: member.id, reason: error?.message || 'Erro desconhecido' })
    }
  }

  return results
}
