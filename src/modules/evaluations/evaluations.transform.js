const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

export const normalizeEvaluationDoc = (doc) => {
  if (!doc?.id) return null
  const data = doc.data ? doc.data() : doc

  return {
    id: doc.id,
    academyId: data.academyId || null,
    activityId: data.activityId || null,
    scheduleId: data.scheduleId || null,
    enrollmentId: data.enrollmentId || null,
    clientId: data.clientId || null,
    objectiveId: data.objectiveId || null,
    objectiveName: data.objectiveName || "",
    topicId: data.topicId || null,
    topicKey: data.topicKey || data.topicId || null,
    topicName: data.topicName || "",
    levelId: data.levelId || null,
    levelLabel: data.levelLabel || "",
    levelScore: typeof data.levelScore === "number" ? data.levelScore : null,
    evaluatedAt: normalizeTimestamp(data.evaluatedAt || data.createdAt),
    evaluatorId: data.evaluatorId || null,
    evaluatorName: data.evaluatorName || "",
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    raw: data,
  }
}

export const mapEvaluationsSnapshot = (snapshot) => (
  snapshot
    ? snapshot.docs
      .map(normalizeEvaluationDoc)
      .filter(Boolean)
    : []
)
