const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

export const normalizeAreaDoc = (doc) => {
  if (!doc?.id) return null
  const data = doc.data ? doc.data() : doc

  return {
    id: doc.id || data.id,
    name: data.name || data.nome || "",
    description: data.description || data.descricao || "",
    length: Number(data.length ?? data.comprimento ?? 0),
    width: Number(data.width ?? data.largura ?? 0),
    status: data.status || "ativo",
    photoUrl: data.photoUrl || data.foto || "",
    academyId: data.academyId || null,
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    deletedAt: normalizeTimestamp(data.deletedAt),
    meta: data,
  }
}

export const mapAreasSnapshot = (snapshot) => {
  if (!snapshot) return []
  return snapshot.docs
    .map(normalizeAreaDoc)
    .filter((item) => item && !item.deletedAt)
    .sort((a, b) => {
      const aTime = a.createdAt ? a.createdAt.getTime() : 0
      const bTime = b.createdAt ? b.createdAt.getTime() : 0
      return bTime - aTime
    })
}
