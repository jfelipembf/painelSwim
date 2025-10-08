export const TASKS_COLLECTION = "tasks"

export const TASK_STATUSES = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELED: "canceled",
}

export const TASK_STATUS_LABELS = {
  [TASK_STATUSES.OPEN]: "Aberta",
  [TASK_STATUSES.IN_PROGRESS]: "Em andamento",
  [TASK_STATUSES.COMPLETED]: "Concluída",
  [TASK_STATUSES.CANCELED]: "Cancelada",
}

export const TASK_PRIORITIES = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
}

export const TASK_PRIORITY_LABELS = {
  [TASK_PRIORITIES.LOW]: "Baixa",
  [TASK_PRIORITIES.MEDIUM]: "Média",
  [TASK_PRIORITIES.HIGH]: "Alta",
  [TASK_PRIORITIES.CRITICAL]: "Crítica",
}

export const TASK_PRIORITY_BADGES = {
  [TASK_PRIORITIES.LOW]: "success",
  [TASK_PRIORITIES.MEDIUM]: "info",
  [TASK_PRIORITIES.HIGH]: "warning",
  [TASK_PRIORITIES.CRITICAL]: "danger",
}

export const TASK_STATUS_OPTIONS = Object.entries(TASK_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export const TASK_PRIORITY_OPTIONS = Object.entries(TASK_PRIORITY_LABELS).map(([value, label]) => ({
  value,
  label,
}))
