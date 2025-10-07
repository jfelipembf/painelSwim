// useGrade.js - Hook customizado para gerenciar estado da grade horária

import { useState, useEffect } from "react"
import {
  calculateWeekDates,
  filterEventsByPeriod,
  formatWeekRange,
  formatDisplayDate,
  isDateToday
} from "../pages/Grade/grade.domain"
import staticEvents from "../data/EventsData"

export const useGrade = ({ initialDate, initialFilter = "todos", events, onEventsChange } = {}) => {
  // Estado da grade
  const [currentDate, setCurrentDate] = useState(() => initialDate || new Date())
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filteredEvents, setFilteredEvents] = useState([])
  const [eventSource, setEventSource] = useState(() => (
    Array.isArray(events) ? events : staticEvents
  ))
  const [activeFilter, setActiveFilter] = useState(initialFilter)

  // Calcular datas da semana
  const weekDates = calculateWeekDates(currentDate)

  // Filtrar eventos baseado no filtro ativo
  useEffect(() => {
    const sourceEvents = Array.isArray(eventSource) ? eventSource : staticEvents
    let weekEvents = sourceEvents.filter(event => true)

    // Aplicar filtro de período
    const filtered = filterEventsByPeriod(weekEvents, activeFilter)
    setFilteredEvents(filtered)

    if (onEventsChange) {
      onEventsChange(filtered)
    }
  }, [eventSource, activeFilter, onEventsChange])

  useEffect(() => {
    if (Array.isArray(events)) {
      setEventSource(events)
    }
  }, [events])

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
    getWeekRangeText,

    // Controle de eventos externos
    setEventSource,
    setCurrentDate,
  }
}
