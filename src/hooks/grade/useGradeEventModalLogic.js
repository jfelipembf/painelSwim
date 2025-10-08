import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { useActivities, useEvaluationPeriods } from "../../contexts"
import { useEvaluationsData } from "../../modules/evaluations"
import { DEFAULT_EVALUATION_LEVELS } from "../../constants/evaluationLevels"

const toStr = (value) => (value === undefined || value === null ? "" : String(value))

const normalizeObjectives = (rawList) => {
  const list = Array.isArray(rawList) ? rawList : []
  return list
    .filter(Boolean)
    .map((objective) => {
      const objectiveId = toStr(
        objective.id ??
          objective.uid ??
          objective.key ??
          objective.slug ??
          objective.identifier ??
          objective.name
      )

      const topics = (objective.topics || objective.activityTopics || [])
        .filter(Boolean)
        .map((topic) => ({
          id: toStr(
            topic.id ??
              topic.uid ??
              topic.key ??
              topic.slug ??
              topic.identifier ??
              `${objectiveId}-${topic.name || topic.title}`
          ),
          name: topic.name || topic.title || "Tópico",
        }))

      return {
        id: objectiveId,
        name: objective.name || objective.title || "Objetivo",
        topics,
      }
    })
}

const mergeObjectiveBuckets = (...buckets) => {
  const objectiveMap = new Map()

  buckets.forEach((bucket) => {
    bucket.forEach((objective) => {
      if (!objective?.id) return
      const existing = objectiveMap.get(objective.id)
      if (!existing) {
        objectiveMap.set(objective.id, { ...objective, topics: [...objective.topics] })
        return
      }
      const topicMap = new Map(existing.topics.map((topic) => [topic.id, topic]))
      objective.topics.forEach((topic) => {
        if (!topic?.id || topicMap.has(topic.id)) return
        topicMap.set(topic.id, topic)
      })
      existing.topics = Array.from(topicMap.values())
    })
  })

  return Array.from(objectiveMap.values())
}

const stripMetaKeys = (record) => {
  if (!record || typeof record !== "object") return {}
  return Object.entries(record).reduce((acc, [key, value]) => {
    if (key.startsWith("__")) return acc
    acc[key] = value
    return acc
  }, {})
}

const shallowEqualMaps = (a = {}, b = {}) => {
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  for (let i = 0; i < keysA.length; i += 1) {
    const key = keysA[i]
    if (a[key] !== b[key]) return false
  }
  return true
}

const cloneLastEvaluations = (value = {}) => {
  const result = {}
  Object.entries(value || {}).forEach(([objectiveId, topics]) => {
    if (!topics || typeof topics !== "object") return
    const copy = {}
    Object.entries(topics).forEach(([key, topicValue]) => {
      if (topicValue && typeof topicValue === "object") {
        copy[key] = { ...topicValue }
      } else {
        copy[key] = topicValue
      }
    })
    result[objectiveId] = copy
  })
  return result
}

export const useGradeEventModalLogic = ({ event, isOpen, onSave, toggle }) => {
  const { activities } = useActivities()
  const { checkEvaluationAccess, nextPeriod } = useEvaluationPeriods()

  const dynamicEvaluationLevels = DEFAULT_EVALUATION_LEVELS
  const levelsLoading = false
  const defaultLevelId = "level-na"

  const activityId = useMemo(
    () =>
      event?.activityId ||
      event?.activitySnapshot?.id ||
      event?.scheduleSnapshot?.activityId ||
      null,
    [event]
  )

  const activityFromContext = useMemo(() => {
    if (!activityId || !Array.isArray(activities)) return null
    return activities.find((item) => String(item.id) === String(activityId)) || null
  }, [activities, activityId])

  const activityColor = useMemo(
    () =>
      event?.activityColor ||
      event?.activitySnapshot?.color ||
      event?.scheduleSnapshot?.color ||
      activityFromContext?.color ||
      activityFromContext?.accentColor ||
      null,
    [activityFromContext, event]
  )

  const accentColor = activityColor || event?.accentColor || null
  const accentVariant = event?.accent || "primary"
  const accentClass = `bg-${accentVariant}`
  const accentStyle = accentColor
    ? { background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}CC 100%)` }
    : {}

  const objectives = useMemo(() => {
    const fromEvent = normalizeObjectives(event?.objectives ?? event?.activityObjectives ?? [])
    const fromSnapshot = normalizeObjectives(
      event?.activitySnapshot?.objectives ?? event?.scheduleSnapshot?.activityObjectives ?? []
    )
    const fromContext = normalizeObjectives(activityFromContext?.objectives ?? [])
    return mergeObjectiveBuckets(fromEvent, fromSnapshot, fromContext)
  }, [activityFromContext, event])

  const students = useMemo(
    () =>
      (event?.students || []).map((student, idx) => ({
        id: toStr(student.id || student.studentId || student.enrollmentId || idx),
        enrollmentId: toStr(
          student.enrollmentId || student.enrollment?.id || student.id || idx
        ),
        name: student.name || student.studentName || student.fullName || "Aluno",
        stage: student.stage || student.level || "",
        avatar: student.avatar || student.photoUrl || "",
        lastEvaluations: student.lastEvaluations || {},
        enrollment: student.enrollment || null,
      })),
    [event]
  )

  const capacityLabel = useMemo(() => {
    const c = event?.capacity
    if (!c || typeof c.filled !== "number" || typeof c.total !== "number") return null
    return `${c.filled}/${c.total}`
  }, [event])

  const [selectedObjective, setSelectedObjective] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("")
  const [evaluations, setEvaluations] = useState({})
  const [draftEvaluations, setDraftEvaluations] = useState({})
  const [evaluationAccess, setEvaluationAccess] = useState({ allowed: true, mode: "update", period: null, reason: "" })

  const currentTopicKey = useMemo(
    () => (selectedTopic ? selectedTopic : "__default__"),
    [selectedTopic]
  )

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

  const studentEnrollmentMap = useMemo(
    () =>
      students.reduce((acc, student) => {
        const studentId = student?.id
        if (!studentId) return acc
        const enrollmentId = student?.enrollmentId ? toStr(student.enrollmentId) : null
        acc[studentId] = enrollmentId
        return acc
      }, {}),
    [students]
  )

  const activeScheduleId = useMemo(
    () =>
      event?.scheduleId ||
      event?.id ||
      event?.meta?.scheduleId ||
      event?.scheduleSnapshot?.id ||
      null,
    [event]
  )

  const evaluationsParams = useMemo(
    () => (isOpen && activeScheduleId ? { scheduleId: activeScheduleId } : {}),
    [isOpen, activeScheduleId]
  )

  const { evaluations: scheduleEvaluations } = useEvaluationsData(evaluationsParams)

  const scheduleLatestByStudent = useMemo(() => {
    const map = new Map()

    scheduleEvaluations.forEach((evaluation) => {
      const studentKey = toStr(evaluation.studentId || evaluation.clientId)
      const enrollmentKey = toStr(evaluation.enrollmentId)
      const objectiveId = toStr(evaluation.objectiveId)
      if (!objectiveId) return
      const topicKey = toStr(
        evaluation.topic?.key || evaluation.topicKey || evaluation.topicId || "__default__"
      )

      const keyCandidates = new Set()
      if (studentKey) keyCandidates.add(studentKey)
      if (enrollmentKey) keyCandidates.add(enrollmentKey)
      if (keyCandidates.size === 0) return

      const levelScore =
        typeof evaluation.level?.value === "number"
          ? evaluation.level.value
          : typeof evaluation.level?.score === "number"
          ? evaluation.level.score
          : typeof evaluation.levelScore === "number"
          ? evaluation.levelScore
          : 0

      const levelLabel =
        evaluation.level?.label || evaluation.levelLabel || (levelScore === 0 ? "Não avaliado" : "")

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

  const displayStudents = useMemo(
    () =>
      students.map((student) => {
        const baseLast = cloneLastEvaluations(student.lastEvaluations)
        const scheduleEntry =
          scheduleLatestByStudent.get(student.id) ||
          (studentEnrollmentMap[student.id]
            ? scheduleLatestByStudent.get(studentEnrollmentMap[student.id])
            : null)

        if (scheduleEntry) {
          Object.entries(scheduleEntry).forEach(([objectiveId, topics]) => {
            if (!topics || typeof topics !== "object") return

            const existingObjective = baseLast[objectiveId]
            const mergedObjective =
              existingObjective && typeof existingObjective === "object"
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
      }),
    [scheduleLatestByStudent, studentEnrollmentMap, students]
  )

  const findLevelIdByScore = useCallback(
    (score) => {
      if (typeof score !== "number") return null
      const level = dynamicEvaluationLevels.find((item) => {
        const candidateScore =
          typeof item.score === "number"
            ? item.score
            : typeof item.value === "number"
            ? item.value
            : null
        return candidateScore === score
      })
      return level ? level.value || level.id || null : null
    },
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
      const last =
        student.lastEvaluations?.[selectedObjective]?.[topicKey] ||
        student.lastEvaluations?.[selectedObjective]?.__default__
      if (last?.levelId) {
        mapped[student.id] = String(last.levelId)
        return
      }
      if (typeof last?.levelScore === "number") {
        const resolvedLevelId = findLevelIdByScore(last.levelScore) || defaultLevelId
        mapped[student.id] = resolvedLevelId
        return
      }
      mapped[student.id] = defaultLevelId
    })

    const shouldUsePrefill = !storedRaw || storedRaw.__autoFill === true

    if (shouldUsePrefill) {
      setEvaluations(mapped)
      if (!storedMap || !shallowEqualMaps(storedMap, mapped)) {
        setDraftEvaluations((prev) => {
          const nextObjectiveDraft = prev[selectedObjective] || {}
          return {
            ...prev,
            [selectedObjective]: {
              ...nextObjectiveDraft,
              [topicKey]: { ...mapped, __autoFill: true },
            },
          }
        })
      }
      return
    }

    setEvaluations(storedMap)
  }, [
    currentTopicKey,
    selectedObjective,
    displayStudents,
    defaultLevelId,
    draftEvaluations,
    findLevelIdByScore,
  ])

  const handleObjectiveChange = useCallback(
    (value) => {
      const newObjectiveId = toStr(value)
      setSelectedObjective(newObjectiveId)
      const firstTopic = objectives.find((objective) => objective.id === newObjectiveId)?.topics?.[0]
      setSelectedTopic(firstTopic ? firstTopic.id : "")
    },
    [objectives]
  )

  const handleTopicChange = useCallback((value) => {
    setSelectedTopic(toStr(value))
  }, [])

  const handleEvaluationChange = useCallback(
    (studentId, value) => {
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
    },
    [currentTopicKey, selectedObjective]
  )

  const topicsForObjective = useMemo(
    () => objectives.find((objective) => objective.id === selectedObjective)?.topics || [],
    [objectives, selectedObjective]
  )

  const selectedObjectiveData = useMemo(
    () => objectives.find((objective) => objective.id === selectedObjective) || null,
    [objectives, selectedObjective]
  )

  const selectedTopicData = useMemo(
    () => topicsForObjective.find((topic) => topic.id === selectedTopic) || null,
    [topicsForObjective, selectedTopic]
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

    if (
      currentTopics.length > 0 &&
      currentTopicIndex >= 0 &&
      currentTopicIndex < currentTopics.length - 1
    ) {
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
    if (!selectedObjective) return
    if (!nextStep) {
      toast.info("Não há mais tópicos para avaliar. Clique em Salvar para concluir.")
      return
    }
    setSelectedObjective(nextStep.objectiveId)
    setSelectedTopic(nextStep.topicId || "")
  }, [nextStep, selectedObjective])

  const buildEntriesFromDraft = useCallback(
    (draft) => {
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
    },
    [objectives]
  )

  const handleSaveClick = useCallback(() => {
    if (!evaluationAccess?.allowed) {
      toast.warn(evaluationAccess?.reason || "Este evento está fora do período de avaliação configurado.")
      return
    }

    if (typeof onSave !== "function") {
      toggle()
      return
    }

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
    if (!entries.length) {
      toast.info("Nenhuma avaliação para salvar.")
      return
    }

    onSave({
      entries,
      levels: dynamicEvaluationLevels,
      students: displayStudents,
      event,
      evaluationPeriod: evaluationAccess?.period || null,
    })
  }, [
    onSave,
    toggle,
    selectedObjective,
    draftEvaluations,
    currentTopicKey,
    evaluations,
    buildEntriesFromDraft,
    dynamicEvaluationLevels,
    displayStudents,
    event,
    evaluationAccess,
  ])

  const displayTitle = useMemo(() => {
    const activityName = (
      event?.activityName || event?.activitySnapshot?.name || activityFromContext?.name || ""
    ).trim()
    const title = (event?.title || "").trim()
    return activityName || title || "Turma"
  }, [activityFromContext, event])

  const getStudentLastEvaluationLabel = useCallback(
    (student) => {
      if (!student) return null
      const last =
        student.lastEvaluations?.[selectedObjective]?.[currentTopicKey] ||
        student.lastEvaluations?.[selectedObjective]?.__default__
      if (!last) return null
      const explicitLabel =
        last.levelLabel && String(last.levelLabel).trim().length > 0 ? last.levelLabel : null
      if (explicitLabel) return explicitLabel

      if (typeof last.levelScore === "number") {
        const levelId = findLevelIdByScore(last.levelScore)
        if (levelId) {
          const meta = dynamicEvaluationLevels.find(
            (item) => (item.value || item.id) === levelId
          )
          if (meta?.label) return meta.label
        }
        return `Pontuação ${last.levelScore}`
      }

      return null
    },
    [currentTopicKey, dynamicEvaluationLevels, findLevelIdByScore, selectedObjective]
  )

  return {
    accentClass,
    accentStyle,
    capacityLabel,
    displayTitle,
    objectives,
    selectedObjective,
    handleObjectiveChange,
    topicsForObjective,
    selectedTopic,
    handleTopicChange,
    nextStep,
    handleNextStep,
    totalObjectives,
    activeObjectiveNumber,
    activeTopicNumber,
    selectedObjectiveData,
    selectedTopicData,
    displayStudents,
    evaluations,
    handleEvaluationChange,
    dynamicEvaluationLevels,
    defaultLevelId,
    levelsLoading,
    handleSaveClick,
    getStudentLastEvaluationLabel,
    evaluationAccess,
    nextEvaluationPeriod: nextPeriod,
  }
}
