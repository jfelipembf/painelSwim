import { STATUS } from "../../constants/status"

export const EVALUATION_PERIODS_COLLECTION = "evaluation_periods"

export const EVALUATION_PERIOD_STATUS = {
  SCHEDULED: "scheduled",
  ACTIVE: "active",
  CLOSED: "closed",
}

export const DEFAULT_EVALUATION_FREQUENCY_DAYS = 90
export const DEFAULT_EVALUATION_DURATION_DAYS = 15

export const EVALUATION_FREQUENCY_OPTIONS = [
  { value: 30, label: "A cada 30 dias" },
  { value: 45, label: "A cada 45 dias" },
  { value: 60, label: "A cada 60 dias" },
  { value: 90, label: "A cada 90 dias" },
  { value: 120, label: "A cada 120 dias" },
  { value: 180, label: "A cada 180 dias" },
]

export const EVALUATION_PERIOD_TEMPLATE = {
  academyId: "",
  startDate: null,
  endDate: null,
  durationDays: DEFAULT_EVALUATION_DURATION_DAYS,
  frequencyDays: DEFAULT_EVALUATION_FREQUENCY_DAYS,
  status: EVALUATION_PERIOD_STATUS.SCHEDULED,
  createdAt: null,
  updatedAt: null,
  closedAt: null,
  stats: {
    evaluatedCount: 0,
    pendingCount: 0,
  },
}

export const EVALUATION_PERIOD_STATUS_LABELS = {
  [EVALUATION_PERIOD_STATUS.SCHEDULED]: "Agendada",
  [EVALUATION_PERIOD_STATUS.ACTIVE]: "Ativa",
  [EVALUATION_PERIOD_STATUS.CLOSED]: "Encerrada",
}

export const EVALUATION_PERIOD_DEFAULT_STATUS = STATUS.ACTIVE
