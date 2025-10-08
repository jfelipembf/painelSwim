import {
  createEvaluationPeriodDoc,
  listEvaluationPeriods,
  updateEvaluationPeriodDoc,
  getEvaluationPeriodDoc,
  listenEvaluationPeriods,
} from "./evaluationPeriods.db"
import { mapEvaluationPeriod, mapEvaluationPeriods } from "./evaluationPeriods.transform"
import { ensureEvaluationPeriodPayload } from "./evaluationPeriods.domain"
import {
  DEFAULT_EVALUATION_DURATION_DAYS,
  DEFAULT_EVALUATION_FREQUENCY_DAYS,
  EVALUATION_PERIOD_STATUS,
} from "./evaluationPeriods.types"

export const listEvaluationPeriodsSummary = async ({ academyId, status, limit = 20 }) => {
  const raw = await listEvaluationPeriods({ academyId, status, limitResults: limit })
  return mapEvaluationPeriods(raw)
}

export const subscribeEvaluationPeriods = ({ academyId, status, limit = 20, onData, onError }) =>
  listenEvaluationPeriods({
    academyId,
    status,
    limitResults: limit,
    onData: (items) => {
      if (onData) onData(mapEvaluationPeriods(items))
    },
    onError,
  })

export const getEvaluationPeriod = async (id) => {
  const raw = await getEvaluationPeriodDoc(id)
  return mapEvaluationPeriod(raw)
}

export const createEvaluationPeriod = async ({ academyId, startDate, endDate, durationDays = DEFAULT_EVALUATION_DURATION_DAYS, frequencyDays = DEFAULT_EVALUATION_FREQUENCY_DAYS }) => {
  const payload = ensureEvaluationPeriodPayload({
    academyId,
    startDate,
    endDate,
    durationDays,
    frequencyDays,
    status: EVALUATION_PERIOD_STATUS.SCHEDULED,
  })

  const id = await createEvaluationPeriodDoc({ data: payload })
  return mapEvaluationPeriod({ id, ...payload })
}

export const activateEvaluationPeriod = async ({ id }) => {
  await updateEvaluationPeriodDoc({
    id,
    data: {
      status: EVALUATION_PERIOD_STATUS.ACTIVE,
      activatedAt: new Date().toISOString(),
    },
  })
  return getEvaluationPeriod(id)
}

export const closeEvaluationPeriod = async ({ id }) => {
  await updateEvaluationPeriodDoc({
    id,
    data: {
      status: EVALUATION_PERIOD_STATUS.CLOSED,
      closedAt: new Date().toISOString(),
    },
  })
  return getEvaluationPeriod(id)
}

export const updateEvaluationPeriodStats = async ({ id, stats }) => {
  await updateEvaluationPeriodDoc({ id, data: { stats } })
  return getEvaluationPeriod(id)
}

export const updateEvaluationPeriod = async ({ id, data }) => {
  const payload = { ...data }
  if (data.startDate || data.endDate || data.frequencyDays || data.durationDays) {
    const safePayload = ensureEvaluationPeriodPayload({
      academyId: data.academyId,
      startDate: data.startDate,
      endDate: data.endDate,
      durationDays: data.durationDays,
      frequencyDays: data.frequencyDays,
      status: data.status || undefined,
    })
    Object.assign(payload, safePayload)
  }

  await updateEvaluationPeriodDoc({ id, data: payload })
  return getEvaluationPeriod(id)
}
