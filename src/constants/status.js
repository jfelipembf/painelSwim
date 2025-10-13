// Status genéricos para uso em todo o sistema
export const STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  BLOCKED: "blocked",
  CANCELED: "canceled",
}

export const STATUS_OPTIONS = [
  { value: STATUS.ACTIVE, label: "Ativo" },
  { value: STATUS.INACTIVE, label: "Inativo" },
  { value: STATUS.BLOCKED, label: "Bloqueado" },
  { value: STATUS.CANCELED, label: "Cancelado" },
]

export const STATUS_LABELS = {
  [STATUS.ACTIVE]: "Ativo",
  [STATUS.INACTIVE]: "Inativo",
  [STATUS.BLOCKED]: "Bloqueado",
  [STATUS.CANCELED]: "Cancelado",
}

