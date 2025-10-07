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
    entries,
    objectiveId,
    topicId,
    topicKey,
    objective,
    topic,
    levels,
    evaluations,
    students,
    event,
  }) => {
    if (!Array.isArray(students) || students.length === 0) {
      toast.info("Nenhum aluno para avaliar.")
      return
    }

    const scheduleId = event?.scheduleId || event?.id || event?.meta?.scheduleId
    if (!scheduleId) {
      toast.error("Não foi possível identificar a turma selecionada.")
      return
    }

    const fallbackEntry = objectiveId
      ? {
        objectiveId,
        topicId,
        topicKey,
        objective,
        topic,
        evaluations,
      }
      : null

    const evaluationEntries = Array.isArray(entries) && entries.length
      ? entries
      : (fallbackEntry ? [fallbackEntry] : [])

    if (!evaluationEntries.length) {
      toast.info("Nenhuma avaliação selecionada para salvar.")
      return
    }

    const evaluationLevels = Array.isArray(levels) && levels.length ? levels : DEFAULT_EVALUATION_LEVELS
    const levelsById = buildEvaluationLevelsMap(evaluationLevels)

    const now = new Date()
    const evaluatedAtIso = now.toISOString()

    const evaluatorSnapshot = user
      ? {
        id: user.uid || user.id || null,
        name: user.displayName || user.name || user.email || "Instrutor",
      }
      : null

    const evaluationsPayload = []
    const enrollmentUpdates = new Map()

    evaluationEntries.forEach((entry) => {
      const entryObjectiveId = String(entry.objectiveId || entry.objective?.id || "")
      if (!entryObjectiveId) return

      const entryEvaluations = entry.evaluations || {}
      const entryTopicKey = entry.topicKey || entry.topicId || entry.topic?.key || "__default__"
      const entryTopicId = entry.topicId || entry.topic?.id || (entryTopicKey !== "__default__" ? entryTopicKey : null)

      const objectiveInfo = {
        id: entryObjectiveId,
        name: entry.objective?.name || "",
      }

      const topicInfo = entry.topic
        ? {
          id: entry.topic.id || entryTopicId,
          key: entry.topic.key || entryTopicKey,
          name: entry.topic.name || "",
        }
        : {
          id: entryTopicId,
          key: entryTopicKey,
          name: entry.topic?.name || entry.topicName || "",
        }

      students.forEach((student) => {
        if (!student?.id) return

        const levelIdRaw = entryEvaluations[student.id] ?? entryEvaluations[student.enrollmentId]
        const levelId = levelIdRaw ? String(levelIdRaw) : ""
        if (!levelId) return

        const enrollment = student.enrollment
        const enrollmentId = enrollment?.id || student.enrollmentId
        if (!enrollmentId) return

        const clientId = enrollment?.clientId || student.clientId || student.id

        const levelMeta = levelsById[levelId] || {}
        const levelLabel = levelMeta.label || ""
        const levelScore = typeof levelMeta.score === "number" ? levelMeta.score : null

        const topicRecord = {
          topicId: topicInfo.id || entryTopicId || entryTopicKey,
          topicKey: topicInfo.key || entryTopicKey,
          topicName: topicInfo.name || "",
          levelId,
          levelLabel,
          levelScore,
          evaluatedAt: evaluatedAtIso,
          evaluatedBy: evaluatorSnapshot?.id || null,
          evaluatorName: evaluatorSnapshot?.name || "",
        }

        const baseLastEvaluations = enrollmentUpdates.get(enrollmentId)
          || (enrollment?.lastEvaluations ? { ...enrollment.lastEvaluations } : {})
        const baseObjectiveEvaluations = baseLastEvaluations[objectiveInfo.id]
          ? { ...baseLastEvaluations[objectiveInfo.id] }
          : {}

        const nextObjectiveEvaluations = {
          ...baseObjectiveEvaluations,
          __meta: {
            objectiveId: objectiveInfo.id,
            objectiveName: objectiveInfo.name,
          },
          [entryTopicKey]: topicRecord,
        }

        const nextLastEvaluations = {
          ...baseLastEvaluations,
          [objectiveInfo.id]: nextObjectiveEvaluations,
        }

        enrollmentUpdates.set(enrollmentId, nextLastEvaluations)

        evaluationsPayload.push({
          academyId: enrollment?.academyId || event?.academyId || academyId || null,
          activityId: event?.activityId || enrollment?.scheduleSnapshot?.activityId || null,
          activityName: event?.activityName || event?.activitySnapshot?.name || "",
          scheduleId,
          enrollmentId,
          clientId,
          objectiveId: objectiveInfo.id,
          objective: objectiveInfo,
          topicId: entryTopicId,
          topicKey: entryTopicKey,
          topic: topicInfo,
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
      })
    })

    if (!evaluationsPayload.length) {
      toast.info("Nenhuma avaliação selecionada para salvar.")
      return
    }

    setSavingEvaluations(true)
    try {
      await createEvaluationsBatch({ evaluations: evaluationsPayload })
      await Promise.all(
        Array.from(enrollmentUpdates.entries()).map(([enrollmentId, lastEvaluations]) => (
          updateEnrollment({ id: enrollmentId, data: { lastEvaluations } })
        ))
      )

      setSelectedEvent((prev) => {
        if (!prev) return prev
        const prevScheduleId = prev.scheduleId || prev.id
        if (toKey(prevScheduleId) !== toKey(scheduleId)) return prev

        const updatedStudents = Array.isArray(prev.students)
          ? prev.students.map((student) => {
            const enrollmentId = student.enrollment?.id || student.enrollmentId
            if (!enrollmentId || !enrollmentUpdates.has(enrollmentId)) return student
            const lastEvaluations = enrollmentUpdates.get(enrollmentId)
            return {
              ...student,
              lastEvaluations,
              enrollment: {
                ...student.enrollment,
                lastEvaluations,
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
