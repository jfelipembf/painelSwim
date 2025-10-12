export const MEMBER_COLLECTION = "members"

export const MEMBER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  BLOCKED: "blocked",
  CANCELED: "canceled",
}

export const MEMBERSHIP_STATUS_LABELS = {
  active: "Ativo",
  canceled: "Cancelado",
  suspended: "Suspenso",
  frozen: "Congelado",
  pending: "Pendente",
}

export const MEMBER_TABLE_COLUMNS = [
  { key: "photoUrl", label: "Foto" },
  { key: "fullName", label: "Nome" },
  { key: "email", label: "E-mail" },
  { key: "phone", label: "Telefone" },
  { key: "membershipStatus", label: "Status" },
  { key: "activity", label: "Atividade" },
]

export const MEMBER_CONTACT_TYPE_LABELS = {
  1: "Telefone",
  2: "Celular",
  3: "E-mail",
}

export const MEMBER_PROFILE_DEFAULT = {
  id: null,
  firstName: "",
  lastName: "",
  fullName: "",
  slug: "",
  photoUrl: "",
  registerDate: null,
  idBranch: null,
  branchName: "",
  accessBlocked: false,
  blockedReason: "",
  document: "",
  documentId: "",
  maritalStatus: "",
  gender: "",
  birthDate: null,
  country: "",
  state: "",
  city: "",
  address: "",
  number: "",
  neighborhood: "",
  complement: "",
  zipCode: "",
  passport: "",
  totalFitCoins: 0,
  membershipStatus: "",
  email: "",
  phone: "",
  contacts: [],
  responsibles: [],
  memberships: [],
  membership: null,
  lastAccessDate: null,
}

export const MEMBER_SUMMARY_DEFAULT = {
  id: null,
  firstName: "",
  lastName: "",
  fullName: "",
  gender: "",
  birthDate: null,
  registerDate: null,
  accessBlocked: false,
  totalFitCoins: 0,
  membershipStatus: "",
  status: MEMBER_STATUS.ACTIVE,
  branchName: "",
  photoUrl: "",
  phone: "",
  email: "",
  document: "",
  activity: "",
}

export const MEMBER_SERVICE_DEFAULT = {
  idService: null,
  nameService: "",
}

export const MEMBER_RESPONSIBLE_DEFAULT = {
  id: null,
  name: "",
  cpf: "",
  email: "",
  phone: "",
  observation: "",
  financialResponsible: false,
}
