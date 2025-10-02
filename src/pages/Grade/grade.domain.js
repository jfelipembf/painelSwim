// grade.domain.js - Regras de negócio e cálculos da grade horária

// Calcular as datas da semana (segunda a domingo)
export const calculateWeekDates = (date) => {
  const startOfWeek = new Date(date)
  const day = startOfWeek.getDay()
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1) // Ajustar para segunda-feira
  startOfWeek.setDate(diff)

  const weekDates = []
  for (let i = 0; i < 7; i++) {
    const weekDate = new Date(startOfWeek)
    weekDate.setDate(startOfWeek.getDate() + i)
    weekDates.push(weekDate)
  }
  return weekDates
}

// Filtrar eventos por período do dia
export const filterEventsByPeriod = (events, activeFilter) => {
  if (activeFilter === "todos") return events

  return events.filter(event => {
    const hour = parseInt(event.slot.split(":")[0])
    switch (activeFilter) {
      case "manha":
        return hour >= 6 && hour < 12
      case "tarde":
        return hour >= 12 && hour < 18
      case "noite":
        return hour >= 18 && hour <= 22
      default:
        return true
    }
  })
}

// Obter eventos de um dia e horário específico
export const getEventsForSlot = (events, dayIndex, timeSlot) => {
  return events.filter(event =>
    event.dayIndex === dayIndex && event.slot === timeSlot
  )
}

// Formatar range da semana
export const formatWeekRange = (weekDates, formatDateFn) => {
  return `Semana de ${formatDateFn(weekDates[0])} a ${formatDateFn(weekDates[6])}`
}

// Verificar se uma data é hoje
export const isDateToday = (date) => {
  const today = new Date()
  return date.toDateString() === today.toDateString()
}

// Formatar data para exibição
export const formatDisplayDate = (date) => {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit'
  })
}
