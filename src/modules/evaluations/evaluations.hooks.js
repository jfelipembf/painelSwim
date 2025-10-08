import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { subscribeEvaluations } from "./evaluations.api"
import { DEFAULT_EVALUATION_LEVELS, buildEvaluationLevelsMap } from "../../constants/evaluationLevels"

export const useEvaluationsData = ({ academyId, clientId, scheduleId, objectiveId } = {}) => {
  const [evaluations, setEvaluations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const unsubscribeRef = useRef(null)

  const cleanup = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }
  }, [])

  const load = useCallback(() => {
    cleanup()
    setError(null)

    if (!academyId && !clientId && !scheduleId) {
      setEvaluations([])
      return
    }

    setLoading(true)
    unsubscribeRef.current = subscribeEvaluations({
      academyId,
      clientId,
      scheduleId,
      objectiveId,
      onData: (items) => {
        const filtered = objectiveId
          ? items.filter((item) => String(item.objectiveId) === String(objectiveId))
          : items
        setEvaluations(filtered)
        setLoading(false)
      },
      onError: (err) => {
        setError(err)
        setLoading(false)
      },
    })
  }, [academyId, cleanup, clientId, objectiveId, scheduleId])

  useEffect(() => {
    load()
    return () => cleanup()
  }, [cleanup, load])

  return { evaluations, loading, error, reload: load }
}

const ensureArray = (value) => (Array.isArray(value) ? value : [])

export const buildEvaluationsSummary = ({ evaluations, levels = DEFAULT_EVALUATION_LEVELS } = {}) => {
  const levelsMap = buildEvaluationLevelsMap(levels)
  const activitiesMap = new Map()

  ensureArray(evaluations).forEach((evaluation) => {
    if (!evaluation?.objectiveId) return

    const activityId = String(evaluation.activityId || "sem-atividade")
    const objectiveId = String(evaluation.objectiveId)
    const topicKey = String(evaluation.topic?.key || evaluation.topicKey || evaluation.topicId || "")
    const levelScore = typeof evaluation.level?.score === "number"
      ? evaluation.level.score
      : (typeof evaluation.levelScore === "number" ? evaluation.levelScore : levelsMap[evaluation.levelId]?.score || 0)

    if (!activitiesMap.has(activityId)) {
      activitiesMap.set(activityId, {
        activityId,
        activityName: evaluation.activityName || "",
        objectives: new Map(),
      })
    }

    const activityEntry = activitiesMap.get(activityId)

    if (!activityEntry.objectives.has(objectiveId)) {
      activityEntry.objectives.set(objectiveId, {
        objectiveId,
        objectiveName: evaluation.objective?.name || "",
        count: 0,
        scoreSum: 0,
        latestEvaluation: null,
        topics: new Map(),
      })
    }

    const objectiveEntry = activityEntry.objectives.get(objectiveId)
    objectiveEntry.count += 1
    objectiveEntry.scoreSum += levelScore

    if (!objectiveEntry.latestEvaluation || (evaluation.evaluatedAt && evaluation.evaluatedAt > objectiveEntry.latestEvaluation.evaluatedAt)) {
      objectiveEntry.latestEvaluation = evaluation
    }

    if (topicKey) {
      if (!objectiveEntry.topics.has(topicKey)) {
        objectiveEntry.topics.set(topicKey, {
          topicKey,
          topicId: evaluation.topic?.id || evaluation.topicId || topicKey,
          topicName: evaluation.topic?.name || "",
          count: 0,
          scoreSum: 0,
          latestEvaluation: null,
          history: [],
        })
      }

      const topicEntry = objectiveEntry.topics.get(topicKey)
      topicEntry.count += 1
      topicEntry.scoreSum += levelScore

      const historyEntry = {
        evaluatedAt: evaluation.evaluatedAt,
        levelId: evaluation.levelId,
        levelLabel: evaluation.level?.label || evaluation.levelLabel || "",
        levelScore,
        evaluatorId: evaluation.evaluatorId,
        evaluatorName: evaluation.evaluatorName,
      }
      topicEntry.history.push(historyEntry)

      if (!topicEntry.latestEvaluation || (evaluation.evaluatedAt && evaluation.evaluatedAt > topicEntry.latestEvaluation.evaluatedAt)) {
        topicEntry.latestEvaluation = evaluation
      }
    }
  })

  const toArray = () => Array.from(activitiesMap.values()).map((activity) => ({
    activityId: activity.activityId,
    activityName: activity.activityName,
    objectives: Array.from(activity.objectives.values()).map((objective) => ({
      objectiveId: objective.objectiveId,
      objectiveName: objective.objectiveName,
      count: objective.count,
      averageScore: objective.count > 0 ? objective.scoreSum / objective.count : null,
      latestEvaluation: objective.latestEvaluation,
      topics: Array.from(objective.topics.values()).map((topic) => ({
        topicKey: topic.topicKey,
        topicId: topic.topicId,
        topicName: topic.topicName,
        count: topic.count,
        averageScore: topic.count > 0 ? topic.scoreSum / topic.count : null,
        latestEvaluation: topic.latestEvaluation,
        history: [...topic.history].sort((a, b) => {
          const timeA = a?.evaluatedAt ? new Date(a.evaluatedAt).getTime() : -Infinity
          const timeB = b?.evaluatedAt ? new Date(b.evaluatedAt).getTime() : -Infinity
          return timeB - timeA
        }),
      })),
    })),
  }))

  return toArray()
}

export const useEvaluationsSummary = ({ academyId, clientId, scheduleId, objectiveId, levels } = {}) => {
  const { evaluations, loading, error, reload } = useEvaluationsData({ academyId, clientId, scheduleId, objectiveId })

  const summary = useMemo(
    () => buildEvaluationsSummary({ evaluations, levels }),
    [evaluations, levels]
  )

  return { evaluations, summary, loading, error, reload }
}
