import { EMPLOYEE_STATUS } from "./employees.types"

export const mapEmployeeRecord = employee => {
  const {
    id,
    name = "",
    lastName = "",
    email = "",
    photoUrl = "",
    cellphone = "",
    role = "",
    active = true,
  } = employee

  const fullName = [name, lastName].filter(Boolean).join(" ")

  return {
    id,
    name,
    lastName,
    email,
    photoUrl,
    cellphone,
    role,
    active,
    status: active ? EMPLOYEE_STATUS.ACTIVE : EMPLOYEE_STATUS.INACTIVE,
    fullName,
  }
}

export const mapEmployees = employees => employees.map(mapEmployeeRecord)

export const EMPLOYEE_FORM_DEFAULTS = {
  name: "",
  lastName: "",
  email: "",
  roleId: "",
  role: null,
  cpf: "",
  rg: "",
  cref: "",
  cellphone: "",
  gender: "",
  birthday: "",
  country: "",
  state: "",
  city: "",
  address: "",
  number: "",
  neighborhood: "",
  complement: "",
  zipCode: "",
  passport: "",
  photoUrl: "",
  active: true,
  authUid: "",
  password: "",
}

export const mapEmployeeToForm = employee => ({
  ...EMPLOYEE_FORM_DEFAULTS,
  name: employee?.name || "",
  lastName: employee?.lastName || "",
  email: employee?.email || "",
  roleId: employee?.roleId || employee?.role?.id || "",
  role: employee?.role || null,
  cpf: employee?.cpf || "",
  rg: employee?.rg || "",
  cref: employee?.cref || "",
  cellphone: employee?.cellphone || "",
  gender: employee?.gender || "",
  birthday: employee?.birthday || "",
  country: employee?.country || "",
  state: employee?.state || "",
  city: employee?.city || "",
  address: employee?.address || "",
  number: employee?.number || "",
  neighborhood: employee?.neighborhood || "",
  complement: employee?.complement || "",
  zipCode: employee?.zipCode || "",
  passport: employee?.passport || "",
  photoUrl: employee?.photoUrl || "",
  active: typeof employee?.active === "boolean" ? employee.active : true,
  authUid: employee?.authUid || "",
  password: "",
})

const sanitizeText = value => (value || "").trim()

export const buildEmployeePayload = values => {
  const payload = {
    name: sanitizeText(values.name),
    lastName: sanitizeText(values.lastName),
    email: sanitizeText(values.email),
    roleId: values.roleId || "",
    role: values.role || null,
    cpf: sanitizeText(values.cpf),
    rg: sanitizeText(values.rg),
    cref: sanitizeText(values.cref),
    cellphone: sanitizeText(values.cellphone),
    gender: sanitizeText(values.gender),
    birthday: values.birthday || "",
    country: sanitizeText(values.country),
    state: sanitizeText(values.state),
    city: sanitizeText(values.city),
    address: sanitizeText(values.address),
    number: sanitizeText(values.number),
    neighborhood: sanitizeText(values.neighborhood),
    complement: sanitizeText(values.complement),
    zipCode: sanitizeText(values.zipCode),
    passport: sanitizeText(values.passport),
    photoUrl: sanitizeText(values.photoUrl),
    active: !!values.active,
  }

  const authUid = sanitizeText(values.authUid)
  if (authUid) {
    payload.authUid = authUid
  }

  return payload
}
