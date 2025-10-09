// useGrade.js - Hook customizado para gerenciar estado da grade horária

import { useState, useEffect, useCallback } from "react"
import {
  calculateWeekDates,
  filterEventsByPeriod,
  formatWeekRange,
  formatDisplayDate,
  isDateToday,
} from "../pages/Grade/grade.domain"
import staticEvents from "../data/EventsData"
import { toast } from "react-toastify"
import { useAuth, useEnrollments, useEvaluationPeriods } from "../contexts"
import { createEvaluationsBatch } from "../modules/evaluations"
import {
  DEFAULT_EVALUATION_LEVELS,
  buildEvaluationLevelsMap,
} from "../constants/evaluationLevels"

const toKey = (value) => (value === null || value === undefined ? "" : String(value))

export const useGrade = ({ initialDate, initialFilter = "todos", events, onEventsChange } = {}) => {
  // Estado da grade
  const [currentDate, setCurrentDate] = useState(() => initialDate || new Date())
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filteredEvents, setFilteredEvents] = useState([])
  const [eventSource, setEventSource] = useState(() => (Array.isArray(events) ? events : staticEvents))
  const [activeFilter, setActiveFilter] = useState(initialFilter)
  const [isSavingEvaluations, setSavingEvaluations] = useState(false)

  const { user } = useAuth()
  const { academyId } = useEnrollments()
  const { activePeriod } = useEvaluationPeriods()

  // Datas da semana atual
  const weekDates = calculateWeekDates(currentDate)

  // Filtra eventos conforme filtro ativo
  useEffect(() => {
    const sourceEvents = Array.isArray(eventSource) ? eventSource : staticEvents

    // Caso futuramente queira filtrar por semana, coloque aqui a lógica com weekDates/currentDate
    const weekEvents = sourceEvents.filter(() => true)

    const filtered = filterEventsByPeriod(weekEvents, activeFilter)
    setFilteredEvents(filtered)

    if (onEventsChange) onEventsChange(filtered)
  }, [eventSource, activeFilter, onEventsChange])

  // Atualiza fonte externa de eventos quando "events" prop mudar
  useEffect(() => {
    if (Array.isArray(events)) setEventSource(events)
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

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setSelectedEvent(null)
  }, [])

  // Utilitários de leitura
  const getEventsForSlot = (dayIndex, timeSlot) =>
    filteredEvents.filter((event) => event.dayIndex === dayIndex && event.slot === timeSlot)

  const formatDate = (date) => formatDisplayDate(date)
  const isToday = (date) => isDateToday(date)
  const getWeekRangeText = () => formatWeekRange(weekDates, formatDate)
  /**
   * Salva avaliações em lote.
   * Aceita o formato com "entries" (vindo do modal) ou um fallback (objectiveId/topicId/... + evaluations).
   */
  const handleSaveEvaluations = useCallback(
    async ({
      scheduleId,
      students = [],
      objectiveId,
      topicId,
      topicKey,
      objective,
      topic,
      levels,
      evaluations,
      entries,
      event,
      evaluationPeriod,
    }) => {
      if (!Array.isArray(students) || students.length === 0) {
        toast.info("Nenhum aluno para avaliar.")
        return
      }

      const resolvedScheduleId =
        scheduleId || event?.scheduleId || event?.id || event?.meta?.scheduleId
      if (!resolvedScheduleId) {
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
        : fallbackEntry
        ? [fallbackEntry]
        : []

      if (!evaluationEntries.length) {
        toast.info("Nenhuma avaliação selecionada para salvar.")
        return
      }

      const evaluationLevels =
        Array.isArray(levels) && levels.length ? levels : DEFAULT_EVALUATION_LEVELS
      const levelsById = buildEvaluationLevelsMap(evaluationLevels)

      const now = new Date()
      const evaluatedAtIso = now.toISOString()

      const evaluatorSnapshot = user
        ? {
            id: user.uid || user.id || null,
            name: user.displayName || user.name || user.email || "Instrutor",
          }
        : null

      // Agrupadores e cache de últimas avaliações por enrollment
      const aggregatedEvaluations = new Map() // enrollmentId -> objeto agregado para payload
      const enrollmentUpdates = new Map() // enrollmentId -> lastEvaluations atualizado

      const currentPeriod = evaluationPeriod || activePeriod || null

      // Agrega os dados de "entries" por matrícula (enrollment)
      evaluationEntries.forEach((entry) => {
        const entryObjectiveId = String(entry.objectiveId || entry.objective?.id || "")
        if (!entryObjectiveId) return

        const entryEvaluations = entry.evaluations || {}
        const rawTopicKey = entry.topicKey || entry.topicId || entry.topic?.key || "__default__"
        const entryTopicKey = toKey(rawTopicKey || "__default__") || "__default__"
        const entryTopicId = entry.topicId || entry.topic?.id
        const entryTopicIdStr =
          entryTopicId !== undefined && entryTopicId !== null
            ? toKey(entryTopicId)
            : entryTopicKey !== "__default__"
            ? entryTopicKey
            : null

        const objectiveInfo = {
          id: entryObjectiveId,
          name: entry.objective?.name || "",
        }

        const topicInfo = entry.topic
          ? {
              id: entry.topic.id || entryTopicIdStr,
              key: entry.topic.key || entryTopicKey,
              name: entry.topic.name || "",
            }
          : {
              id: entryTopicIdStr,
              key: entryTopicKey,
              name: entry.topic?.name || entry.topicName || "",
            }

        students.forEach((student) => {
          if (!student?.id) return

          const levelIdRaw =
            entryEvaluations[student.id] ?? entryEvaluations[student.enrollmentId]
          const levelId = levelIdRaw ? String(levelIdRaw) : ""
          if (!levelId) return

          const enrollment = student.enrollment
          const enrollmentId = enrollment?.id || student.enrollmentId
          if (!enrollmentId) return

          const clientId = enrollment?.clientId || student.clientId || student.id

          const levelMeta = levelsById[levelId] || {}
          const levelLabel = levelMeta.label || ""
          const levelScore = typeof levelMeta.score === "number" ? levelMeta.score : 0
          const resolvedLevelLabel = levelLabel || (levelScore === 0 ? "Não avaliado" : "")

          // Registro do tópico para lastEvaluations
          const topicRecord = {
            topicId: topicInfo.id || entryTopicId || entryTopicKey,
            topicKey: topicInfo.key || entryTopicKey,
            topicName: topicInfo.name || "",
            levelId,
            levelLabel: resolvedLevelLabel,
            levelScore,
            evaluatedAt: evaluatedAtIso,
            evaluatedBy: evaluatorSnapshot?.id || null,
            evaluatorName: evaluatorSnapshot?.name || "",
          }

          // Atualiza lastEvaluations para a matrícula
          const baseLastEvaluations =
            enrollmentUpdates.get(enrollmentId) ||
            (enrollment?.lastEvaluations ? { ...enrollment.lastEvaluations } : {})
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

          // Agregação para gerar payload a ser enviado ao backend
          const evaluationKey = enrollmentId
          if (!aggregatedEvaluations.has(evaluationKey)) {
            const studentStage = student.stage || student.level || null

            aggregatedEvaluations.set(evaluationKey, {
              academyId: enrollment?.academyId || event?.academyId || academyId || null,
              activityId: event?.activityId || enrollment?.scheduleSnapshot?.activityId || null,
              activityName: event?.activityName || event?.activitySnapshot?.name || "",
              scheduleId: resolvedScheduleId,
              enrollmentId,
              clientId,
              studentId: student.id || null,
              studentName: student.name || student.fullName || student.studentName || "",
              student: {
                id: student.id || null,
                name: student.name || student.fullName || student.studentName || "",
                ...(studentStage ? { stage: studentStage } : {}),
              },
              studentSnapshot: student ? { ...student } : null,
              enrollmentSnapshot: enrollment ? { ...enrollment } : null,
              evaluatedAt: now, // manter Date; converteremos para ISO no payload
              evaluatorId: evaluatorSnapshot?.id || null,
              evaluatorName: evaluatorSnapshot?.name || "",
              evaluator: evaluatorSnapshot
                ? { id: evaluatorSnapshot.id || null, name: evaluatorSnapshot.name || "" }
                : null,
              evaluationPeriodId: currentPeriod?.id || null,
              evaluationPeriodStart: currentPeriod?.startDate || null,
              evaluationPeriodEnd: currentPeriod?.endDate || null,
              objectivesMap: new Map(), // objectiveId -> { id, name, topicsMap }
            })
          }

          const aggregatedEntry = aggregatedEvaluations.get(evaluationKey)

          if (!aggregatedEntry.objectivesMap.has(objectiveInfo.id)) {
            aggregatedEntry.objectivesMap.set(objectiveInfo.id, {
              id: objectiveInfo.id,
              name: objectiveInfo.name || "",
              topicsMap: new Map(), // topicKey -> topicEntry
            })
          }

          const objectiveEntry = aggregatedEntry.objectivesMap.get(objectiveInfo.id)
          if (!objectiveEntry.name) objectiveEntry.name = objectiveInfo.name || ""

          const topicEntry = {
            id: entryTopicIdStr || entryTopicKey,
            key: entryTopicKey,
            name: topicInfo.name || "",
            result: {
              label: resolvedLevelLabel,
              value: levelScore,
            },
          }

          objectiveEntry.topicsMap.set(entryTopicKey, topicEntry)
        })
      })

      // Converte estrutura agregada para o payload final
      const evaluationsPayload = Array.from(aggregatedEvaluations.values()).map((entry) => {
        const objectives = Array.from(entry.objectivesMap.values()).map((objective) => ({
          id: objective.id,
          name: objective.name,
          topics: Array.from(objective.topicsMap.values()).map((topic) => ({
            id: topic.id ? toKey(topic.id) : "",
            key: toKey(topic.key),
            name: topic.name,
            result: {
              label: topic.result?.label || "",
              value: typeof topic.result?.value === "number" ? topic.result.value : 0,
            },
          })),
        }))

        return {
          academyId: entry.academyId || null,
          activityId: entry.activityId || null,
          activityName: entry.activityName || "",
          scheduleId: entry.scheduleId,
          enrollmentId: entry.enrollmentId,
          clientId: entry.clientId,
          studentId: entry.studentId,
          studentName: entry.studentName,
          student: entry.student,
          evaluatedAt: entry.evaluatedAt?.toISOString
            ? entry.evaluatedAt.toISOString()
            : evaluatedAtIso,
          evaluatorId: entry.evaluatorId,
          evaluatorName: entry.evaluatorName,
          evaluator: entry.evaluator,
          evaluationPeriodId: entry.evaluationPeriodId,
          evaluationPeriodStart: entry.evaluationPeriodStart,
          evaluationPeriodEnd: entry.evaluationPeriodEnd,
          objectives,
          isLatest: true,
          studentSnapshot: entry.studentSnapshot || null,
          enrollmentSnapshot: entry.enrollmentSnapshot || null,
        }
      })

      if (!evaluationsPayload.length) {
        toast.info("Nenhuma avaliação selecionada para salvar.")
        return
      }

      setSavingEvaluations(true)
      try {
        await createEvaluationsBatch({ evaluations: evaluationsPayload })

        // Atualiza o evento selecionado com as últimas avaliações salvas (otimista)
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
        return { evaluationsPayload }
      } catch (error) {
        console.error("save evaluations", error)
        toast.error("Não foi possível salvar as avaliações. Tente novamente.")
      } finally {
        setSavingEvaluations(false)
      }
    },
    [academyId, activePeriod, user]
  )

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

    // Controle externo
    setEventSource,
    setCurrentDate,
  }
}
