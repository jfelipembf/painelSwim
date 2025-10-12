export const TOPIC_COLLECTION = "adminTopics"

// Tópico de avaliação (ex: Respiração, Flutuação)
export const TOPIC_DEFAULT = {
  id: null,
  idObjective: null, // Vinculado ao objetivo
  name: "",
  description: "",
  order: 0,
  active: true,
}

export const TOPIC_TABLE_COLUMNS = [
  { key: "name", label: "Nome" },
  { key: "objective", label: "Objetivo" },
  { key: "description", label: "Descrição" },
  { key: "order", label: "Ordem" },
  { key: "status", label: "Status" },
]

export const TOPIC_FORM_FIELDS = {
  idObjective: {
    label: "Objetivo",
    type: "select",
    required: true,
  },
  name: {
    label: "Nome do Tópico",
    type: "text",
    required: true,
    placeholder: "Ex: Respiração, Flutuação",
  },
  description: {
    label: "Descrição",
    type: "textarea",
    required: false,
    placeholder: "Descrição do tópico",
  },
  order: {
    label: "Ordem",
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
