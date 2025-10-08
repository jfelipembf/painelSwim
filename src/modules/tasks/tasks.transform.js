const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export const normalizeTaskDoc = (doc) => {
  if (!doc) return null
  const data = typeof doc.data === "function" ? doc.data() : doc

  const base = {
    id: doc.id || data.id,
    title: data.title || data.nome || "Tarefa",
    notes: data.notes || data.descricao || "",
    status: data.status || "open",
    priority: data.priority || "medium",
    startDate: normalizeTimestamp(data.startDate),
    dueDate: normalizeTimestamp(data.dueDate),
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    deletedAt: normalizeTimestamp(data.deletedAt),
    academyId: data.academyId || null,
    responsibleId: data.responsibleId || null,
    responsibleName: data.responsibleName || "",
    responsibleAvatar: data.responsibleAvatar || "",
    assignedUserIds: Array.isArray(data.assignedUserIds) ? data.assignedUserIds : [],
    assignedUsers: Array.isArray(data.assignedUsers) ? data.assignedUsers : [],
    imageUrl: data.imageUrl || "",
    imagePath: data.imagePath || "",
    documentUrl: data.documentUrl || "",
    documentPath: data.documentPath || "",
    documentName: data.documentName || "",
  }

  return {
    ...base,
    meta: data,
  }
}

export const mapTasksSnapshot = (snapshot) => {
  if (!snapshot) return []
  return snapshot.docs
    .map(normalizeTaskDoc)
    .filter((task) => Boolean(task) && !task.deletedAt)
    .sort((a, b) => {
      const aTime = a.createdAt ? a.createdAt.getTime() : 0
      const bTime = b.createdAt ? b.createdAt.getTime() : 0
      return bTime - aTime
    })
}
