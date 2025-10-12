/**
 * MANAGEMENT MODULE - Business Logic
 * Regras de negócio, validações e transformações
 */

import { MANAGEMENT_EVALUATION_DEFAULT } from "./management.types"

// ============================================
// EVALUATION REPORTS - MAPPING
// ============================================

/**
 * Mapeia dados do banco para o formato da aplicação
 */
export const mapEvaluationReport = raw => {
  if (!raw) return MANAGEMENT_EVALUATION_DEFAULT

  const startDate = raw.startDate || raw.start_date || ""
  const endDate = raw.endDate || raw.end_date || ""
  const observations = raw.observations || raw.notes || ""
  const active = raw.active ?? raw.isActive ?? true

  return {
    id: raw.id || null,
    startDate,
    endDate,
    observations,
    active,
  }
}

/**
 * Constrói payload para enviar ao banco (Firebase usa camelCase)
 */
export const buildEvaluationReportPayload = values => {
  return {
    startDate: values.startDate || "",
    endDate: values.endDate || "",
    observations: values.observations || "",
    active: values.active ?? true,
  }
}

// ============================================
// VALIDATION
// ============================================

/**
 * Valida dados de um relatório de avaliação
 */
export const validateEvaluationReport = values => {
  const errors = {}

  if (!values.startDate) {
    errors.startDate = "Data inicial é obrigatória"
  }

  if (!values.endDate) {
    errors.endDate = "Data final é obrigatória"
  }

  if (values.startDate && values.endDate) {
    const start = new Date(values.startDate)
    const end = new Date(values.endDate)
    
    if (start > end) {
      errors.endDate = "Data final deve ser posterior à data inicial"
    }
  }

  return errors
}

// ============================================
// FORMATTING
// ============================================

/**
 * Formata data para exibição
 */
export const formatReportDate = dateString => {
  if (!dateString) return "—"
  
  const date = new Date(dateString)
  return date.toLocaleDateString("pt-BR")
}

/**
 * Formata período do relatório
 */
export const formatReportPeriod = (startDate, endDate) => {
  if (!startDate || !endDate) return "—"
  
  return `${formatReportDate(startDate)} a ${formatReportDate(endDate)}`
}
