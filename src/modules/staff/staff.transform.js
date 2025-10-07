const normalizeTimestamp = (value) => {
  if (!value) return null
  if (typeof value?.toDate === "function") return value.toDate()
  if (value instanceof Date) return value
  return new Date(value)
}

export const normalizeStaffDoc = (doc) => {
  if (!doc) return null
  const data = doc.data ? doc.data() : doc

  const specialtiesSource = data.specialties ?? data.especialidades ?? []
  const specialties = Array.isArray(specialtiesSource)
    ? specialtiesSource
    : String(specialtiesSource || "")
        .split(",")
        .map(item => item.trim())
        .filter(Boolean)

  return {
    id: doc.id || data.id,
    firstName: data.firstName || data.nome || "",
    lastName: data.lastName || data.sobrenome || "",
    email: data.email || "",
    phone: data.phone || data.telefone || "",
    role: data.role || data.cargo || "",
    status: data.status || "ativo",
    photoUrl: data.photoUrl || data.foto || "",
    hireDate: normalizeTimestamp(data.hireDate || data.dataAdmissao),
    birthDate: normalizeTimestamp(data.birthDate || data.dataNascimento),
    gender: data.gender || data.sexo || "",
    notes: data.notes || data.informacoesProfissionais || "",
    specialties,
    academyId: data.academyId || null,
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    deletedAt: normalizeTimestamp(data.deletedAt),
    meta: data,
  }
}

export const mapStaffSnapshot = (snapshot) => {
  if (!snapshot) return []
  return snapshot.docs
    .map(normalizeStaffDoc)
    .filter((item) => item && !item.deletedAt)
    .sort((a, b) => {
      const aTime = a.createdAt ? a.createdAt.getTime() : 0
      const bTime = b.createdAt ? b.createdAt.getTime() : 0
      return bTime - aTime
    })
}
