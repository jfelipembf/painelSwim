export const ACTIVITY_COLLECTION = "activities"

export const ACTIVITY_STATUS = {
  FREE: 0,
  AVAILABLE: 1,
  FULL: 2,
  BOOKING_CLOSED: 3,
  RESTRICTED: 4,
  ENROLLED: 5,
  FINISHED: 6,
  CANCELLED: 7,
  WAITING_LIST: 8,
  FREE_CLOSED: 10,
  RESTRICTED_CLOSED: 11,
  RESTRICTED_NO_PARTICIPATION: 12,
  FULL_NO_WAITING: 15,
}

export const ACTIVITY_STATUS_LABELS = {
  0: "Livre",
  1: "Disponível",
  2: "Lotada",
  3: "Reserva Encerrada",
  4: "Restrita",
  5: "Cadastrado",
  6: "Finalizada",
  7: "Cancelada",
  8: "Na Fila",
  10: "Livre Encerrada",
  11: "Restrita Encerrada",
  12: "Restrita Não Permite Participar",
  15: "Lotada Sem Fila de Espera",
}

export const ENROLLMENT_ORIGIN = {
  RECEPTION_SINGLE: 0,
  RECEPTION_WEEKLY: 1,
  MOBILE: 2,
  TOTEM: 3,
  ENROLLMENT: 4,
  LINK: 5,
  GYMPASS: 6,
  CLASSPASS: 7,
  TRAINING_PRINT: 8,
  TOTALPASS: 9,
  EXTERNAL: 10,
  SEUGURU: 11,
  MYWELLNESS: 12,
}

export const ACTIVITY_DEFAULT = {
  idActivity: null,
  photo: "",
  name: "",
  color: "",
  totalRecords: 0,
  inactive: false,
  description: "",
  idBranch: null,
  objectives: [],
}

export const ACTIVITY_SCHEDULE_DEFAULT = {
  idConfiguration: null,
  idActivity: null,
  idGroupActivity: null,
  name: "",
  description: "",
  imageUrl: "",
  area: "",
  idArea: null,
  capacity: 0,
  ocupation: 0,
  allowChoosingSpot: false,
  startTime: "",
  endTime: "",
  bookingStartTime: "",
  bookingEndTime: "",
  instructor: "",
  instructorPhoto: "",
  activityDate: null,
  audience: "",
  idAudience: null,
  code: "",
  confirmed: false,
  spots: [],
  periodization: [],
  status: 0,
  statusName: "",
}

export const ACTIVITY_SCHEDULE_DETAILS_DEFAULT = {
  idGroupActivity: null,
  idActivitySession: null,
  idConfiguration: null,
  name: "",
  date: null,
  capacity: 0,
  ocupation: 0,
  instructor: "",
  instructorPhoto: "",
  area: "",
  status: 0,
  selectedSpot: "",
  code: "",
  statusName: "",
  weekDay: 0,
  allowChoosingSpot: false,
  timeTick: 0,
  durationTick: 0,
  startTime: "",
  endTime: "",
  branchName: "",
  color: "",
  description: "",
  imageUrl: "",
  enrollments: [],
  spots: [],
  title: "",
  jsonConfigVagaPersonalizada: "",
}

export const OBJECTIVE_DEFAULT = {
  id: null,
  name: "",
  description: "",
  order: 0,
  topics: [],
}

export const TOPIC_DEFAULT = {
  id: null,
  name: "",
  description: "",
  order: 0,
  idObjective: null,
}

export const ACTIVITY_TABLE_COLUMNS = [
  { key: "photo", label: "" },
  { key: "name", label: "Nome" },
  { key: "color", label: "Cor" },
  { key: "status", label: "Status" },
]
