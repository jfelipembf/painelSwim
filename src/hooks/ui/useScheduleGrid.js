import { useMemo } from "react"

/**
 * Hook para gerenciar a lógica da grade de horários
 */
export const useScheduleGrid = (allSessions, selectedWeek) => {
  // Filtrar sessões da semana selecionada
  const sessions = useMemo(() => {
    const startOfWeek = getStartOfWeek(selectedWeek)
    const endOfWeek = getEndOfWeek(selectedWeek)
    const startStr = formatDate(startOfWeek)
    const endStr = formatDate(endOfWeek)

    return allSessions.filter(session => {
      return session.activityDate >= startStr && session.activityDate <= endStr && session.active
    })
  }, [allSessions, selectedWeek])

  // Calcular range de horários baseado nas sessões
  const timeRange = useMemo(() => {
    if (sessions.length === 0) {
      return { start: 6, end: 20 } // Padrão: 6h às 20h
    }

    let minHour = 6
    let maxHour = 20

    sessions.forEach(session => {
      const startHour = parseInt(session.startTime.split(":")[0])
      const endHour = parseInt(session.endTime.split(":")[0])

      if (startHour < minHour) minHour = startHour
      if (endHour > maxHour) maxHour = endHour + 1 // +1 para incluir a hora final
    })

    return { start: minHour, end: maxHour }
  }, [sessions])

  // Gerar array de horas
  const hours = useMemo(() => {
    const hoursArray = []
    for (let i = timeRange.start; i < timeRange.end; i++) {
      hoursArray.push(i)
    }
    return hoursArray
  }, [timeRange])

  // Agrupar sessões por dia da semana
  const sessionsByDay = useMemo(() => {
    const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6]
    const grouped = {}
    WEEKDAYS.forEach(day => {
      grouped[day] = []
    })

    sessions.forEach(session => {
      const date = new Date(session.activityDate + "T00:00:00")
      const weekday = date.getDay()
      grouped[weekday].push(session)
    })

    // Ordenar por horário de início
    Object.keys(grouped).forEach(day => {
      grouped[day].sort((a, b) => {
        const timeA = a.startTime.replace(":", "")
        const timeB = b.startTime.replace(":", "")
        return timeA - timeB
      })
    })

    return grouped
  }, [sessions])

  return {
    sessions,
    timeRange,
    hours,
    sessionsByDay,
  }
}

// Helper functions
const getStartOfWeek = date => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.setDate(diff))
}

const getEndOfWeek = date => {
  const start = getStartOfWeek(date)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  return end
}

const formatDate = date => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}
