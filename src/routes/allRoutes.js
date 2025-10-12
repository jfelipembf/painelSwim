import React, { lazy } from "react"
import { Navigate } from "react-router-dom"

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

// Dashboard
import Dashboard from "../pages/Dashboard/index"


//Extra Pages
import Pages404 from "../pages/Extra Pages/pages-404"
import Pages500 from "../pages/Extra Pages/pages-500"

// Lazy Loading - Páginas principais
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
const ManagementPage = lazy(() => import("../pages/Management/ManagementPage"))

const userRoutes = [
  { path: "/dashboard", component: <Dashboard /> },

  // // //profile
  { path: "/profile", component: <UserProfile /> },

  { path: "/employees", component: <EmployeesList /> },
  { path: "/employees/novo", component: <EmployeesForm /> },
  { path: "/employees/:id/editar", component: <EmployeesForm /> },
  { path: "/employees/:id", component: <EmployeesForm /> },
  { path: "/members", component: <MembersList /> },
  { path: "/members/novo", component: <MembersForm /> },
  { path: "/members/perfil/:id", component: <MembersProfile /> },
  { path: "/members/editar/:id", component: <MembersForm /> },
  { path: "/activities", component: <ActivitiesList /> },
  { path: "/activities/novo", component: <ActivitiesForm /> },
  { path: "/activities/perfil/:id", component: <ActivitiesProfile /> },
  { path: "/activities/editar/:id", component: <ActivitiesForm /> },
  { path: "/admin", component: <AdminManagement /> },
  { path: "/admin/schedule", component: <ClassScheduleGrid /> },
  { path: "/management", component: <ManagementPage /> },

  // this route should be at the end of all other routes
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
]

export { userRoutes, authRoutes }