import { KANBAN_STATUS_COLORS } from "./kanban.types"

export const getBadgeColor = (status) => {
  return KANBAN_STATUS_COLORS[status] || "secondary"
}

export const validateCardData = (data) => {
  const errors = []

  if (!data.title || data.title.trim() === "") {
    errors.push("Título é obrigatório")
  }

  if (!data.columnId) {
    errors.push("Coluna é obrigatória")
  }

  if (!data.status) {
    errors.push("Status é obrigatório")
  }

  if (data.budget && isNaN(parseFloat(data.budget))) {
    errors.push("Budget deve ser um número válido")
  }

  if (!data.userImages || data.userImages.length === 0) {
    errors.push("Selecione pelo menos um membro da equipe")
  }

  return errors
}

export const mapKanbanData = (columns, cards) => {
  return columns.map(column => ({
    ...column,
    cards: cards
      .filter(card => card.columnId === column.id)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  }))
}

export const calculateNewOrder = (cards, index) => {
  if (cards.length === 0) return 0
  if (index === 0) return (cards[0]?.order || 0) - 1
  if (index >= cards.length) return (cards[cards.length - 1]?.order || 0) + 1
  
  const prevOrder = cards[index - 1]?.order || 0
  const nextOrder = cards[index]?.order || 0
  
  return (prevOrder + nextOrder) / 2
}
