export const KANBAN_COLUMNS_COLLECTION = "kanbanColumns"
export const KANBAN_CARDS_COLLECTION = "kanbanCards"

export const KANBAN_STATUS = {
  PENDING: "Pendente",
  COMPLETE: "Completo"
}

export const KANBAN_STATUS_COLORS = {
  [KANBAN_STATUS.PENDING]: "warning",
  [KANBAN_STATUS.COMPLETE]: "success"
}

export const DEFAULT_COLUMN = {
  name: "Nova Coluna",
  order: 0
}
