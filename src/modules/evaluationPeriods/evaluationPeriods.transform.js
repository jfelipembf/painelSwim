import {
  DEFAULT_EVALUATION_DURATION_DAYS,
  DEFAULT_EVALUATION_FREQUENCY_DAYS,
  EVALUATION_PERIOD_STATUS,
  EVALUATION_PERIOD_STATUS_LABELS,
} from "./evaluationPeriods.types"
import { resolvePeriodStatus } from "./evaluationPeriods.domain"

const parseDate = (value) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date?.getTime()) ? null : date
}

const resolveStatusFlags = (status) => ({
  isScheduled: status === EVALUATION_PERIOD_STATUS.SCHEDULED,
  isActive: status === EVALUATION_PERIOD_STATUS.ACTIVE,
  isClosed: status === EVALUATION_PERIOD_STATUS.CLOSED,
})

const normalizeStats = (stats) => {
  if (stats && typeof stats === "object") {
    const evaluated = Number(stats.evaluatedCount) || 0
    const pending = Number(stats.pendingCount) || 0
    return {
      evaluatedCount: evaluated,
      pendingCount: pending,
      total: evaluated + pending,
    }
  }

  return {
    evaluatedCount: 0,
    pendingCount: 0,
    total: 0,
  }
}

export const mapEvaluationPeriod = (doc) => {
  if (!doc) return null

  const status = resolvePeriodStatus(doc)

  return {
    id: doc.id,
    academyId: doc.academyId || null,
    startDate: doc.startDate || null,
    endDate: doc.endDate || null,
    durationDays: Number(doc.durationDays) || DEFAULT_EVALUATION_DURATION_DAYS,
    frequencyDays: Number(doc.frequencyDays) || DEFAULT_EVALUATION_FREQUENCY_DAYS,
    status,
    statusLabel: EVALUATION_PERIOD_STATUS_LABELS[status] || "",
    flags: resolveStatusFlags(status),
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
    closedAt: doc.closedAt || null,
    stats: normalizeStats(doc.stats),
    parsed: {
      startDate: parseDate(doc.startDate),
      endDate: parseDate(doc.endDate),
      createdAt: parseDate(doc.createdAt),
      updatedAt: parseDate(doc.updatedAt),
      closedAt: parseDate(doc.closedAt),
    },
  }
}

export const mapEvaluationPeriods = (docs = []) => docs.map(mapEvaluationPeriod).filter(Boolean)
