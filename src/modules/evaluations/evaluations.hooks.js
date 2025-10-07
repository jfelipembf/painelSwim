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
        setEvaluations(items)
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
  const summaryMap = new Map()

  ensureArray(evaluations).forEach((evaluation) => {
    if (!evaluation?.objectiveId) return

    const objectiveId = String(evaluation.objectiveId)
    const topicKey = String(evaluation.topicKey || evaluation.topicId || "")
    const levelScore = typeof evaluation.levelScore === "number" ? evaluation.levelScore : levelsMap[evaluation.levelId]?.score || 0

    if (!summaryMap.has(objectiveId)) {
      summaryMap.set(objectiveId, {
        objectiveId,
        objectiveName: evaluation.objectiveName || "",
        count: 0,
        scoreSum: 0,
        latestEvaluation: null,
        topics: new Map(),
      })
    }

    const objectiveEntry = summaryMap.get(objectiveId)
    objectiveEntry.count += 1
    objectiveEntry.scoreSum += levelScore

    if (!objectiveEntry.latestEvaluation || (evaluation.evaluatedAt && evaluation.evaluatedAt > objectiveEntry.latestEvaluation.evaluatedAt)) {
      objectiveEntry.latestEvaluation = evaluation
    }

    if (topicKey) {
      if (!objectiveEntry.topics.has(topicKey)) {
        objectiveEntry.topics.set(topicKey, {
          topicKey,
          topicId: evaluation.topicId || topicKey,
          topicName: evaluation.topicName || "",
          count: 0,
          scoreSum: 0,
          latestEvaluation: null,
        })
      }

      const topicEntry = objectiveEntry.topics.get(topicKey)
      topicEntry.count += 1
      topicEntry.scoreSum += levelScore

      if (!topicEntry.latestEvaluation || (evaluation.evaluatedAt && evaluation.evaluatedAt > topicEntry.latestEvaluation.evaluatedAt)) {
        topicEntry.latestEvaluation = evaluation
      }
    }
  })

  const toArray = () => Array.from(summaryMap.values()).map((objective) => ({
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
