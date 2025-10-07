// useGrade.js - Hook customizado para gerenciar estado da grade horária

import { useState, useEffect, useCallback } from "react"
import {
  calculateWeekDates,
  filterEventsByPeriod,
  formatWeekRange,
  formatDisplayDate,
  isDateToday
} from "../pages/Grade/grade.domain"
import staticEvents from "../data/EventsData"
import { toast } from "react-toastify"
import { useAuth, useEnrollments } from "../contexts"
import { createEvaluationsBatch } from "../modules/evaluations"
import { DEFAULT_EVALUATION_LEVELS, buildEvaluationLevelsMap } from "../constants/evaluationLevels"

const toKey = (value) => (value === null || value === undefined ? "" : String(value))
const toIsoString = (value) => {
  if (!value) return null
  if (value instanceof Date) return value.toISOString()
  if (typeof value?.toDate === "function") return value.toDate().toISOString()
  if (typeof value === "string") {
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString()
  }
  return String(value)
}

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
  const [isSavingEvaluations, setSavingEvaluations] = useState(false)

  const { user } = useAuth()
  const { academyId, updateEnrollment } = useEnrollments()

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

  const handleSaveEvaluations = useCallback(async ({
    objectiveId,
    topicId,
    objective,
    topic,
    levels,
    evaluations,
    students,
    event,
  }) => {
    if (!objectiveId) {
      toast.error("Selecione um objetivo para registrar as avaliações.")
      return
    }

    const scheduleId = event?.scheduleId || event?.id || event?.meta?.scheduleId
    if (!scheduleId) {
      toast.error("Não foi possível identificar a turma selecionada.")
      return
    }

    const topicKey = topicId || "__default__"
    const objectiveInfo = objectiveId
      ? {
        id: objectiveId,
        name: objective?.name || objective?.label || "",
      }
      : { id: null, name: "" }

    const topicInfo = topicId
      ? {
        id: topicId,
        key: topicKey,
        name: topic?.name || topic?.label || "",
      }
      : null

    const evaluationLevels = Array.isArray(levels) && levels.length > 0
      ? levels
      : DEFAULT_EVALUATION_LEVELS

    const levelsById = buildEvaluationLevelsMap(evaluationLevels)

    const resolveLevelMeta = (value) => levelsById[String(value)] || { label: "", score: null }
    const now = new Date()
    const evaluatedAtIso = now.toISOString()

    const evaluatorSnapshot = user
      ? {
        id: user.uid || user.id || null,
        name: user.displayName || user.name || user.email || "Instrutor",
      }
      : null

    const evaluationsPayload = []
    const enrollmentUpdates = []

    students.forEach((student) => {
      const levelId = evaluations?.[student.id]
      if (!levelId) return

      const enrollment = student.enrollment
      const enrollmentId = enrollment?.id || student.enrollmentId
      if (!enrollmentId) return

      const clientId = enrollment?.clientId || student.clientId

      const currentObjectiveEvaluations = enrollment?.lastEvaluations?.[objectiveId] || {}
      const previous = currentObjectiveEvaluations?.[topicKey] || {}
      const previousEvaluatedIso = toIsoString(previous?.evaluatedAt)

      const { label: levelLabel, score: levelScore } = resolveLevelMeta(levelId)

      const topicRecord = {
        topicId: topicInfo?.id || topicId || null,
        topicName: topicInfo?.name || "",
        levelId,
        levelLabel,
        levelScore,
        evaluatedAt: evaluatedAtIso,
        evaluatedBy: evaluatorSnapshot?.id || null,
        evaluatorName: evaluatorSnapshot?.name || "",
      }

      const nextObjectiveEvaluations = {
        ...currentObjectiveEvaluations,
        __meta: {
          objectiveId: objectiveInfo.id,
          objectiveName: objectiveInfo.name,
        },
        [topicKey]: topicRecord,
      }

      const nextLastEvaluations = {
        ...(enrollment?.lastEvaluations || {}),
        [objectiveId]: nextObjectiveEvaluations,
      }

      evaluationsPayload.push({
        academyId: enrollment?.academyId || event?.academyId || academyId || null,
        activityId: event?.activityId || enrollment?.scheduleSnapshot?.activityId || null,
        activityName: event?.activityName || event?.activitySnapshot?.name || "",
        scheduleId,
        enrollmentId,
        clientId,
        objectiveId,
        objective: {
          id: objectiveInfo.id,
          name: objectiveInfo.name,
        },
        topicId: topicId || null,
        topicKey,
        topic: topicInfo
          ? {
            id: topicInfo.id,
            key: topicInfo.key,
            name: topicInfo.name,
          }
          : null,
        levelId,
        levelLabel,
        levelScore,
        level: {
          id: levelId,
          label: levelLabel,
          score: levelScore,
        },
        evaluatedAt: now,
        evaluatorId: evaluatorSnapshot?.id || null,
        evaluatorName: evaluatorSnapshot?.name || "",
      })

      enrollmentUpdates.push({
        id: enrollmentId,
        data: { lastEvaluations: nextLastEvaluations },
      })
    })

    if (evaluationsPayload.length === 0) {
      toast.info("Nenhuma avaliação selecionada para salvar.")
      return
    }

    setSavingEvaluations(true)
    try {
      await createEvaluationsBatch({ evaluations: evaluationsPayload })
      await Promise.all(
        enrollmentUpdates.map(({ id, data }) => updateEnrollment({ id, data }))
      )

      setSelectedEvent((prev) => {
        if (!prev) return prev
        const prevScheduleId = prev.scheduleId || prev.id
        if (toKey(prevScheduleId) !== toKey(scheduleId)) return prev

        const updatedStudents = Array.isArray(prev.students)
          ? prev.students.map((student) => {
            const levelId = evaluations?.[student.id]
            if (!levelId) return student

            const enrollment = student.enrollment
            const enrollmentId = enrollment?.id || student.enrollmentId
            if (!enrollmentId) return student

            const { label: levelLabel, score: levelScore } = resolveLevelMeta(levelId)

            const currentObjectiveEvaluations = enrollment?.lastEvaluations?.[objectiveId] || {}

            const topicRecord = {
              topicId: topicInfo?.id || topicId || null,
              topicName: topicInfo?.name || "",
              levelId,
              levelLabel,
              levelScore,
              evaluatedAt: evaluatedAtIso,
              evaluatedBy: evaluatorSnapshot?.id || null,
              evaluatorName: evaluatorSnapshot?.name || "",
            }

            const nextObjectiveEvaluations = {
              ...currentObjectiveEvaluations,
              __meta: {
                objectiveId: objectiveInfo.id,
                objectiveName: objectiveInfo.name,
              },
              [topicKey]: topicRecord,
            }

            const nextLast = {
              ...(enrollment?.lastEvaluations || {}),
              [objectiveId]: nextObjectiveEvaluations,
            }

            return {
              ...student,
              lastEvaluations: nextLast,
              enrollment: {
                ...enrollment,
                lastEvaluations: nextLast,
              },
            }
          })
          : prev.students

        return {
          ...prev,
          students: updatedStudents,
        }
      })

      toast.success("Avaliações registradas com sucesso!")
      closeModal()
    } catch (error) {
      console.error("save evaluations", error)
      toast.error("Não foi possível salvar as avaliações. Tente novamente.")
    } finally {
      setSavingEvaluations(false)
    }
  }, [academyId, closeModal, updateEnrollment, user])

  return {
    // Estado
    currentDate,
    selectedEvent,
    isModalOpen,
    filteredEvents,
    activeFilter,
    weekDates,
    isSavingEvaluations,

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
