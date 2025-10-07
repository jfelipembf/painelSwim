const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

export const normalizeScheduleDoc = (doc) => {
  if (!doc?.id) return null
  const data = doc.data ? doc.data() : doc

  const academyId = data.academyId
    || data.academy?.id
    || data.academyIdRef
    || data.meta?.academyId
    || null

  const startDate = normalizeTimestamp(data.startDate || data.firstOccurrence || data.startTime)
  const rawDay = typeof data.dayOfWeek === "number"
    ? data.dayOfWeek
    : (typeof data.dayIndex === "number" ? data.dayIndex : (startDate ? startDate.getDay() : null))
  const dayOfWeek = rawDay === null ? null : (rawDay === 7 ? 0 : rawDay)
  const areaId = data.areaId || null
  const areaName = data.areaName || data.location || data.pool || ""
  const teacherRaw = data.teacher || data.staffName || data.instructor || ""
  const teacherDisplay = typeof teacherRaw === "string"
    ? teacherRaw.trim().split(/\s+/).filter(Boolean)[0] || ""
    : ""

  return {
    id: doc.id,
    academyId,
    activityId: data.activityId || null,
    activityName: data.activityName || data.title || "",
    activityColor: data.activityColor || null,
    areaId,
    areaName,
    staffId: data.staffId || data.teacherId || null,
    teacher: teacherDisplay,
    staffName: data.staffName || data.teacher || "",
    location: data.location || areaName || data.pool || "",
    dayOfWeek,
    startTime: data.startTime || data.slot || "",
    endTime: data.endTime || "",
    startDate,
    endDate: normalizeTimestamp(data.endDate || null),
    capacity: data.capacity || { filled: data.enrolled || 0, total: data.capacityTotal || data.capacity || 0 },
    accent: data.accent || "primary",
    accentColor: data.accentColor || null,
    objectives: data.objectives || [],
    students: data.students || [],
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    deletedAt: normalizeTimestamp(data.deletedAt),
    meta: data,
  }
}

export const mapSnapshotToEntries = (snapshot) => {
  if (!snapshot) return []
  return snapshot.docs
    .map(normalizeScheduleDoc)
    .filter((entry) => entry && !entry.deletedAt)
}
