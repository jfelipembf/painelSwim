const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

const normalizeString = (value) => {
  if (typeof value !== "string") return ""
  return value.trim()
}

export const normalizeClientDoc = (doc) => {
  if (!doc?.id) return null
  const data = doc.data ? doc.data() : doc

  const firstName = normalizeString(data.firstName || data.nome || data.name || "")
  const lastName = normalizeString(data.lastName || data.sobrenome || "")
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || normalizeString(data.fullName || data.nomeCompleto || "")
  const enrollments = Array.isArray(data.enrollments)
    ? data.enrollments
    : (Array.isArray(data.matriculas) ? data.matriculas : [])

  return {
    id: doc.id || data.id,
    academyId: data.academyId || null,
    firstName,
    lastName,
    fullName: fullName || firstName || lastName,
    gender: data.gender || data.sexo || "",
    email: normalizeString(data.email || ""),
    phone: normalizeString(data.phone || data.telefone || ""),
    birthDate: normalizeTimestamp(data.birthDate || data.dataNascimento || null),
    status: data.status || "ativo",
    photoUrl: data.photoUrl || data.avatarUrl || data.foto || "",
    notes: data.notes || data.observacoes || "",
    address: data.address || data.endereco || null,
    enrollments,
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    deletedAt: normalizeTimestamp(data.deletedAt),
    meta: data,
  }
}

export const mapClientsSnapshot = (snapshot) => {
  if (!snapshot) return []
  return snapshot.docs
    .map(normalizeClientDoc)
    .filter(client => client && !client.deletedAt)
    .sort((a, b) => {
      const aTime = a.createdAt ? a.createdAt.getTime() : 0
      const bTime = b.createdAt ? b.createdAt.getTime() : 0
      return bTime - aTime
    })
}
