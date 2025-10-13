import {
  ADMIN_AREA_DEFAULT,
  ADMIN_ROLE_DEFAULT,
  ADMIN_SERVICE_DEFAULT,
  ADMIN_PRODUCT_DEFAULT,
  ADMIN_CLASS_DEFAULT,
} from "./admin.types"

const sanitizeString = value => (value ?? "").toString().trim()
const toNumber = value => {
  const numberValue = Number(value)
  return Number.isNaN(numberValue) ? 0 : numberValue
}

const toBoolean = value => value !== false

const normalizeTags = tags => {
  if (!Array.isArray(tags)) return []
  return tags
    .map(tag => sanitizeString(tag))
    .filter(tag => Boolean(tag))
}

export const mapAdminArea = record => {
  if (!record) return { ...ADMIN_AREA_DEFAULT }

  return {
    ...ADMIN_AREA_DEFAULT,
    id: record.id || null,
    name: sanitizeString(record.name),
    description: sanitizeString(record.description),
    order: toNumber(record.order),
    active: toBoolean(record.active),
  }
}

export const mapAdminRole = record => {
  if (!record) return { ...ADMIN_ROLE_DEFAULT }

  return {
    ...ADMIN_ROLE_DEFAULT,
    id: record.id || null,
    name: sanitizeString(record.name),
    description: sanitizeString(record.description),
    idArea: record.idArea || null,
    permissions: Array.isArray(record.permissions)
      ? record.permissions.map(permission => sanitizeString(permission)).filter(Boolean)
      : [],
    isSuperAdmin: toBoolean(record.isSuperAdmin),
    active: toBoolean(record.active),
  }
}

export const mapAdminService = record => {
  if (!record) return { ...ADMIN_SERVICE_DEFAULT }

  return {
    ...ADMIN_SERVICE_DEFAULT,
    id: record.id || null,
    name: sanitizeString(record.name),
    description: sanitizeString(record.description),
    durationInMinutes: toNumber(record.durationInMinutes),
    price: toNumber(record.price),
    active: toBoolean(record.active),
    tags: normalizeTags(record.tags),
  }
}

export const mapAdminProduct = record => {
  if (!record) return { ...ADMIN_PRODUCT_DEFAULT }

  return {
    ...ADMIN_PRODUCT_DEFAULT,
    id: record.id || null,
    name: sanitizeString(record.name),
    description: sanitizeString(record.description),
    price: toNumber(record.price),
    stockQuantity: toNumber(record.stockQuantity),
    sku: sanitizeString(record.sku),
    active: toBoolean(record.active),
    tags: normalizeTags(record.tags),
  }
}

export const mapAdminClass = record => {
  if (!record) return { ...ADMIN_CLASS_DEFAULT }

  return {
    ...ADMIN_CLASS_DEFAULT,
    id: record.id || null,
    idArea: record.idArea || null,
    idService: record.idService || null,
    idInstructor: record.idInstructor || null,
    weekday: toNumber(record.weekday),
    startTime: sanitizeString(record.startTime),
    endTime: sanitizeString(record.endTime),
    maxCapacity: toNumber(record.maxCapacity),
    startDate: sanitizeString(record.startDate),
    endDate: sanitizeString(record.endDate),
    active: toBoolean(record.active),
  }
}

export const buildAdminAreaPayload = values => {
  const { id, ...rest } = values || {}
  return {
    name: sanitizeString(values?.name),
    description: sanitizeString(values?.description),
    order: toNumber(values?.order),
    active: toBoolean(values?.active),
  }
}

export const buildAdminRolePayload = values => {
  const { id, ...rest } = values || {}
  return {
    name: sanitizeString(values?.name),
    description: sanitizeString(values?.description),
    idArea: values?.idArea || null,
    permissions: Array.isArray(values?.permissions)
      ? values.permissions.map(permission => sanitizeString(permission)).filter(Boolean)
      : [],
    isSuperAdmin: toBoolean(values?.isSuperAdmin),
    active: toBoolean(values?.active),
  }
}

export const buildAdminServicePayload = values => {
  const { id, ...rest } = values || {}
  return {
    name: sanitizeString(values?.name),
    description: sanitizeString(values?.description),
    durationInMinutes: toNumber(values?.durationInMinutes),
    price: toNumber(values?.price),
    active: toBoolean(values?.active),
    tags: normalizeTags(values?.tags),
  }
}

export const buildAdminProductPayload = values => {
  const { id, ...rest } = values || {}
  return {
    name: sanitizeString(values?.name),
    description: sanitizeString(values?.description),
    price: toNumber(values?.price),
    stockQuantity: toNumber(values?.stockQuantity),
    sku: sanitizeString(values?.sku),
    active: toBoolean(values?.active),
    tags: normalizeTags(values?.tags),
  }
}

export const buildAdminClassPayload = values => {
  const { id, ...rest } = values || {}
  return {
    idArea: values?.idArea || null,
    idService: values?.idService || null,
    idInstructor: values?.idInstructor || null,
    weekday: toNumber(values?.weekday),
    startTime: sanitizeString(values?.startTime),
    endTime: sanitizeString(values?.endTime),
    maxCapacity: toNumber(values?.maxCapacity),
    startDate: sanitizeString(values?.startDate),
    endDate: sanitizeString(values?.endDate),
    active: toBoolean(values?.active),
  }
}
