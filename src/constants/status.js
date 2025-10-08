export const STATUS = {
  ACTIVE: "ativo",
  INACTIVE: "inativo",
  PAUSED: "pausado",
}

export const STATUS_LABELS = {
  [STATUS.ACTIVE]: "Ativo",
  [STATUS.INACTIVE]: "Inativo",
  [STATUS.PAUSED]: "Pausado",
}

export const STATUS_BADGE_VARIANTS = {
  [STATUS.ACTIVE]: "success",
  [STATUS.INACTIVE]: "secondary",
  [STATUS.PAUSED]: "warning",
}

export const STATUS_OPTIONS = [
  { value: STATUS.ACTIVE, label: STATUS_LABELS[STATUS.ACTIVE] },
  { value: STATUS.INACTIVE, label: STATUS_LABELS[STATUS.INACTIVE] },
  { value: STATUS.PAUSED, label: STATUS_LABELS[STATUS.PAUSED] },
]
