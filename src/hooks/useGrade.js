// useGrade.js - Hook customizado para gerenciar estado da grade horária

import { useState, useEffect } from "react"
import {
  calculateWeekDates,
  filterEventsByPeriod,
  formatWeekRange,
  formatDisplayDate,
  isDateToday
} from "../pages/Grade/grade.domain"
import events from "../data/EventsData"

export const useGrade = () => {
  // Estado da grade
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filteredEvents, setFilteredEvents] = useState([])
  const [activeFilter, setActiveFilter] = useState("todos")

  // Calcular datas da semana
  const weekDates = calculateWeekDates(currentDate)

  // Filtrar eventos baseado no filtro ativo
  useEffect(() => {
    let weekEvents = events.filter(event => {
      // Por enquanto, mostrar todos os eventos
      // Futuramente pode filtrar por semana específica
      return true
    })

    // Aplicar filtro de período
    const filtered = filterEventsByPeriod(weekEvents, activeFilter)
    setFilteredEvents(filtered)
  }, [currentDate, activeFilter])

  // Navegação entre semanas
  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() - 7)
    setCurrentDate(newDate)
  }

  const goToNextWeek = () => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + 7)
    setCurrentDate(newDate)
  }

  // Gerenciamento do modal
  const openEventModal = (event) => {
    setSelectedEvent(event)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedEvent(null)
  }

  // Utilitários
  const getEventsForSlot = (dayIndex, timeSlot) => {
    return filteredEvents.filter(event =>
      event.dayIndex === dayIndex && event.slot === timeSlot
    )
  }

  const formatDate = (date) => formatDisplayDate(date)

  const isToday = (date) => isDateToday(date)

  const getWeekRangeText = () => formatWeekRange(weekDates, formatDate)

  // Handlers para salvar avaliações
  const handleSaveEvaluations = (evaluationData) => {
    console.log('Avaliações salvas:', evaluationData)
    // Aqui seria a lógica para salvar as avaliações
    closeModal()
  }

  return {
    // Estado
    currentDate,
    selectedEvent,
    isModalOpen,
    filteredEvents,
    activeFilter,
    weekDates,

    // Ações
    setActiveFilter,
    goToPreviousWeek,
    goToNextWeek,
    openEventModal,
    closeModal,
    handleSaveEvaluations,

    // Utilitários
    getEventsForSlot,
    formatDate,
    isToday,
    getWeekRangeText
  }
}
