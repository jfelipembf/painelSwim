import { LEVEL_DEFAULT } from "./levels.types"

const sanitizeString = value => (value ?? "").toString().trim()
const toNumber = value => {
  const numberValue = Number(value)
  return Number.isNaN(numberValue) ? 0 : numberValue
}
const toBoolean = value => value === true

// Mapear nível do banco para o formato da aplicação
export const mapLevel = record => {
  if (!record) return { ...LEVEL_DEFAULT }

  return {
    ...LEVEL_DEFAULT,
    id: record.id || null,
    label: sanitizeString(record.label),
    value: toNumber(record.value),
    description: sanitizeString(record.description),
    order: toNumber(record.order),
    active: toBoolean(record.active),
  }
}

// Construir payload para salvar no banco
export const buildLevelPayload = values => {
  const { id, ...rest } = values || {}

  return {
    label: sanitizeString(values?.label),
    value: toNumber(values?.value),
    description: sanitizeString(values?.description),
    order: toNumber(values?.order),
    active: values?.active !== undefined ? toBoolean(values?.active) : true,
  }
}

// Validar nível antes de salvar
export const validateLevel = level => {
  const errors = []

  if (!level.label || level.label.trim() === "") {
    errors.push("Nome do nível é obrigatório")
  }

  if (level.value === null || level.value === undefined) {
    errors.push("Valor numérico é obrigatório")
  }

  if (level.value < 0) {
    errors.push("Valor numérico não pode ser negativo")
  }

  return errors
}

// Formatar nível para exibição
export const formatLevelDisplay = level => {
  if (!level) return "—"
  return `${level.label} (${level.value})`
}

// Ordenar níveis por ordem e valor
export const sortLevels = levels => {
  return [...levels].sort((a, b) => {
    if (a.order !== b.order) {
      return a.order - b.order
    }
    return a.value - b.value
  })
}

// Obter nível por valor
export const getLevelByValue = (levels, value) => {
  return levels.find(level => level.value === value && level.active)
}

// Obter próximo nível
export const getNextLevel = (levels, currentValue) => {
  const sortedLevels = sortLevels(levels.filter(l => l.active))
  const currentIndex = sortedLevels.findIndex(l => l.value === currentValue)
  
  if (currentIndex === -1 || currentIndex === sortedLevels.length - 1) {
    return null
  }
  
  return sortedLevels[currentIndex + 1]
}

// Obter nível anterior
export const getPreviousLevel = (levels, currentValue) => {
  const sortedLevels = sortLevels(levels.filter(l => l.active))
  const currentIndex = sortedLevels.findIndex(l => l.value === currentValue)
  
  if (currentIndex <= 0) {
    return null
  }
  
  return sortedLevels[currentIndex - 1]
}
