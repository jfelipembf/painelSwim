import { useState, useMemo } from "react"

/**
 * Hook para gerenciar navegação de semanas
 */
export const useWeekNavigation = () => {
  const [selectedWeek, setSelectedWeek] = useState(new Date())

  const handlePreviousWeek = () => {
    const newDate = new Date(selectedWeek)
    newDate.setDate(newDate.getDate() - 7)
    setSelectedWeek(newDate)
  }

  const handleNextWeek = () => {
    const newDate = new Date(selectedWeek)
    newDate.setDate(newDate.getDate() + 7)
    setSelectedWeek(newDate)
  }

  const handleToday = () => {
    setSelectedWeek(new Date())
  }

  const weekDates = useMemo(() => {
    const start = getStartOfWeek(selectedWeek)
    const dates = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(start)
      date.setDate(date.getDate() + i)
      dates.push(date)
    }
    return dates
  }, [selectedWeek])

  const weekRange = useMemo(() => {
    return formatDateRange(weekDates[0], weekDates[6])
  }, [weekDates])

  return {
    selectedWeek,
    weekDates,
    weekRange,
    handlePreviousWeek,
    handleNextWeek,
    handleToday,
  }
}

// Helper functions
const getStartOfWeek = date => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.setDate(diff))
}

const formatDateRange = (start, end) => {
  const startStr = start.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
  const endStr = end.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
  return `${startStr} - ${endStr}`
}
