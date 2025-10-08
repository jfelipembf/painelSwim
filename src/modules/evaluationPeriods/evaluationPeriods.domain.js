import { addDays, differenceInCalendarDays, isAfter, isBefore, isEqual, parseISO, isWithinInterval } from "date-fns"

import {
  DEFAULT_EVALUATION_DURATION_DAYS,
  DEFAULT_EVALUATION_FREQUENCY_DAYS,
  EVALUATION_PERIOD_STATUS,
} from "./evaluationPeriods.types"

const toDate = (value) => {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value === "number") return new Date(value)
  if (typeof value === "string") {
    const parsed = parseISO(value)
    if (!Number.isNaN(parsed?.getTime?.())) return parsed
  }
  return null
}

const ensureDate = (value) => {
  const date = toDate(value)
  if (!date) throw new Error("Informe uma data válida.")
  return date
}

export const ensureEvaluationPeriodPayload = ({
  academyId,
  startDate,
  endDate,
  durationDays = DEFAULT_EVALUATION_DURATION_DAYS,
  frequencyDays = DEFAULT_EVALUATION_FREQUENCY_DAYS,
  status = EVALUATION_PERIOD_STATUS.SCHEDULED,
}) => {
  const start = ensureDate(startDate)
  let end = endDate ? ensureDate(endDate) : null

  const normalizedDuration = Number(durationDays) > 0
    ? Number(durationDays)
    : DEFAULT_EVALUATION_DURATION_DAYS

  if (!end) {
    end = addDays(start, normalizedDuration - 1)
  }

  if (isBefore(end, start) || isEqual(end, start)) {
    throw new Error("A data final deve ser posterior à data inicial do período de avaliação.")
  }

  const normalizedFrequency = Number(frequencyDays) > 0
    ? Number(frequencyDays)
    : DEFAULT_EVALUATION_FREQUENCY_DAYS

  return {
    ...(academyId ? { academyId } : {}),
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    durationDays: normalizedDuration,
    frequencyDays: normalizedFrequency,
    status,
  }
}

export const isWithinEvaluationPeriod = (date, period) => {
  const target = toDate(date)
  if (!target || !period) return false

  const start = toDate(period.startDate)
  const end = toDate(period.endDate)

  if (!start || !end) return false

  return !isBefore(target, start) && !isAfter(target, end)
}

export const findActiveEvaluationPeriod = (periods = [], referenceDate = new Date()) => {
  const date = toDate(referenceDate)
  if (!date) return null

  return periods.find((period) => (
    period.status === EVALUATION_PERIOD_STATUS.ACTIVE
      && isWithinEvaluationPeriod(date, period)
  )) || null
}

export const findNextEvaluationPeriod = (periods = [], referenceDate = new Date()) => {
  const date = toDate(referenceDate)
  if (!date) return null

  const futurePeriods = periods.filter((period) => {
    if (period.status === EVALUATION_PERIOD_STATUS.CLOSED) return false
    const start = toDate(period.startDate)
    if (!start) return false
    return isAfter(start, date) || isWithinEvaluationPeriod(date, period)
  })

  futurePeriods.sort((a, b) => (
    toDate(a.startDate) - toDate(b.startDate)
  ))

  return futurePeriods[0] || null
}

export const resolveEvaluationHandling = ({ periods = [], referenceDate = new Date() }) => {
  const date = toDate(referenceDate)
  if (!date) {
    return {
      allowed: false,
      mode: "blocked",
      reason: "Data de referência inválida.",
      period: null,
    }
  }

  const activePeriod = findActiveEvaluationPeriod(periods, date)
  if (activePeriod) {
    return {
      allowed: true,
      mode: "update",
      period: activePeriod,
    }
  }

  const scheduledPeriod = periods.find((period) => isWithinEvaluationPeriod(date, period))
  if (scheduledPeriod) {
    return {
      allowed: true,
      mode: "create",
      period: scheduledPeriod,
    }
  }

  return {
    allowed: false,
    mode: "blocked",
    reason: "Fora do período de avaliação configurado.",
    period: null,
  }
}

export const calculateSuggestedEndDate = ({ startDate, durationDays }) => {
  const start = toDate(startDate)
  if (!start) return null
  const duration = Number(durationDays) > 0
    ? Number(durationDays)
    : DEFAULT_EVALUATION_DURATION_DAYS
  return addDays(start, duration - 1)
}

export const resolvePeriodDuration = ({ startDate, endDate }) => {
  const start = toDate(startDate)
  const end = toDate(endDate)
  if (!start || !end) return DEFAULT_EVALUATION_DURATION_DAYS
  return differenceInCalendarDays(end, start) + 1
}

export const resolvePeriodStatus = (period, referenceDate = new Date()) => {
  const now = toDate(referenceDate)
  const start = toDate(period?.startDate)
  const end = toDate(period?.endDate)
  if (!now || !start || !end) return period?.status || EVALUATION_PERIOD_STATUS.SCHEDULED

  if (isWithinInterval(now, { start, end })) {
    return EVALUATION_PERIOD_STATUS.ACTIVE
  }

  if (isAfter(now, end)) {
    return EVALUATION_PERIOD_STATUS.CLOSED
  }

  return period?.status || EVALUATION_PERIOD_STATUS.SCHEDULED
}
