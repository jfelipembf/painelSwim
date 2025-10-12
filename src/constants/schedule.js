// Constantes para a grade de horários

export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] // Domingo a Sábado

export const DEFAULT_TIME_RANGE = {
  start: 6,  // 6h
  end: 20,   // 20h
}

// Helper para formatar hora
export const formatHour = hour => {
  return `${String(hour).padStart(2, "0")}:00`
}

// Helper para verificar se é hoje
export const isToday = date => {
  return date.toDateString() === new Date().toDateString()
}
