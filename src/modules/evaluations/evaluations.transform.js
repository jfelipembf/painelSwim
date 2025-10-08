const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

const toId = (value) => {
  if (value === undefined || value === null) return null
  const stringified = String(value)
  return stringified.length ? stringified : null
}

const buildBaseRecord = (docId, data) => ({
  id: docId,
  evaluationDocumentId: docId,
  academyId: data.academyId || null,
  activityId: data.activityId || null,
  activityName: data.activityName || data.activity?.name || "",
  scheduleId: data.scheduleId || null,
  enrollmentId: data.enrollmentId || null,
  clientId: data.clientId || null,
  studentId: data.studentId || data.student?.id || null,
  studentName: data.studentName || data.student?.name || "",
  studentStage: data.studentStage || data.student?.stage || data.student?.level || null,
  evaluatedAt: normalizeTimestamp(data.evaluatedAt || data.createdAt),
  evaluatorId: data.evaluatorId || data.evaluator?.id || null,
  evaluatorName: data.evaluatorName || data.evaluator?.name || "",
  isLatest: Boolean(data.isLatest),
  createdAt: normalizeTimestamp(data.createdAt),
  updatedAt: normalizeTimestamp(data.updatedAt),
  raw: data,
})

const buildSingleRecord = (docId, data) => {
  const base = buildBaseRecord(docId, data)
  const objectiveId = toId(data.objectiveId || data.objective?.id)
  const objectiveName = data.objective?.name || data.objectiveName || ""
  const topicId = toId(data.topicId)
  const topicKey = toId(data.topicKey || data.topicId)
  const topicName = data.topic?.name || data.topicName || ""
  const levelData = data.level || {}
  const levelId = toId(data.levelId || levelData.id)
  const levelLabel = levelData.label || data.levelLabel || ""
  const levelScoreRaw =
    typeof levelData.score === "number" ? levelData.score
      : (typeof levelData.value === "number" ? levelData.value
        : (typeof data.levelScore === "number" ? data.levelScore : null))
  const levelScore = typeof levelScoreRaw === "number" ? levelScoreRaw : 0
  const resolvedLevelLabel = levelLabel || (levelScore === 0 ? "Não avaliado" : levelLabel)

  return {
    ...base,
    id: docId,
    objectiveId,
    objective: {
      id: objectiveId,
      name: objectiveName,
    },
    topicId,
    topicKey,
    topic: data.topic
      ? {
        id: toId(data.topic.id) || topicId || topicKey || null,
        key: toId(data.topic.key) || topicKey || topicId || null,
        name: topicName,
      }
      : {
        id: topicId || topicKey || null,
        key: topicKey || topicId || null,
        name: topicName,
      },
    levelId,
    levelLabel: resolvedLevelLabel,
    levelScore,
    level: {
      id: levelId,
      label: resolvedLevelLabel,
      score: levelScore,
      value: levelScore,
    },
  }
}

const expandAggregatedEvaluationDoc = (docId, data) => {
  const objectives = Array.isArray(data.objectives) ? data.objectives : []
  if (objectives.length === 0) return []

  const base = buildBaseRecord(docId, data)
  const entries = []

  objectives.forEach((objective, objectiveIndex) => {
    const objectiveId = toId(objective.objectiveId || objective.id || objective.value)
    const objectiveName = objective.objectiveName || objective.name || objective.label || ""
    const topics = Array.isArray(objective.topics) ? objective.topics : []

    if (topics.length === 0) {
      entries.push({
        ...base,
        id: `${docId}::${objectiveId || objectiveIndex}`,
        objectiveId,
        objective: {
          id: objectiveId,
          name: objectiveName,
        },
        topicId: null,
        topicKey: null,
        topic: {
          id: null,
          key: null,
          name: "",
        },
        levelId: null,
        levelLabel: "",
        levelScore: null,
        level: {
          id: null,
          label: "",
          score: null,
        },
      })
      return
    }

    topics.forEach((topic, topicIndex) => {
      const topicValue = toId(topic.topicKey || topic.key || topic.topicId || topic.id || topic.value)
      const topicId = toId(topic.topicId || topic.id || topicValue)
      const topicKey = toId(topic.topicKey || topic.key || topicValue || topicId)
      const topicName = topic.topicName || topic.name || topic.label || ""

      const result = topic.result || {}
      const level = topic.level || {}
      const levelLabelRaw = result.label || topic.levelLabel || level.label || ""
      const levelScoreRaw = (() => {
        if (typeof result.value === "number") return result.value
        if (typeof topic.levelScore === "number") return topic.levelScore
        if (typeof level.value === "number") return level.value
        if (typeof level.score === "number") return level.score
        return 0
      })()
      const levelScore = typeof levelScoreRaw === "number" ? levelScoreRaw : 0
      const levelLabel = levelLabelRaw || (levelScore === 0 ? "Não avaliado" : levelLabelRaw)
      const levelId = toId(topic.levelId || level.id)

      entries.push({
        ...base,
        id: `${docId}::${objectiveId || objectiveIndex}::${topicKey || topicId || topicIndex}`,
        objectiveId,
        objective: {
          id: objectiveId,
          name: objectiveName,
        },
        topicId,
        topicKey,
        topic: {
          id: topicId,
          key: topicKey,
          name: topicName,
        },
        levelId,
        levelLabel,
        levelScore,
        level: {
          id: levelId,
          label: levelLabel,
          score: levelScore,
          value: levelScore,
        },
      })
    })
  })

  return entries
}

export const normalizeEvaluationDoc = (doc) => {
  if (!doc?.id) return null
  const data = doc.data ? doc.data() : doc

  if (Array.isArray(data.objectives) && data.objectives.length > 0) {
    return expandAggregatedEvaluationDoc(doc.id, data)
  }

  return buildSingleRecord(doc.id, data)
}

export const mapEvaluationsSnapshot = (snapshot) => {
  if (!snapshot) return []

  const items = []

  snapshot.docs.forEach((docSnap) => {
    const normalized = normalizeEvaluationDoc(docSnap)
    if (Array.isArray(normalized)) {
      items.push(...normalized)
    } else if (normalized) {
      items.push(normalized)
    }
  })

  return items
}
