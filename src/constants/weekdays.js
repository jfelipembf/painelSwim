// Constantes relacionadas aos dias da semana
export const filters = [
  { id: "todos", label: "Todos" },
  { id: "manha", label: "Manhã" },
  { id: "tarde", label: "Tarde" },
  { id: "noite", label: "Noite" },
]

export const dayLabels = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SAB"]

// Constantes para os dias da semana (usando dayLabels)
export const WEEK_DAYS = [
  { index: 0, name: "Domingo", short: dayLabels[0] },
  { index: 1, name: "Segunda", short: dayLabels[1] },
  { index: 2, name: "Terça", short: dayLabels[2] },
  { index: 3, name: "Quarta", short: dayLabels[3] },
  { index: 4, name: "Quinta", short: dayLabels[4] },
  { index: 5, name: "Sexta", short: dayLabels[5] },
  { index: 6, name: "Sábado", short: dayLabels[6] }
]

export const timeSlots = [
  "06:15",
  "07:00",
  "07:45",
  "08:30",
  "09:15",
  "10:00",
  "10:45",
  "11:30",
  "12:15",
  "13:00",
  "13:45",
  "14:30",
  "15:15",
  "16:00",
  "16:45",
  "17:30",
  "18:15",
  "19:00",
  "19:45",
  "20:30",
  "21:15",
  "22:00",
]

const weekdays = {
  filters,
  dayLabels,
  WEEK_DAYS,
  timeSlots,
}

export default weekdays
