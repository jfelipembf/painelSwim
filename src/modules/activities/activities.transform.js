const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

export const normalizeActivityDoc = (doc) => {
  if (!doc) return null
  const data = doc.data ? doc.data() : doc
  return {
    id: doc.id || data.id,
    name: data.name || data.nome || "Atividade",
    description: data.description || data.descricao || "",
    status: data.status || "ativo",
    color: data.color || data.cor || "#007bff",
    imageUrl: data.imageUrl || data.imagem || "",
    objectives: Array.isArray(data.objectives) ? data.objectives : [],
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    deletedAt: normalizeTimestamp(data.deletedAt),
    academyId: data.academyId || null,
    meta: data,
  }
}

export const mapActivitiesSnapshot = (snapshot) => {
  if (!snapshot) return []
  return snapshot.docs
    .map(normalizeActivityDoc)
    .filter((activity) => Boolean(activity) && !activity.deletedAt)
    .sort((a, b) => {
      const aTime = a.createdAt ? a.createdAt.getTime() : 0
      const bTime = b.createdAt ? b.createdAt.getTime() : 0
      return bTime - aTime
    })
}
