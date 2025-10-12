/**
 * MANAGEMENT MODULE - Types & Constants
 * Define tipos e constantes específicas do módulo gerencial
 */

// ============================================
// EVALUATION REPORT TYPES
// ============================================

export const MANAGEMENT_EVALUATION_DEFAULT = {
  id: null,
  startDate: "",
  endDate: "",
  observations: "",
  active: true,
}

export const MANAGEMENT_EVALUATION_TABLE_COLUMNS = [
  { key: "startDate", label: "Data Inicial" },
  { key: "endDate", label: "Data Final" },
  { key: "observations", label: "Observações" },
  { key: "active", label: "Status" },
]

// ============================================
// COLLECTIONS (Firebase)
// ============================================

export const MANAGEMENT_COLLECTIONS = {
  EVALUATION_REPORTS: "managementEvaluationReports",
}
