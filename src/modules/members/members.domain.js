import {
  MEMBER_PROFILE_DEFAULT,
  MEMBER_SERVICE_DEFAULT,
  MEMBER_STATUS,
  MEMBER_SUMMARY_DEFAULT,
  MEMBERSHIP_STATUS_LABELS,
} from "./members.types"

const sanitize = value => (value ?? "").toString().trim()
const toDate = value => (value ? new Date(value) : null)

const mapContact = contact => ({
  id: contact?.idPhone ?? null,
  typeId: contact?.idContactType ?? null,
  type: contact?.contactType ?? "",
  ddi: contact?.ddi ?? "",
  description: contact?.description ?? "",
})

const mapResponsible = responsible => ({
  id: responsible?.idResponsible ?? null,
  name: sanitize(responsible?.name),
  cpf: sanitize(responsible?.cpf),
  email: sanitize(responsible?.email),
  phone: sanitize(responsible?.phone),
  observation: sanitize(responsible?.observation),
  accessFiti: Boolean(responsible?.acessFiti),
  financialResponsible: Boolean(responsible?.financialResponsible),
})

const mapMembershipSessions = sessions =>
  (sessions || []).map(session => ({
    id: session?.idSession ?? null,
    expirationDate: toDate(session?.expirationDate),
    bonus: Boolean(session?.flBonusSession),
  }))

const mapMembershipFreezes = freezes =>
  (freezes || []).map(freeze => ({
    id: freeze?.idFreeze ?? null,
    startDate: toDate(freeze?.startSuspend),
    endDate: toDate(freeze?.endSuspend),
    unlockDate: toDate(freeze?.unlockDate),
    reason: sanitize(freeze?.reason),
    days: freeze?.daysFreeze ?? 0,
    useMembershipFreezeDays: Boolean(freeze?.flUseMembershipFreezeDays),
  }))

const mapMembership = membership => {
  if (!membership) return null

  return {
    id: membership?.idMembership ?? null,
    memberMembershipId: membership?.idMemberMembership ?? null,
    memberMembershipRenewedId: membership?.idMemberMembershipRenewed ?? null,
    name: sanitize(membership?.name),
    type: sanitize(membership?.membershipType),
    status: sanitize(membership?.membershipStatus),
    statusLabel:
      MEMBERSHIP_STATUS_LABELS[membership?.membershipStatus] || "Indefinido",
    startDate: toDate(membership?.startDate),
    endDate: toDate(membership?.endDate),
    saleDate: toDate(membership?.saleDate),
    freeze: Boolean(membership?.freeze),
    additional: Boolean(membership?.flAdditionalMembership),
    allowLocker: Boolean(membership?.flAllowLocker),
    categoryId: membership?.idCategoryMembership ?? null,
    loyaltyEndDate: toDate(membership?.loyaltyEndDate),
    assessmentEndDate: toDate(membership?.assessmentEndDate),
    signedTerms: Boolean(membership?.signedTerms),
    financial: {
      valueNextMonth: membership?.valueNextMonth ?? 0,
      nextCharge: toDate(membership?.nextCharge),
    },
    freezeDetails: {
      numberSuspensionTimes: membership?.numberSuspensionTimes ?? 0,
      maxSuspensionDays: membership?.maxSuspensionDays ?? 0,
      minimumSuspensionDays: membership?.minimumSuspensionDays ?? 0,
      disponibleSuspensionDays: membership?.disponibleSuspensionDays ?? 0,
      disponibleSuspensionTimes: membership?.disponibleSuspensionTimes ?? 0,
      daysLeftToFreeze: membership?.daysLeftToFreeze ?? 0,
    },
    sessions: mapMembershipSessions(membership?.sessions),
    freezes: mapMembershipFreezes(membership?.freezes),
  }
}

const mapMembershipSummary = membership => ({
  id: membership?.idMembership ?? null,
  name: sanitize(membership?.name),
  status: sanitize(membership?.membershipStatus),
  statusLabel:
    MEMBERSHIP_STATUS_LABELS[membership?.membershipStatus] || "Indefinido",
  startDate: toDate(membership?.startDate),
  endDate: toDate(membership?.endDate),
  nextCharge: toDate(membership?.nextCharge),
  valueNextMonth: membership?.valueNextMonth ?? 0,
})

const mapMembershipList = memberships =>
  (memberships || []).map(mapMembershipSummary)

const mapTaxData = taxData => ({
  firstName: sanitize(taxData?.firstName),
  lastName: sanitize(taxData?.lastName),
  dni: sanitize(taxData?.dni),
  cuit: sanitize(taxData?.cuit),
  taxType: taxData?.taxType ?? null,
})

export const mapMemberProfile = record => {
  if (!record) return { ...MEMBER_PROFILE_DEFAULT }

  const fullName = [record.firstName, record.lastName].filter(Boolean).join(" ")

  return {
    ...MEMBER_PROFILE_DEFAULT,
    id: record.id || record.idMember || null,
    firstName: sanitize(record.firstName),
    lastName: sanitize(record.lastName),
    fullName,
    slug: sanitize(record.slug),
    photoUrl: record.photo || record.photoUrl || "",
    registerDate: toDate(record.registerDate),
    idBranch: record.idBranch ?? null,
    branchName: sanitize(record.branchName),
    accessBlocked: Boolean(record.accessBlocked),
    blockedReason: sanitize(record.blockedReason),
    cpf: sanitize(record.cpf || record.document),
    rg: sanitize(record.rg || record.documentId),
    maritalStatus: sanitize(record.maritalStatus),
    gender: sanitize(record.gender),
    birthDate: toDate(record.birthDate),
    country: sanitize(record.country),
    state: sanitize(record.state),
    city: sanitize(record.city),
    address: sanitize(record.address),
    number: sanitize(record.number),
    neighborhood: sanitize(record.neighborhood),
    complement: sanitize(record.complement),
    zipCode: sanitize(record.zipCode),
    passport: sanitize(record.passport),
    accessCardNumber: sanitize(record.accessCardNumber),
    swimPoints: record.totalFitCoins ?? 0,
    membershipStatus: sanitize(record.membershipStatus),
    status: sanitize(record.status) || MEMBER_STATUS.ACTIVE,
    email: sanitize(record.email),
    phone: sanitize(record.phone),
    contacts: (record.contacts || []).map(mapContact),
    responsibles: (record.responsibles || []).map(mapResponsible),
    memberships: mapMembershipList(record.memberships),
    membership: mapMembership(record.membership),
    lastAccessDate: toDate(record.lastAccessDate),
    taxData: mapTaxData(record.taxData),
  }
}

export const mapMemberSummary = record => {
  const fullName = [record?.firstName, record?.lastName].filter(Boolean).join(" ")

  return {
    ...MEMBER_SUMMARY_DEFAULT,
    id: record?.id || record?.idMember || null,
    firstName: sanitize(record?.firstName),
    lastName: sanitize(record?.lastName),
    fullName,
    gender: sanitize(record?.gender),
    birthDate: toDate(record?.birthDate),
    registerDate: toDate(record?.registerDate),
    accessBlocked: Boolean(record?.accessBlocked),
    swimPoints: record?.totalFitCoins ?? record?.swimPoints ?? 0,
    membershipStatus: sanitize(record?.membershipStatus),
    status: sanitize(record?.status) || MEMBER_STATUS.ACTIVE,
    branchName: sanitize(record?.branchName),
    photoUrl: record?.photo || record?.photoUrl || "",
    phone: sanitize(record?.phone),
    email: sanitize(record?.email),
    cpf: sanitize(record?.cpf || record?.document),
    rg: sanitize(record?.rg),
    activity: sanitize(record?.activity),
  }
}

export const mapMemberService = service => ({
  ...MEMBER_SERVICE_DEFAULT,
  idService: service?.idService ?? null,
  nameService: sanitize(service?.nameService),
})

export const mapMemberServices = services =>
  (services || []).map(mapMemberService)

export const buildMemberPayload = values => ({
  firstName: sanitize(values.firstName),
  lastName: sanitize(values.lastName),
  email: sanitize(values.email),
  phone: sanitize(values.phone),
  cpf: sanitize(values.cpf),
  rg: sanitize(values.rg),
  gender: sanitize(values.gender),
  birthDate: values.birthDate || null,
  status: sanitize(values.status) || MEMBER_STATUS.ACTIVE,
  country: sanitize(values.country),
  state: sanitize(values.state),
  city: sanitize(values.city),
  address: sanitize(values.address),
  number: sanitize(values.number),
  neighborhood: sanitize(values.neighborhood),
  complement: sanitize(values.complement),
  zipCode: sanitize(values.zipCode),
  passport: sanitize(values.passport),
  accessCardNumber: sanitize(values.accessCardNumber),
  swimPoints: Number.isFinite(Number(values.swimPoints))
    ? Number(values.swimPoints)
    : 0,
})
