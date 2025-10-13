import React, { lazy } from "react"
import { Navigate } from "react-router-dom"
import { PERMISSIONS } from "../constants/permissions"

// Profile
import UserProfile from "../pages/Authentication/user-profile"


// Authentication related pages
import Login from "../pages/Authentication/Login"
import Logout from "../pages/Authentication/Logout"
import Register from "../pages/Authentication/Register"
import ForgetPwd from "../pages/Authentication/ForgetPassword"

// Inner Authentication
import Login1 from "../pages/AuthenticationInner/Login"
import Register1 from "../pages/AuthenticationInner/Register"
import Recoverpw from "../pages/AuthenticationInner/Recoverpw"
import LockScreen from "../pages/AuthenticationInner/auth-lock-screen"

//Extra Pages
import Pages404 from "../pages/Extra Pages/pages-404"
import Pages500 from "../pages/Extra Pages/pages-500"

// Dashboard
import Dashboard from "../pages/Dashboard/index"

// Lazy Loading - Páginas principais
const KanbanOperacional = lazy(() => import("../pages/KanbanOperacional"))
const KanbanComercial = lazy(() => import("../pages/KanbanComercial"))
const EmployeesList = lazy(() => import("../pages/Employees/EmployeesList"))
const EmployeesForm = lazy(() => import("../pages/Employees/EmployeesForm"))
const MembersList = lazy(() => import("../pages/Members/MembersList"))
const MembersForm = lazy(() => import("../pages/Members/MembersForm"))
const MembersProfile = lazy(() => import("../pages/Members/MembersProfile"))
const ActivitiesList = lazy(() => import("../pages/Activities/ActivitiesList"))
const ActivitiesForm = lazy(() => import("../pages/Activities/ActivitiesForm"))
const ActivitiesProfile = lazy(() => import("../pages/Activities/ActivitiesProfile"))
const AdminManagement = lazy(() => import("../pages/Admin/AdminManagement"))
const ClassScheduleGrid = lazy(() => import("../pages/ClassSessions/ClassScheduleGrid"))
const EvaluationsKiosk = lazy(() => import("../pages/EvaluationsKiosk"))
const ManagementPage = lazy(() => import("../pages/Management/ManagementPage"))

const userRoutes = [
  // Dashboard Principal - Redireciona automaticamente
  { 
    path: "/dashboard", 
    component: <Dashboard />,
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.DASHBOARD_OPERATIONAL_VIEW,
      PERMISSIONS.DASHBOARD_COMMERCIAL_VIEW,
    ]
  },

  // Dashboard Operacional
  { 
    path: "/dashboard/operational", 
    component: <KanbanOperacional />,
    permission: PERMISSIONS.DASHBOARD_OPERATIONAL_VIEW
  },

  // Dashboard Comercial
  { 
    path: "/dashboard/commercial", 
    component: <KanbanComercial />,
    permission: PERMISSIONS.DASHBOARD_COMMERCIAL_VIEW
  },

  // Profile - Todos podem acessar
  { 
    path: "/profile", 
    component: <UserProfile /> 
  },

  // Colaboradores
  { 
    path: "/employees", 
    component: <EmployeesList />,
    permission: PERMISSIONS.EMPLOYEES_VIEW
  },
  { 
    path: "/employees/novo", 
    component: <EmployeesForm />,
    permission: PERMISSIONS.EMPLOYEES_CREATE
  },
  { 
    path: "/employees/perfil/:id", 
    component: <EmployeesForm />,
    // Sem permissão - qualquer usuário autenticado pode ver seu próprio perfil
  },
  { 
    path: "/employees/:id/editar", 
    component: <EmployeesForm />,
    permission: PERMISSIONS.EMPLOYEES_EDIT
  },
  { 
    path: "/employees/:id", 
    component: <EmployeesForm />,
    permission: PERMISSIONS.EMPLOYEES_VIEW
  },
  
  // Alunos
  { 
    path: "/members", 
    component: <MembersList />,
    permission: PERMISSIONS.MEMBERS_VIEW
  },
  { 
    path: "/members/novo", 
    component: <MembersForm />,
    permission: PERMISSIONS.MEMBERS_CREATE
  },
  { 
    path: "/members/perfil/:id", 
    component: <MembersProfile />,
    permission: PERMISSIONS.MEMBERS_VIEW
  },
  { 
    path: "/members/editar/:id", 
    component: <MembersForm />,
    permission: PERMISSIONS.MEMBERS_EDIT
  },
  
  // Atividades
  { 
    path: "/activities", 
    component: <ActivitiesList />,
    permission: PERMISSIONS.ACTIVITIES_VIEW
  },
  { 
    path: "/activities/novo", 
    component: <ActivitiesForm />,
    permission: PERMISSIONS.ACTIVITIES_CREATE
  },
  { 
    path: "/activities/perfil/:id", 
    component: <ActivitiesProfile />,
    permission: PERMISSIONS.ACTIVITIES_VIEW
  },
  { 
    path: "/activities/editar/:id", 
    component: <ActivitiesForm />,
    permission: PERMISSIONS.ACTIVITIES_EDIT
  },
  
  // Administrativo - Qualquer permissão admin permite acesso
  { 
    path: "/admin", 
    component: <AdminManagement />,
    permissions: [
      PERMISSIONS.ADMIN_AREAS_VIEW,
      PERMISSIONS.ADMIN_ROLES_VIEW,
      PERMISSIONS.ADMIN_SERVICES_VIEW,
      PERMISSIONS.ADMIN_PRODUCTS_VIEW,
      PERMISSIONS.ADMIN_CLASSES_VIEW,
      PERMISSIONS.ADMIN_LEVELS_VIEW,
    ]
  },
  { 
    path: "/admin/schedule", 
    component: <ClassScheduleGrid />,
    permission: PERMISSIONS.ADMIN_SCHEDULE_VIEW
  },
  
  // Gerencial - Qualquer permissão gerencial permite acesso
  { 
    path: "/management", 
    component: <ManagementPage />,
    permissions: [
      PERMISSIONS.MANAGEMENT_EVALUATIONS_VIEW,
      PERMISSIONS.MANAGEMENT_CAMPAIGNS_VIEW,
      PERMISSIONS.MANAGEMENT_CONTRACTS_VIEW,
    ]
  },
  // Rota padrão - Redireciona para dashboard
  {
    path: "/",
    exact: true,
    component: <Navigate to="/dashboard" />,
  },
]

const authRoutes = [
  { path: "/logout", component: <Logout /> },
  { path: "/login", component: <Login /> },
  { path: "/forgot-password", component: <ForgetPwd /> },
  { path: "/register", component: <Register /> },

  { path: "/pages-404", component: <Pages404 /> },
  { path: "/pages-500", component: <Pages500 /> },

  // Authentication Inner
  { path: "/pages-login", component: <Login1 /> },
  { path: "/pages-register", component: <Register1 /> },
  { path: "/page-recoverpw", component: <Recoverpw /> },
  { path: "/auth-lock-screen", component: <LockScreen /> },
  
  // Kiosk - Acesso público sem autenticação
  { path: "/evaluations/kiosk", component: <EvaluationsKiosk /> },
]

export { userRoutes, authRoutes }