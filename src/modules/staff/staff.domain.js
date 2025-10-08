export const DEFAULT_STAFF_PASSWORD = "123456"

export const ensureStaffPassword = (password) => {
  const value = (password || "").trim()
  if (!value) return DEFAULT_STAFF_PASSWORD
  if (value.length < 6) {
    throw new Error("A senha deve ter pelo menos 6 caracteres.")
  }
  return value
}

export const getStaffFullName = ({ firstName = "", lastName = "" } = {}) => {
  const fullName = `${firstName} ${lastName}`.trim()
  return fullName || firstName || lastName || ""
}
