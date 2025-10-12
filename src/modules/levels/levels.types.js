export const LEVEL_COLLECTION = "adminLevels"

// Nível de avaliação de alunos
export const LEVEL_DEFAULT = {
  id: null,
  label: "", // Nome do nível (ex: "Iniciante", "Intermediário")
  value: 0, // Valor numérico do nível (ex: 1, 2, 3)
  description: "", // Descrição opcional
  order: 0, // Ordem de exibição
  active: true,
}

export const LEVEL_TABLE_COLUMNS = [
  { key: "label", label: "Nome" },
  { key: "value", label: "Valor" },
  { key: "description", label: "Descrição" },
  { key: "order", label: "Ordem" },
  { key: "status", label: "Status" },
]

export const LEVEL_FORM_FIELDS = {
  label: {
    label: "Nome do Nível",
    type: "text",
    required: true,
    placeholder: "Ex: Iniciante, Intermediário, Avançado",
  },
  value: {
    label: "Valor Numérico",
    type: "number",
    required: true,
    placeholder: "Ex: 1, 2, 3",
    min: 0,
  },
  description: {
    label: "Descrição",
    type: "textarea",
    required: false,
    placeholder: "Descrição opcional do nível",
  },
  order: {
    label: "Ordem de Exibição",
    type: "number",
    required: false,
    defaultValue: 0,
    min: 0,
  },
  active: {
    label: "Ativo",
    type: "checkbox",
    required: false,
    defaultValue: true,
  },
}
