// Status das atividades/sessões (baseado no modelo EVO)
export const ACTIVITY_STATUS = {
  FREE: 0,                          // Livre
  AVAILABLE: 1,                     // Disponível
  FULL: 2,                          // Lotada
  BOOKING_CLOSED: 3,                // Reserva Encerrada
  RESTRICTED: 4,                    // Restrita
  ENROLLED: 5,                      // Cadastrado (aluno já matriculado)
  FINISHED: 6,                      // Finalizada
  CANCELLED: 7,                     // Cancelada
  WAITING_LIST: 8,                  // Na Fila de Espera
  FREE_CLOSED: 10,                  // Livre Encerrada
  RESTRICTED_CLOSED: 11,            // Restrita Encerrada
  RESTRICTED_NO_PARTICIPATION: 12,  // Restrita Não Permite Participar
  FULL_NO_WAITING: 15,              // Lotada Sem Fila de Espera
}

export const ACTIVITY_STATUS_LABELS = {
  [ACTIVITY_STATUS.FREE]: "Livre",
  [ACTIVITY_STATUS.AVAILABLE]: "Disponível",
  [ACTIVITY_STATUS.FULL]: "Lotada",
  [ACTIVITY_STATUS.BOOKING_CLOSED]: "Reserva Encerrada",
  [ACTIVITY_STATUS.RESTRICTED]: "Restrita",
  [ACTIVITY_STATUS.ENROLLED]: "Cadastrado",
  [ACTIVITY_STATUS.FINISHED]: "Finalizada",
  [ACTIVITY_STATUS.CANCELLED]: "Cancelada",
  [ACTIVITY_STATUS.WAITING_LIST]: "Na Fila",
  [ACTIVITY_STATUS.FREE_CLOSED]: "Livre Encerrada",
  [ACTIVITY_STATUS.RESTRICTED_CLOSED]: "Restrita Encerrada",
  [ACTIVITY_STATUS.RESTRICTED_NO_PARTICIPATION]: "Restrita Não Permite Participar",
  [ACTIVITY_STATUS.FULL_NO_WAITING]: "Lotada Sem Fila de Espera",
}

export const ACTIVITY_STATUS_COLORS = {
  [ACTIVITY_STATUS.FREE]: "success",
  [ACTIVITY_STATUS.AVAILABLE]: "success",
  [ACTIVITY_STATUS.FULL]: "danger",
  [ACTIVITY_STATUS.BOOKING_CLOSED]: "warning",
  [ACTIVITY_STATUS.RESTRICTED]: "warning",
  [ACTIVITY_STATUS.ENROLLED]: "info",
  [ACTIVITY_STATUS.FINISHED]: "secondary",
  [ACTIVITY_STATUS.CANCELLED]: "danger",
  [ACTIVITY_STATUS.WAITING_LIST]: "warning",
  [ACTIVITY_STATUS.FREE_CLOSED]: "secondary",
  [ACTIVITY_STATUS.RESTRICTED_CLOSED]: "secondary",
  [ACTIVITY_STATUS.RESTRICTED_NO_PARTICIPATION]: "danger",
  [ACTIVITY_STATUS.FULL_NO_WAITING]: "danger",
}

// Origem da matrícula (baseado no modelo EVO)
export const ENROLLMENT_ORIGIN = {
  RECEPTION_SINGLE: 0,      // Recepção - Aula Avulsa
  RECEPTION_WEEKLY: 1,      // Recepção - Semanal
  MOBILE: 2,                // App Mobile
  TOTEM: 3,                 // Totem
  ENROLLMENT: 4,            // Matrícula
  LINK: 5,                  // Link
  GYMPASS: 6,               // GymPass
  CLASSPASS: 7,             // ClassPass
  TRAINING_PRINT: 8,        // Impressão de Treino
  TOTALPASS: 9,             // TotalPass
  EXTERNAL: 10,             // Externo
  SEUGURU: 11,              // SeuGuru
  MYWELLNESS: 12,           // MyWellness
}

export const ENROLLMENT_ORIGIN_LABELS = {
  [ENROLLMENT_ORIGIN.RECEPTION_SINGLE]: "Recepção - Avulsa",
  [ENROLLMENT_ORIGIN.RECEPTION_WEEKLY]: "Recepção - Semanal",
  [ENROLLMENT_ORIGIN.MOBILE]: "App Mobile",
  [ENROLLMENT_ORIGIN.TOTEM]: "Totem",
  [ENROLLMENT_ORIGIN.ENROLLMENT]: "Matrícula",
  [ENROLLMENT_ORIGIN.LINK]: "Link",
  [ENROLLMENT_ORIGIN.GYMPASS]: "GymPass",
  [ENROLLMENT_ORIGIN.CLASSPASS]: "ClassPass",
  [ENROLLMENT_ORIGIN.TRAINING_PRINT]: "Impressão de Treino",
  [ENROLLMENT_ORIGIN.TOTALPASS]: "TotalPass",
  [ENROLLMENT_ORIGIN.EXTERNAL]: "Externo",
  [ENROLLMENT_ORIGIN.SEUGURU]: "SeuGuru",
  [ENROLLMENT_ORIGIN.MYWELLNESS]: "MyWellness",
}

// Status da matrícula individual
export const ENROLLMENT_STATUS = {
  ACTIVE: "active",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
  NO_SHOW: "no_show",
  JUSTIFIED_ABSENCE: "justified_absence",
}

export const ENROLLMENT_STATUS_LABELS = {
  [ENROLLMENT_STATUS.ACTIVE]: "Ativo",
  [ENROLLMENT_STATUS.CANCELLED]: "Cancelado",
  [ENROLLMENT_STATUS.COMPLETED]: "Concluído",
  [ENROLLMENT_STATUS.NO_SHOW]: "Faltou",
  [ENROLLMENT_STATUS.JUSTIFIED_ABSENCE]: "Falta Justificada",
}
