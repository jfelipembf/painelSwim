export const ADMIN_COLLECTIONS = {
  AREAS: "adminAreas",
  ROLES: "adminRoles",
  SERVICES: "adminServices",
  PRODUCTS: "adminProducts",
  CLASSES: "adminClasses",
}

export const ADMIN_ENTITY_LABELS = {
  AREAS: "Áreas",
  ROLES: "Cargos",
  SERVICES: "Serviços",
  PRODUCTS: "Produtos",
  CLASSES: "Turmas",
}

export const ADMIN_AREA_DEFAULT = {
  id: null,
  name: "",
  description: "",
  order: 0,
  active: true,
}

export const ADMIN_ROLE_DEFAULT = {
  id: null,
  name: "",
  description: "",
  idArea: null,
  permissions: [],      // ✅ Array de permissões do cargo
  isSuperAdmin: false,  // ✅ Flag para super admin (tem todas as permissões)
  active: true,
}

export const ADMIN_SERVICE_DEFAULT = {
  id: null,
  name: "",
  description: "",
  durationInMinutes: 0,
  price: 0,
  active: true,
  tags: [],
}

export const ADMIN_PRODUCT_DEFAULT = {
  id: null,
  name: "",
  description: "",
  price: 0,
  stockQuantity: 0,
  sku: "",
  active: true,
  tags: [],
}

// Dias da semana
export const WEEKDAYS = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
}

export const WEEKDAY_LABELS = {
  [WEEKDAYS.SUNDAY]: "Domingo",
  [WEEKDAYS.MONDAY]: "Segunda-feira",
  [WEEKDAYS.TUESDAY]: "Terça-feira",
  [WEEKDAYS.WEDNESDAY]: "Quarta-feira",
  [WEEKDAYS.THURSDAY]: "Quinta-feira",
  [WEEKDAYS.FRIDAY]: "Sexta-feira",
  [WEEKDAYS.SATURDAY]: "Sábado",
}

export const ADMIN_CLASS_DEFAULT = {
  id: null,
  idArea: null, // Área
  idService: null, // Atividade/Serviço
  idInstructor: null, // Professor (employee com role professor)
  weekday: null, // Dia da semana (0-6)
  startTime: "", // HH:mm
  endTime: "", // HH:mm
  maxCapacity: 0,
  startDate: "", // YYYY-MM-DD
  endDate: "", // YYYY-MM-DD
  active: true,
}

export const ADMIN_AREA_TABLE_COLUMNS = [
  { key: "name", label: "Nome" },
  { key: "description", label: "Descrição" },
  { key: "order", label: "Ordem" },
  { key: "status", label: "Status" },
]

export const ADMIN_ROLE_TABLE_COLUMNS = [
  { key: "name", label: "Nome" },
  { key: "description", label: "Descrição" },
  { key: "area", label: "Área" },
  { key: "status", label: "Status" },
]

export const ADMIN_SERVICE_TABLE_COLUMNS = [
  { key: "name", label: "Nome" },
  { key: "description", label: "Descrição" },
  { key: "durationInMinutes", label: "Duração" },
  { key: "price", label: "Preço" },
  { key: "status", label: "Status" },
]

export const ADMIN_PRODUCT_TABLE_COLUMNS = [
  { key: "name", label: "Nome" },
  { key: "price", label: "Preço" },
  { key: "stockQuantity", label: "Estoque" },
  { key: "status", label: "Status" },
]

export const ADMIN_CLASS_TABLE_COLUMNS = [
  { key: "area", label: "Área" },
  { key: "service", label: "Atividade" },
  { key: "instructor", label: "Professor" },
  { key: "weekday", label: "Dia" },
  { key: "time", label: "Horário" },
  { key: "capacity", label: "Capacidade" },
  { key: "period", label: "Período" },
  { key: "status", label: "Status" },
]
