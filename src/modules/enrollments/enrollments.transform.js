const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

export const normalizeEnrollmentDoc = (doc) => {
  if (!doc?.id) return null
  const data = doc.data ? doc.data() : doc

  return {
    id: doc.id,
    clientId: data.clientId || null,
    scheduleId: data.scheduleId || null,
    academyId: data.academyId || null,
    status: data.status || "active",
    enrolledAt: normalizeTimestamp(data.enrolledAt || data.createdAt),
    canceledAt: normalizeTimestamp(data.canceledAt || null),
    clientSnapshot: data.clientSnapshot || null,
    scheduleSnapshot: data.scheduleSnapshot || null,
    lastEvaluations: data.lastEvaluations || {},
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    deletedAt: normalizeTimestamp(data.deletedAt),
    meta: data,
  }
}

export const mapEnrollmentsSnapshot = (snapshot) => {
  if (!snapshot) return []
  return snapshot.docs
    .map(normalizeEnrollmentDoc)
    .filter(item => item && !item.deletedAt)
}
