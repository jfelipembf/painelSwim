import { useCallback, useEffect, useMemo, useState } from "react"

import { useActivities, useEvaluationPeriods } from "../../../contexts"
import { useEvaluationsData } from "../../../modules/evaluations"
import {
  cloneLastEvaluations,
  DEFAULT_LEVEL_ID,
  findLevelIdByScoreFactory,
  mergeObjectiveBuckets,
  normalizeObjectives,
  shallowEqualMaps,
  stripMetaKeys,
  summarizeObjectiveTopics,
  toStr,
} from "./eventModal.helpers"

const resolveActivityContext = (event, activities) => {
  const activityId = event?.activityId
    || event?.activitySnapshot?.id
    || event?.scheduleSnapshot?.activityId
  if (!activityId || !Array.isArray(activities)) return null
  return activities.find((item) => String(item.id) === String(activityId)) || null
}

const buildObjectives = (event, activityFromContext) => {
  const fromEvent = normalizeObjectives(event?.objectives ?? event?.activityObjectives ?? [])
  const fromSnapshot = normalizeObjectives(event?.activitySnapshot?.objectives ?? event?.scheduleSnapshot?.activityObjectives ?? [])
  const fromContext = normalizeObjectives(activityFromContext?.objectives ?? [])
  return mergeObjectiveBuckets(fromEvent, fromSnapshot, fromContext)
}

const buildStudents = (event) => (
  (event?.students || []).map((student, idx) => ({
    id: toStr(student.id || student.studentId || student.enrollmentId || idx),
    enrollmentId: toStr(student.enrollmentId || student.enrollment?.id || student.id || idx),
    name: student.name || student.studentName || student.fullName || "Aluno",
    stage: student.stage || student.level || "",
    avatar: student.avatar || student.photoUrl || "",
    lastEvaluations: student.lastEvaluations || {},
    enrollment: student.enrollment || null,
  }))
)

const resolveScheduleId = (event) => (
  event?.scheduleId
    || event?.id
    || event?.meta?.scheduleId
    || null
)

export const useEventEvaluationState = ({ event, isOpen, dynamicEvaluationLevels, enableDebug = false }) => {
  const { activities } = useActivities()
  const { checkEvaluationAccess, nextPeriod } = useEvaluationPeriods()

  const [selectedObjective, setSelectedObjective] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("")
  const [evaluations, setEvaluations] = useState({})
  const [draftEvaluations, setDraftEvaluations] = useState({})
  const [evaluationAccess, setEvaluationAccess] = useState({ allowed: true, mode: "update", period: null, reason: "" })

  const activityFromContext = useMemo(
    () => resolveActivityContext(event, activities),
    [activities, event]
  )

  const objectives = useMemo(
    () => buildObjectives(event, activityFromContext),
    [event, activityFromContext]
  )

  const students = useMemo(
    () => buildStudents(event),
    [event]
  )

  const studentEnrollmentMap = useMemo(() => (
    students.reduce((acc, student) => {
      const studentId = student?.id
      if (!studentId) return acc
      const enrollmentId = student?.enrollmentId ? toStr(student.enrollmentId) : null
      acc[studentId] = enrollmentId
      return acc
    }, {})
  ), [students])

  const scheduleId = useMemo(() => resolveScheduleId(event), [event])

  const evaluationsParams = useMemo(() => (
    isOpen && scheduleId
      ? { scheduleId }
      : {}
  ), [isOpen, scheduleId])

  const { evaluations: scheduleEvaluations } = useEvaluationsData(evaluationsParams)

  const scheduleLatestByStudent = useMemo(() => {
    const map = new Map()

    scheduleEvaluations.forEach((evaluation) => {
      const studentKey = toStr(evaluation.studentId || evaluation.clientId)
      const enrollmentKey = toStr(evaluation.enrollmentId)
      const objectiveId = toStr(evaluation.objectiveId)
      if (!objectiveId) return
      const topicKey = toStr(evaluation.topic?.key || evaluation.topicKey || evaluation.topicId || "__default__")

      const keyCandidates = new Set()
      if (studentKey) keyCandidates.add(studentKey)
      if (enrollmentKey) keyCandidates.add(enrollmentKey)
      if (keyCandidates.size === 0) return

      const levelScore = typeof evaluation.level?.value === "number"
        ? evaluation.level.value
        : (typeof evaluation.level?.score === "number"
          ? evaluation.level.score
          : (typeof evaluation.levelScore === "number" ? evaluation.levelScore : 0))

      const levelLabel = evaluation.level?.label
        || evaluation.levelLabel
        || (levelScore === 0 ? "Não avaliado" : "")

      const snapshot = {
        topicId: evaluation.topic?.id || evaluation.topicId || topicKey,
        topicKey,
        topicName: evaluation.topic?.name || "",
        levelId: evaluation.level?.id || evaluation.levelId || null,
        levelLabel,
        levelScore,
        evaluatedAt: evaluation.evaluatedAt ? new Date(evaluation.evaluatedAt) : null,
        evaluatorId: evaluation.evaluatorId || evaluation.evaluator?.id || null,
        evaluatorName: evaluation.evaluatorName || evaluation.evaluator?.name || "",
      }

      keyCandidates.forEach((candidate) => {
        if (!candidate) return
        if (!map.has(candidate)) map.set(candidate, {})
        const studentEntry = map.get(candidate)

        if (!studentEntry[objectiveId]) {
          studentEntry[objectiveId] = {
            __meta: {
              objectiveId,
              objectiveName: evaluation.objective?.name || "",
            },
          }
        }

        const objectiveEntry = studentEntry[objectiveId]
        objectiveEntry.__meta = {
          objectiveId,
          objectiveName: evaluation.objective?.name || objectiveEntry.__meta?.objectiveName || "",
        }

        const prev = objectiveEntry[topicKey]
        if (!prev) {
          objectiveEntry[topicKey] = snapshot
          return
        }

        const prevTime = prev.evaluatedAt ? prev.evaluatedAt.getTime() : -Infinity
        const nextTime = snapshot.evaluatedAt ? snapshot.evaluatedAt.getTime() : -Infinity
        if (nextTime >= prevTime) {
          objectiveEntry[topicKey] = snapshot
        }
      })
    })

    return map
  }, [scheduleEvaluations])

  useEffect(() => {
    if (!enableDebug || !isOpen) return
    const debugSnapshot = {}
    scheduleLatestByStudent.forEach((objectivesEntry, studentKey) => {
      const objectiveSummary = {}
      Object.entries(objectivesEntry || {}).forEach(([objectiveId, topics]) => {
        if (!topics || typeof topics !== "object") return
        objectiveSummary[objectiveId] = {
          meta: topics.__meta ? { ...topics.__meta } : null,
          topics: summarizeObjectiveTopics(topics),
        }
      })
      debugSnapshot[studentKey] = objectiveSummary
    })
  }, [enableDebug, isOpen, scheduleLatestByStudent])

  const displayStudents = useMemo(() => (
    students.map((student) => {
      const baseLast = cloneLastEvaluations(student.lastEvaluations)
      const scheduleEntry = scheduleLatestByStudent.get(student.id)
        || (studentEnrollmentMap[student.id]
          ? scheduleLatestByStudent.get(studentEnrollmentMap[student.id])
          : null)

      if (scheduleEntry) {
        Object.entries(scheduleEntry).forEach(([objectiveId, topics]) => {
          if (!topics || typeof topics !== "object") return

          const existingObjective = baseLast[objectiveId]
          const mergedObjective = existingObjective && typeof existingObjective === "object"
            ? Object.entries(existingObjective).reduce((acc, [key, value]) => {
              acc[key] = value && typeof value === "object" ? { ...value } : value
              return acc
            }, {})
            : {}
          const meta = topics.__meta || mergedObjective.__meta || {
            objectiveId,
            objectiveName: "",
          }

          mergedObjective.__meta = {
            objectiveId,
            objectiveName: meta.objectiveName || "",
          }

          Object.entries(topics).forEach(([topicKey, value]) => {
            if (topicKey === "__meta") return
            mergedObjective[topicKey] = {
              ...(mergedObjective[topicKey] || {}),
              ...value,
            }
          })

          baseLast[objectiveId] = mergedObjective
        })
      }

      return {
        ...student,
        lastEvaluations: baseLast,
      }
    })
  ), [scheduleLatestByStudent, studentEnrollmentMap, students])

  // eslint-disable-next-line no-use-before-define
  useEffect(() => {
    if (!enableDebug || !isOpen) return
    displayStudents.map((student) => ({
      id: student.id,
      name: student.name,
      enrollmentId: student.enrollmentId,
      lastEvaluations: student.lastEvaluations?.[selectedObjective]
        ? summarizeObjectiveTopics(student.lastEvaluations[selectedObjective])
        : null,
    }))
  }, [displayStudents, enableDebug, isOpen, selectedObjective])

  useEffect(() => {
    if (!isOpen) return
    const access = checkEvaluationAccess?.(new Date())
    if (!access) {
      setEvaluationAccess({ allowed: true, mode: "update", period: null })
      return
    }
    setEvaluationAccess(access)
  }, [checkEvaluationAccess, isOpen])

  useEffect(() => {
    if (!event || objectives.length === 0) {
      setSelectedObjective("")
      setSelectedTopic("")
      setEvaluations({})
      setDraftEvaluations({})
      return
    }

    const defaultObjectiveId = objectives[0]?.id || ""
    const defaultTopicId = objectives[0]?.topics?.[0]?.id || ""

    setSelectedObjective(defaultObjectiveId)
    setSelectedTopic(defaultTopicId)
    setEvaluations({})
    setDraftEvaluations({})
  }, [event, objectives])

  const currentTopicKey = useMemo(
    () => (selectedTopic ? selectedTopic : "__default__"),
    [selectedTopic]
  )

  const findLevelIdByScore = useMemo(
    () => findLevelIdByScoreFactory(dynamicEvaluationLevels),
    [dynamicEvaluationLevels]
  )

  useEffect(() => {
    if (!selectedObjective) return
    const topicKey = currentTopicKey
    const objectiveDraft = draftEvaluations[selectedObjective] || {}
    const storedRaw = objectiveDraft[topicKey]
    const storedMap = stripMetaKeys(storedRaw)

    const mapped = {}
    displayStudents.forEach((student) => {
      if (!student?.id) return
      const last = student.lastEvaluations?.[selectedObjective]?.[topicKey]
        || student.lastEvaluations?.[selectedObjective]?.__default__
      if (last?.levelId) {
        mapped[student.id] = String(last.levelId)
        return
      }
      if (typeof last?.levelScore === "number") {
        const resolvedLevelId = findLevelIdByScore(last.levelScore) || DEFAULT_LEVEL_ID
        mapped[student.id] = resolvedLevelId
        return
      }
      mapped[student.id] = DEFAULT_LEVEL_ID
    })

    const shouldUsePrefill = !storedRaw || storedRaw.__autoFill === true

    if (shouldUsePrefill) {
      setEvaluations(mapped)
      if (!storedMap || !shallowEqualMaps(storedMap, mapped)) {
        setDraftEvaluations((prev) => {
          const objectiveDraft = prev[selectedObjective] || {}
          return {
            ...prev,
            [selectedObjective]: {
              ...objectiveDraft,
              [topicKey]: { ...mapped, __autoFill: true },
            },
          }
        })
      }
      return
    }

    setEvaluations(storedMap)
  }, [currentTopicKey, displayStudents, draftEvaluations, enableDebug, findLevelIdByScore, isOpen, selectedObjective])

  const handleObjectiveChange = useCallback((value) => {
    const newObjectiveId = toStr(value)
    setSelectedObjective(newObjectiveId)
    const firstTopic = objectives.find((objective) => objective.id === newObjectiveId)?.topics?.[0]
    setSelectedTopic(firstTopic ? firstTopic.id : "")
  }, [objectives])

  const handleTopicChange = useCallback((value) => {
    setSelectedTopic(toStr(value))
  }, [])

  const handleEvaluationChange = useCallback((studentId, value) => {
    if (!selectedObjective) return
    const topicKey = currentTopicKey
    setEvaluations((prev) => {
      const next = { ...prev, [studentId]: toStr(value) }
      setDraftEvaluations((draft) => ({
        ...draft,
        [selectedObjective]: {
          ...(draft[selectedObjective] || {}),
          [topicKey]: { ...next },
        },
      }))
      return next
    })
  }, [currentTopicKey, selectedObjective])

  const topicsForObjective = useMemo(() => (
    objectives.find((objective) => objective.id === selectedObjective)?.topics || []
  ), [objectives, selectedObjective])

  const selectedObjectiveData = useMemo(
    () => objectives.find((objective) => objective.id === selectedObjective) || null,
    [objectives, selectedObjective]
  )

  const activeObjectiveIndex = useMemo(
    () => objectives.findIndex((objective) => objective.id === selectedObjective),
    [objectives, selectedObjective]
  )

  const totalObjectives = objectives.length
  const activeObjectiveNumber = activeObjectiveIndex >= 0 ? activeObjectiveIndex + 1 : 0

  const activeTopicIndex = useMemo(
    () => topicsForObjective.findIndex((topic) => topic.id === selectedTopic),
    [topicsForObjective, selectedTopic]
  )
  const activeTopicNumber = activeTopicIndex >= 0 ? activeTopicIndex + 1 : 0

  const nextStep = useMemo(() => {
    if (activeObjectiveIndex === -1 || objectives.length === 0) return null
    const currentObjective = objectives[activeObjectiveIndex]
    const currentTopics = currentObjective?.topics || []
    const currentTopicIndex = currentTopics.findIndex((topic) => topic.id === selectedTopic)

    if (currentTopics.length > 0 && currentTopicIndex >= 0 && currentTopicIndex < currentTopics.length - 1) {
      const nextTopic = currentTopics[currentTopicIndex + 1]
      return {
        objectiveId: currentObjective.id,
        topicId: nextTopic.id,
      }
    }

    for (let i = activeObjectiveIndex + 1; i < objectives.length; i += 1) {
      const candidate = objectives[i]
      if (!candidate) continue
      const firstTopic = candidate.topics?.[0]
      if (firstTopic) {
        return {
          objectiveId: candidate.id,
          topicId: firstTopic.id,
        }
      }
      if (!candidate.topics || candidate.topics.length === 0) {
        return {
          objectiveId: candidate.id,
          topicId: "",
        }
      }
    }

    return null
  }, [activeObjectiveIndex, objectives, selectedTopic])

  const handleNextStep = useCallback(() => {
    if (!nextStep) return
    setSelectedObjective(nextStep.objectiveId)
    setSelectedTopic(nextStep.topicId || "")
  }, [nextStep])

  const buildEntriesFromDraft = useCallback((draft) => {
    const entries = []
    Object.entries(draft || {}).forEach(([objectiveId, topicsMap]) => {
      Object.entries(topicsMap || {}).forEach(([topicKey, studentMap]) => {
        if (!studentMap || typeof studentMap !== "object") return
        const objective = objectives.find((item) => item.id === objectiveId) || null
        const topic = objective?.topics?.find((item) => item.id === topicKey) || null
        const sanitizedStudents = stripMetaKeys(studentMap)
        entries.push({
          objectiveId,
          topicKey,
          topicId: topic?.id || (topicKey !== "__default__" ? topicKey : null),
          objective: objective ? { id: objective.id, name: objective.name } : null,
          topic: topic ? { id: topic.id, key: topic.id, name: topic.name } : null,
          evaluations: sanitizedStudents,
        })
      })
    })
    return entries
  }, [objectives])

  const prepareEntriesForSave = useCallback(() => {
    const mergedDraft = selectedObjective
      ? {
        ...draftEvaluations,
        [selectedObjective]: {
          ...(draftEvaluations[selectedObjective] || {}),
          [currentTopicKey]: { ...evaluations },
        },
      }
      : draftEvaluations

    setDraftEvaluations(mergedDraft)
    const entries = buildEntriesFromDraft(mergedDraft)
    return {
      entries,
      students: displayStudents,
    }
  }, [buildEntriesFromDraft, currentTopicKey, displayStudents, draftEvaluations, evaluations, selectedObjective])

  return {
    activityFromContext,
    objectives,
    students,
    displayStudents,
    dynamicEvaluationLevels,
    defaultLevelId: DEFAULT_LEVEL_ID,
    levelsLoading: false,
    selectedObjective,
    selectedObjectiveData,
    selectedTopic,
    topicsForObjective,
    currentTopicKey,
    evaluations,
    totalObjectives,
    activeObjectiveNumber,
    activeTopicNumber,
    nextStep,
    handleObjectiveChange,
    handleTopicChange,
    handleEvaluationChange,
    handleNextStep,
    prepareEntriesForSave,
    evaluationAccess,
    nextEvaluationPeriod: nextPeriod,
  }
}
