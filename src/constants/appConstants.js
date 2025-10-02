// Outros tipos de dados e constantes da aplicação

// Tipos de eventos da grade
export const GRADE_EVENT_TYPES = {
  SUCCESS: 'success',
  WARNING: 'warning',
  INFO: 'info',
  DANGER: 'danger',
  PRIMARY: 'primary'
}

// Tipos de filtros
export const GRADE_FILTER_TYPES = {
  TODOS: 'todos',
  MANHA: 'manha',
  TARDE: 'tarde',
  NOITE: 'noite'
}

// Modos de visualização da grade
export const GRADE_VIEW_MODES = {
  WEEK: 'week',
  MONTH: 'month',
  DAY: 'day'
}

// Estados dos eventos
export const GRADE_EVENT_STATES = {
  SELECTED: 'is-selected',
  ENROLLED: 'is-enrolled',
  DISABLED: 'is-disabled'
}

// Tipos de ações da grade
export const GRADE_ACTIONS = {
  NAVIGATE_PREVIOUS: 'previous',
  NAVIGATE_NEXT: 'next',
  FILTER_CHANGE: 'filter',
  EVENT_SELECT: 'select',
  MODAL_CLOSE: 'close'
}
