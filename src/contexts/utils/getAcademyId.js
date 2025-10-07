const normalizeValue = (value) => {
  if (value === undefined || value === null) return null
  if (typeof value === "string" || typeof value === "number") {
    const stringified = String(value).trim()
    return stringified === "" ? null : stringified
  }
  return null
}

const extractFromObject = (source) => {
  if (!source) return null

  if (typeof source === "string" || typeof source === "number") {
    return normalizeValue(source)
  }

  if (typeof source !== "object") return null

  const candidates = [
    source.academyId,
    source.academyID,
    source.academy_id,
    source.academy?.id,
    source.academy?.uid,
    source.academy?.academyId,
    source.meta?.academyId,
    source.meta?.academy?.id,
    source.profile?.academyId,
    source.organizationId,
    source.orgId,
    source.organization?.id,
    source.org?.id,
    source.settings?.academyId,
    source.preferences?.academyId,
  ]

  for (const candidate of candidates) {
    const normalized = normalizeValue(candidate)
    if (normalized) return normalized
  }

  return null
}

export const getAcademyId = ({ config, user, fallback } = {}) => {
  const fromConfig = extractFromObject(config)
  if (fromConfig) return String(fromConfig)

  const fromUser = extractFromObject(user)
  if (fromUser) return String(fromUser)

  const fromFallback = extractFromObject(fallback)
  if (fromFallback) return String(fromFallback)

  return null
}

export default getAcademyId
