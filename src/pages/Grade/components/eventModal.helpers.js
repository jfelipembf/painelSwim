import { DEFAULT_EVALUATION_LEVELS } from "../../../constants/evaluationLevels"

export const toStr = (value) => (value === undefined || value === null ? "" : String(value))

export const stripMetaKeys = (record) => {
  if (!record || typeof record !== "object") return {}
  return Object.entries(record).reduce((acc, [key, value]) => {
    if (key.startsWith("__")) return acc
    acc[key] = value
    return acc
  }, {})
}

export const shallowEqualMaps = (a = {}, b = {}) => {
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  for (let i = 0; i < keysA.length; i += 1) {
    const key = keysA[i]
    if (a[key] !== b[key]) return false
  }
  return true
}

export const cloneLastEvaluations = (value = {}) => {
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

export const normalizeObjectives = (rawList) => {
  const list = Array.isArray(rawList) ? rawList : []
  return list
    .filter(Boolean)
    .map((objective) => {
      const objectiveId = toStr(
        objective.id
        ?? objective.uid
        ?? objective.key
        ?? objective.slug
        ?? objective.identifier
        ?? objective.name
      )

      const topics = (objective.topics || objective.activityTopics || [])
        .filter(Boolean)
        .map((topic) => ({
          id: toStr(
            topic.id
            ?? topic.uid
            ?? topic.key
            ?? topic.slug
            ?? topic.identifier
            ?? `${objectiveId}-${topic.name || topic.title}`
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

export const mergeObjectiveBuckets = (...buckets) => {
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

export const summarizeObjectiveTopics = (topics = {}) => {
  const result = {}
  Object.entries(topics || {}).forEach(([topicKey, topic]) => {
    if (topicKey === "__meta" || !topic || typeof topic !== "object") return
    result[topicKey] = {
      topicId: topic.topicId || null,
      topicKey: topic.topicKey || topicKey,
      levelId: topic.levelId || topic.level?.id || null,
      levelLabel: topic.levelLabel || topic.level?.label || null,
      levelScore: typeof topic.levelScore === "number"
        ? topic.levelScore
        : (typeof topic.level?.score === "number" ? topic.level.score : null),
      evaluatedAt: topic.evaluatedAt instanceof Date ? topic.evaluatedAt.toISOString() : (topic.evaluatedAt || null),
    }
  })
  return result
}

export const DEFAULT_LEVEL_ID = "level-na"

export const findLevelIdByScoreFactory = (levels = DEFAULT_EVALUATION_LEVELS) => {
  const levelsArray = Array.isArray(levels) ? levels : DEFAULT_EVALUATION_LEVELS
  return (score) => {
    if (typeof score !== "number") return null
    const level = levelsArray.find((item) => {
      const candidateScore = typeof item.score === "number"
        ? item.score
        : (typeof item.value === "number" ? item.value : null)
      return candidateScore === score
    })
    return level ? (level.value || level.id || null) : null
  }
}
