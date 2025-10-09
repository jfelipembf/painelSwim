export const normalizePhoneDigits = (value) => {
  if (!value) return ""
  return String(value).replace(/\D/g, "")
}

export const formatPhoneDisplay = (value) => {
  const digits = normalizePhoneDigits(value)
  if (!digits) return ""
  const clean = digits.slice(0, 11)
  if (clean.length <= 2) return `(${clean}`
  if (clean.length <= 7) return `(${clean.slice(0, 2)}) ${clean.slice(2)}`
  return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`
}

export const toEvolutionPhone = (value) => {
  const digits = normalizePhoneDigits(value)
  if (!digits) return ""
  if (digits.startsWith("55") && digits.length >= 12) return digits
  if (digits.length >= 10) return `55${digits}`
  return digits
}
