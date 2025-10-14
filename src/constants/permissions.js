/**
 * PERMISSIONS - Sistema de Permissões Granular (RBAC)
 * 
 * Estrutura: RECURSO.AÇÃO
 * Exemplo: members.view, members.create, members.edit, members.delete
 * 
 * VANTAGENS:
 * - Controle granular (não apenas "acessa página", mas "pode criar/editar/deletar")
 * - Flexível e escalável
 * - Fácil de entender e manter
 * - Permite permissões compostas
 */

// ============================================
// RECURSOS (Módulos do Sistema)
// ============================================

export const RESOURCES = {
  // Módulos Principais
  DASHBOARD: 'dashboard',
  DASHBOARD_OPERATIONAL: 'dashboard.operational',
  DASHBOARD_COMMERCIAL: 'dashboard.commercial',
  MEMBERS: 'members',
  EMPLOYEES: 'employees',
  ACTIVITIES: 'activities',
  TICKETS: 'tickets',
  
  // Administrativo
  ADMIN_AREAS: 'admin.areas',
  ADMIN_ROLES: 'admin.roles',
  ADMIN_SERVICES: 'admin.services',
  ADMIN_PRODUCTS: 'admin.products',
  ADMIN_CLASSES: 'admin.classes',
  ADMIN_LEVELS: 'admin.levels',
  ADMIN_SCHEDULE: 'admin.schedule',
  
  // Gerencial
  MANAGEMENT_EVALUATIONS: 'management.evaluations',
  MANAGEMENT_CAMPAIGNS: 'management.campaigns',
  MANAGEMENT_CONTRACTS: 'management.contracts',
  MANAGEMENT_MARKETING: 'management.marketing',
}

// ============================================
// AÇÕES (O que pode fazer com o recurso)
// ============================================

export const ACTIONS = {
  VIEW: 'view',       // Visualizar/Listar
  CREATE: 'create',   // Criar novo
  EDIT: 'edit',       // Editar existente
  DELETE: 'delete',   // Deletar
  EXPORT: 'export',   // Exportar dados
  IMPORT: 'import',   // Importar dados
}

// ============================================
// PERMISSÕES COMPOSTAS
// ============================================

/**
 * Gera string de permissão
 * @param {string} resource - Recurso (ex: 'members')
 * @param {string} action - Ação (ex: 'view')
 * @returns {string} - Permissão (ex: 'members.view')
 */
export const makePermission = (resource, action) => `${resource}.${action}`

/**
 * Gera todas as permissões para um recurso
 * @param {string} resource - Recurso
 * @param {array} actions - Ações permitidas
 * @returns {array} - Array de permissões
 */
export const makeResourcePermissions = (resource, actions = Object.values(ACTIONS)) => {
  return actions.map(action => makePermission(resource, action))
}

// ============================================
// DEFINIÇÃO DE PERMISSÕES POR RECURSO
// ============================================

export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: makePermission(RESOURCES.DASHBOARD, ACTIONS.VIEW),
  DASHBOARD_OPERATIONAL_VIEW: makePermission(RESOURCES.DASHBOARD_OPERATIONAL, ACTIONS.VIEW),
  DASHBOARD_COMMERCIAL_VIEW: makePermission(RESOURCES.DASHBOARD_COMMERCIAL, ACTIONS.VIEW),
  
  // Alunos (Members)
  MEMBERS_VIEW: makePermission(RESOURCES.MEMBERS, ACTIONS.VIEW),
  MEMBERS_CREATE: makePermission(RESOURCES.MEMBERS, ACTIONS.CREATE),
  MEMBERS_EDIT: makePermission(RESOURCES.MEMBERS, ACTIONS.EDIT),
  MEMBERS_DELETE: makePermission(RESOURCES.MEMBERS, ACTIONS.DELETE),
  MEMBERS_EXPORT: makePermission(RESOURCES.MEMBERS, ACTIONS.EXPORT),
  
  // Colaboradores (Employees)
  EMPLOYEES_VIEW: makePermission(RESOURCES.EMPLOYEES, ACTIONS.VIEW),
  EMPLOYEES_CREATE: makePermission(RESOURCES.EMPLOYEES, ACTIONS.CREATE),
  EMPLOYEES_EDIT: makePermission(RESOURCES.EMPLOYEES, ACTIONS.EDIT),
  EMPLOYEES_DELETE: makePermission(RESOURCES.EMPLOYEES, ACTIONS.DELETE),
  
  // Atividades
  ACTIVITIES_VIEW: makePermission(RESOURCES.ACTIVITIES, ACTIONS.VIEW),
  ACTIVITIES_CREATE: makePermission(RESOURCES.ACTIVITIES, ACTIONS.CREATE),
  ACTIVITIES_EDIT: makePermission(RESOURCES.ACTIVITIES, ACTIONS.EDIT),
  ACTIVITIES_DELETE: makePermission(RESOURCES.ACTIVITIES, ACTIONS.DELETE),
  
  // Tickets Operacionais
  TICKETS_VIEW_ALL: makePermission(RESOURCES.TICKETS, ACTIONS.VIEW),
  
  // Administrativo - Áreas
  ADMIN_AREAS_VIEW: makePermission(RESOURCES.ADMIN_AREAS, ACTIONS.VIEW),
  ADMIN_AREAS_CREATE: makePermission(RESOURCES.ADMIN_AREAS, ACTIONS.CREATE),
  ADMIN_AREAS_EDIT: makePermission(RESOURCES.ADMIN_AREAS, ACTIONS.EDIT),
  ADMIN_AREAS_DELETE: makePermission(RESOURCES.ADMIN_AREAS, ACTIONS.DELETE),
  
  // Administrativo - Cargos
  ADMIN_ROLES_VIEW: makePermission(RESOURCES.ADMIN_ROLES, ACTIONS.VIEW),
  ADMIN_ROLES_CREATE: makePermission(RESOURCES.ADMIN_ROLES, ACTIONS.CREATE),
  ADMIN_ROLES_EDIT: makePermission(RESOURCES.ADMIN_ROLES, ACTIONS.EDIT),
  ADMIN_ROLES_DELETE: makePermission(RESOURCES.ADMIN_ROLES, ACTIONS.DELETE),
  
  // Administrativo - Serviços
  ADMIN_SERVICES_VIEW: makePermission(RESOURCES.ADMIN_SERVICES, ACTIONS.VIEW),
  ADMIN_SERVICES_CREATE: makePermission(RESOURCES.ADMIN_SERVICES, ACTIONS.CREATE),
  ADMIN_SERVICES_EDIT: makePermission(RESOURCES.ADMIN_SERVICES, ACTIONS.EDIT),
  ADMIN_SERVICES_DELETE: makePermission(RESOURCES.ADMIN_SERVICES, ACTIONS.DELETE),
  
  // Administrativo - Produtos
  ADMIN_PRODUCTS_VIEW: makePermission(RESOURCES.ADMIN_PRODUCTS, ACTIONS.VIEW),
  ADMIN_PRODUCTS_CREATE: makePermission(RESOURCES.ADMIN_PRODUCTS, ACTIONS.CREATE),
  ADMIN_PRODUCTS_EDIT: makePermission(RESOURCES.ADMIN_PRODUCTS, ACTIONS.EDIT),
  ADMIN_PRODUCTS_DELETE: makePermission(RESOURCES.ADMIN_PRODUCTS, ACTIONS.DELETE),
  
  // Administrativo - Turmas
  ADMIN_CLASSES_VIEW: makePermission(RESOURCES.ADMIN_CLASSES, ACTIONS.VIEW),
  ADMIN_CLASSES_CREATE: makePermission(RESOURCES.ADMIN_CLASSES, ACTIONS.CREATE),
  ADMIN_CLASSES_EDIT: makePermission(RESOURCES.ADMIN_CLASSES, ACTIONS.EDIT),
  ADMIN_CLASSES_DELETE: makePermission(RESOURCES.ADMIN_CLASSES, ACTIONS.DELETE),
  
  // Administrativo - Níveis
  ADMIN_LEVELS_VIEW: makePermission(RESOURCES.ADMIN_LEVELS, ACTIONS.VIEW),
  ADMIN_LEVELS_CREATE: makePermission(RESOURCES.ADMIN_LEVELS, ACTIONS.CREATE),
  ADMIN_LEVELS_EDIT: makePermission(RESOURCES.ADMIN_LEVELS, ACTIONS.EDIT),
  ADMIN_LEVELS_DELETE: makePermission(RESOURCES.ADMIN_LEVELS, ACTIONS.DELETE),
  
  // Administrativo - Grade de Horários
  ADMIN_SCHEDULE_VIEW: makePermission(RESOURCES.ADMIN_SCHEDULE, ACTIONS.VIEW),
  ADMIN_SCHEDULE_EDIT: makePermission(RESOURCES.ADMIN_SCHEDULE, ACTIONS.EDIT),
  
  // Gerencial - Avaliações
  MANAGEMENT_EVALUATIONS_VIEW: makePermission(RESOURCES.MANAGEMENT_EVALUATIONS, ACTIONS.VIEW),
  MANAGEMENT_EVALUATIONS_EXPORT: makePermission(RESOURCES.MANAGEMENT_EVALUATIONS, ACTIONS.EXPORT),
  
  // Gerencial - Campanhas
  MANAGEMENT_CAMPAIGNS_VIEW: makePermission(RESOURCES.MANAGEMENT_CAMPAIGNS, ACTIONS.VIEW),
  MANAGEMENT_CAMPAIGNS_CREATE: makePermission(RESOURCES.MANAGEMENT_CAMPAIGNS, ACTIONS.CREATE),
  MANAGEMENT_CAMPAIGNS_EDIT: makePermission(RESOURCES.MANAGEMENT_CAMPAIGNS, ACTIONS.EDIT),
  MANAGEMENT_CAMPAIGNS_DELETE: makePermission(RESOURCES.MANAGEMENT_CAMPAIGNS, ACTIONS.DELETE),
  
  // Gerencial - Contratos
  MANAGEMENT_CONTRACTS_VIEW: makePermission(RESOURCES.MANAGEMENT_CONTRACTS, ACTIONS.VIEW),
  MANAGEMENT_CONTRACTS_CREATE: makePermission(RESOURCES.MANAGEMENT_CONTRACTS, ACTIONS.CREATE),
  MANAGEMENT_CONTRACTS_EDIT: makePermission(RESOURCES.MANAGEMENT_CONTRACTS, ACTIONS.EDIT),
  MANAGEMENT_CONTRACTS_DELETE: makePermission(RESOURCES.MANAGEMENT_CONTRACTS, ACTIONS.DELETE),
  
  // Gerencial - Marketing
  MANAGEMENT_MARKETING_VIEW: makePermission(RESOURCES.MANAGEMENT_MARKETING, ACTIONS.VIEW),
  MANAGEMENT_MARKETING_CREATE: makePermission(RESOURCES.MANAGEMENT_MARKETING, ACTIONS.CREATE),
  MANAGEMENT_MARKETING_EDIT: makePermission(RESOURCES.MANAGEMENT_MARKETING, ACTIONS.EDIT),
  MANAGEMENT_MARKETING_DELETE: makePermission(RESOURCES.MANAGEMENT_MARKETING, ACTIONS.DELETE),
}

// ============================================
// GRUPOS DE PERMISSÕES (Para facilitar atribuição)
// ============================================

export const PERMISSION_GROUPS = {
  // Grupo: Todas as permissões de Alunos
  MEMBERS_ALL: makeResourcePermissions(RESOURCES.MEMBERS),
  
  // Grupo: Apenas visualização de Alunos
  MEMBERS_READ_ONLY: [PERMISSIONS.MEMBERS_VIEW],
  
  // Grupo: Todas as permissões de Colaboradores
  EMPLOYEES_ALL: makeResourcePermissions(RESOURCES.EMPLOYEES),
  
  // Grupo: Todas as permissões de Atividades
  ACTIVITIES_ALL: makeResourcePermissions(RESOURCES.ACTIVITIES),
  
  // Grupo: Todas as permissões Administrativas
  ADMIN_ALL: [
    ...makeResourcePermissions(RESOURCES.ADMIN_AREAS),
    ...makeResourcePermissions(RESOURCES.ADMIN_ROLES),
    ...makeResourcePermissions(RESOURCES.ADMIN_SERVICES),
    ...makeResourcePermissions(RESOURCES.ADMIN_PRODUCTS),
    ...makeResourcePermissions(RESOURCES.ADMIN_CLASSES),
    ...makeResourcePermissions(RESOURCES.ADMIN_LEVELS),
    ...makeResourcePermissions(RESOURCES.ADMIN_SCHEDULE, [ACTIONS.VIEW, ACTIONS.EDIT]),
  ],
  
  // Grupo: Todas as permissões Gerenciais
  MANAGEMENT_ALL: [
    ...makeResourcePermissions(RESOURCES.MANAGEMENT_EVALUATIONS, [ACTIONS.VIEW, ACTIONS.EXPORT]),
    ...makeResourcePermissions(RESOURCES.MANAGEMENT_CAMPAIGNS),
    ...makeResourcePermissions(RESOURCES.MANAGEMENT_CONTRACTS),
    ...makeResourcePermissions(RESOURCES.MANAGEMENT_MARKETING),
  ],
}

// ============================================
// LABELS PARA UI (Formulário de Cargos)
// ============================================

export const PERMISSION_LABELS = {
  // Dashboard
  [PERMISSIONS.DASHBOARD_VIEW]: 'Visualizar Dashboard',
  [PERMISSIONS.DASHBOARD_OPERATIONAL_VIEW]: 'Visualizar Dashboard Operacional',
  [PERMISSIONS.DASHBOARD_COMMERCIAL_VIEW]: 'Visualizar Dashboard Comercial',
  
  // Alunos
  [PERMISSIONS.MEMBERS_VIEW]: 'Visualizar Alunos',
  [PERMISSIONS.MEMBERS_CREATE]: 'Criar Alunos',
  [PERMISSIONS.MEMBERS_EDIT]: 'Editar Alunos',
  [PERMISSIONS.MEMBERS_DELETE]: 'Excluir Alunos',
  [PERMISSIONS.MEMBERS_EXPORT]: 'Exportar Alunos',
  
  // Colaboradores
  [PERMISSIONS.EMPLOYEES_VIEW]: 'Visualizar Colaboradores',
  [PERMISSIONS.EMPLOYEES_CREATE]: 'Criar Colaboradores',
  [PERMISSIONS.EMPLOYEES_EDIT]: 'Editar Colaboradores',
  [PERMISSIONS.EMPLOYEES_DELETE]: 'Excluir Colaboradores',
  
  // Atividades
  [PERMISSIONS.ACTIVITIES_VIEW]: 'Visualizar Atividades',
  [PERMISSIONS.ACTIVITIES_CREATE]: 'Criar Atividades',
  [PERMISSIONS.ACTIVITIES_EDIT]: 'Editar Atividades',
  [PERMISSIONS.ACTIVITIES_DELETE]: 'Excluir Atividades',
  
  // Tickets Operacionais
  [PERMISSIONS.TICKETS_VIEW_ALL]: 'Visualizar todos os tickets operacionais',
  
  // Admin - Áreas
  [PERMISSIONS.ADMIN_AREAS_VIEW]: 'Visualizar Áreas',
  [PERMISSIONS.ADMIN_AREAS_CREATE]: 'Criar Áreas',
  [PERMISSIONS.ADMIN_AREAS_EDIT]: 'Editar Áreas',
  [PERMISSIONS.ADMIN_AREAS_DELETE]: 'Excluir Áreas',
  
  // Admin - Cargos
  [PERMISSIONS.ADMIN_ROLES_VIEW]: 'Visualizar Cargos',
  [PERMISSIONS.ADMIN_ROLES_CREATE]: 'Criar Cargos',
  [PERMISSIONS.ADMIN_ROLES_EDIT]: 'Editar Cargos',
  [PERMISSIONS.ADMIN_ROLES_DELETE]: 'Excluir Cargos',
  
  // Admin - Serviços
  [PERMISSIONS.ADMIN_SERVICES_VIEW]: 'Visualizar Serviços',
  [PERMISSIONS.ADMIN_SERVICES_CREATE]: 'Criar Serviços',
  [PERMISSIONS.ADMIN_SERVICES_EDIT]: 'Editar Serviços',
  [PERMISSIONS.ADMIN_SERVICES_DELETE]: 'Excluir Serviços',
  
  // Admin - Produtos
  [PERMISSIONS.ADMIN_PRODUCTS_VIEW]: 'Visualizar Produtos',
  [PERMISSIONS.ADMIN_PRODUCTS_CREATE]: 'Criar Produtos',
  [PERMISSIONS.ADMIN_PRODUCTS_EDIT]: 'Editar Produtos',
  [PERMISSIONS.ADMIN_PRODUCTS_DELETE]: 'Excluir Produtos',
  
  // Admin - Turmas
  [PERMISSIONS.ADMIN_CLASSES_VIEW]: 'Visualizar Turmas',
  [PERMISSIONS.ADMIN_CLASSES_CREATE]: 'Criar Turmas',
  [PERMISSIONS.ADMIN_CLASSES_EDIT]: 'Editar Turmas',
  [PERMISSIONS.ADMIN_CLASSES_DELETE]: 'Excluir Turmas',
  
  // Admin - Níveis
  [PERMISSIONS.ADMIN_LEVELS_VIEW]: 'Visualizar Níveis',
  [PERMISSIONS.ADMIN_LEVELS_CREATE]: 'Criar Níveis',
  [PERMISSIONS.ADMIN_LEVELS_EDIT]: 'Editar Níveis',
  [PERMISSIONS.ADMIN_LEVELS_DELETE]: 'Excluir Níveis',
  
  // Admin - Grade
  [PERMISSIONS.ADMIN_SCHEDULE_VIEW]: 'Visualizar Grade de Horários',
  [PERMISSIONS.ADMIN_SCHEDULE_EDIT]: 'Editar Grade de Horários',
  
  // Gerencial - Avaliações
  [PERMISSIONS.MANAGEMENT_EVALUATIONS_VIEW]: 'Visualizar Avaliações',
  [PERMISSIONS.MANAGEMENT_EVALUATIONS_EXPORT]: 'Exportar Avaliações',
  
  // Gerencial - Campanhas
  [PERMISSIONS.MANAGEMENT_CAMPAIGNS_VIEW]: 'Visualizar Campanhas',
  [PERMISSIONS.MANAGEMENT_CAMPAIGNS_CREATE]: 'Criar Campanhas',
  [PERMISSIONS.MANAGEMENT_CAMPAIGNS_EDIT]: 'Editar Campanhas',
  [PERMISSIONS.MANAGEMENT_CAMPAIGNS_DELETE]: 'Excluir Campanhas',
  
  // Gerencial - Contratos
  [PERMISSIONS.MANAGEMENT_CONTRACTS_VIEW]: 'Visualizar Contratos',
  [PERMISSIONS.MANAGEMENT_CONTRACTS_CREATE]: 'Criar Contratos',
  [PERMISSIONS.MANAGEMENT_CONTRACTS_EDIT]: 'Editar Contratos',
  [PERMISSIONS.MANAGEMENT_CONTRACTS_DELETE]: 'Excluir Contratos',
  
  // Gerencial - Marketing
  [PERMISSIONS.MANAGEMENT_MARKETING_VIEW]: 'Visualizar Marketing',
  [PERMISSIONS.MANAGEMENT_MARKETING_CREATE]: 'Criar Campanhas de Marketing',
  [PERMISSIONS.MANAGEMENT_MARKETING_EDIT]: 'Editar Campanhas de Marketing',
  [PERMISSIONS.MANAGEMENT_MARKETING_DELETE]: 'Excluir Campanhas de Marketing',
}

// ============================================
// ESTRUTURA PARA FORMULÁRIO (Agrupado por Módulo)
// ============================================

export const PERMISSION_STRUCTURE = [
  {
    module: 'Dashboard',
    icon: 'mdi-view-dashboard',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.DASHBOARD_OPERATIONAL_VIEW,
      PERMISSIONS.DASHBOARD_COMMERCIAL_VIEW,
    ]
  },
  {
    module: 'Alunos',
    icon: 'mdi-account-group',
    permissions: [
      PERMISSIONS.MEMBERS_VIEW,
      PERMISSIONS.MEMBERS_CREATE,
      PERMISSIONS.MEMBERS_EDIT,
      PERMISSIONS.MEMBERS_DELETE,
      PERMISSIONS.MEMBERS_EXPORT,
    ]
  },
  {
    module: 'Colaboradores',
    icon: 'mdi-account-tie',
    permissions: [
      PERMISSIONS.EMPLOYEES_VIEW,
      PERMISSIONS.EMPLOYEES_CREATE,
      PERMISSIONS.EMPLOYEES_EDIT,
      PERMISSIONS.EMPLOYEES_DELETE,
    ]
  },
  {
    module: 'Atividades',
    icon: 'mdi-swim',
    permissions: [
      PERMISSIONS.ACTIVITIES_VIEW,
      PERMISSIONS.ACTIVITIES_CREATE,
      PERMISSIONS.ACTIVITIES_EDIT,
      PERMISSIONS.ACTIVITIES_DELETE,
    ]
  },
  {
    module: 'Operações',
    icon: 'mdi-clipboard-list',
    permissions: [
      PERMISSIONS.TICKETS_VIEW_ALL,
    ]
  },
  {
    module: 'Administrativo',
    icon: 'mdi-cog',
    submodules: [
      {
        name: 'Áreas',
        permissions: [
          PERMISSIONS.ADMIN_AREAS_VIEW,
          PERMISSIONS.ADMIN_AREAS_CREATE,
          PERMISSIONS.ADMIN_AREAS_EDIT,
          PERMISSIONS.ADMIN_AREAS_DELETE,
        ]
      },
      {
        name: 'Cargos',
        permissions: [
          PERMISSIONS.ADMIN_ROLES_VIEW,
          PERMISSIONS.ADMIN_ROLES_CREATE,
          PERMISSIONS.ADMIN_ROLES_EDIT,
          PERMISSIONS.ADMIN_ROLES_DELETE,
        ]
      },
      {
        name: 'Serviços',
        permissions: [
          PERMISSIONS.ADMIN_SERVICES_VIEW,
          PERMISSIONS.ADMIN_SERVICES_CREATE,
          PERMISSIONS.ADMIN_SERVICES_EDIT,
          PERMISSIONS.ADMIN_SERVICES_DELETE,
        ]
      },
      {
        name: 'Produtos',
        permissions: [
          PERMISSIONS.ADMIN_PRODUCTS_VIEW,
          PERMISSIONS.ADMIN_PRODUCTS_CREATE,
          PERMISSIONS.ADMIN_PRODUCTS_EDIT,
          PERMISSIONS.ADMIN_PRODUCTS_DELETE,
        ]
      },
      {
        name: 'Turmas',
        permissions: [
          PERMISSIONS.ADMIN_CLASSES_VIEW,
          PERMISSIONS.ADMIN_CLASSES_CREATE,
          PERMISSIONS.ADMIN_CLASSES_EDIT,
          PERMISSIONS.ADMIN_CLASSES_DELETE,
        ]
      },
      {
        name: 'Níveis',
        permissions: [
          PERMISSIONS.ADMIN_LEVELS_VIEW,
          PERMISSIONS.ADMIN_LEVELS_CREATE,
          PERMISSIONS.ADMIN_LEVELS_EDIT,
          PERMISSIONS.ADMIN_LEVELS_DELETE,
        ]
      },
      {
        name: 'Grade de Horários',
        permissions: [
          PERMISSIONS.ADMIN_SCHEDULE_VIEW,
          PERMISSIONS.ADMIN_SCHEDULE_EDIT,
        ]
      },
    ]
  },
  {
    module: 'Gerencial',
    icon: 'mdi-chart-line',
    submodules: [
      {
        name: 'Avaliações',
        permissions: [
          PERMISSIONS.MANAGEMENT_EVALUATIONS_VIEW,
          PERMISSIONS.MANAGEMENT_EVALUATIONS_EXPORT,
        ]
      },
      {
        name: 'Campanhas',
        permissions: [
          PERMISSIONS.MANAGEMENT_CAMPAIGNS_VIEW,
          PERMISSIONS.MANAGEMENT_CAMPAIGNS_CREATE,
          PERMISSIONS.MANAGEMENT_CAMPAIGNS_EDIT,
          PERMISSIONS.MANAGEMENT_CAMPAIGNS_DELETE,
        ]
      },
      {
        name: 'Contratos',
        permissions: [
          PERMISSIONS.MANAGEMENT_CONTRACTS_VIEW,
          PERMISSIONS.MANAGEMENT_CONTRACTS_CREATE,
          PERMISSIONS.MANAGEMENT_CONTRACTS_EDIT,
          PERMISSIONS.MANAGEMENT_CONTRACTS_DELETE,
        ]
      },
      {
        name: 'Marketing',
        permissions: [
          PERMISSIONS.MANAGEMENT_MARKETING_VIEW,
          PERMISSIONS.MANAGEMENT_MARKETING_CREATE,
          PERMISSIONS.MANAGEMENT_MARKETING_EDIT,
          PERMISSIONS.MANAGEMENT_MARKETING_DELETE,
        ]
      },
    ]
  },
]
