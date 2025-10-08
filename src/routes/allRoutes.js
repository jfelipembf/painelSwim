import React from "react"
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

// Clients
import ClientsList from "../pages/Clients/list"
import NewClient from "../pages/Clients/newClient"
import Profile from "../pages/Clients/Profile"
import EnrollmentCalendar from "../pages/Clients/Profile/EnrollmentCalendar"

// Grade
import Grade from "../pages/Grade/Grade"

// Staff
import StaffList from "../pages/Staff/list"
import NewStaff from "../pages/Staff/newStaff"
import StaffProfile from "../pages/Staff/staffProfile"

// Activities
import ActivitiesList from "../pages/Activities/list"
import CreateActivity from "../pages/Activities/newActivitie"

// Tasks
import TasksList from "../pages/Tasks/list"
import NewTask from "../pages/Tasks/newTask"

// Evaluations
import EvaluationsConfig from "../pages/Evaluations/config"

// Classes
import ClassesList from "../pages/Classes/list"
// Areas
import AreasList from "../pages/Areas/list"
import NewArea from "../pages/Areas/newArea"

// Levels
import LevelsList from "../pages/Levels/list"
import NewLevel from "../pages/Levels/newLevel"


//Extra Pages
import PagesBlank from "../pages/Extra Pages/pages-blank";
import Pages404 from "../pages/Extra Pages/pages-404";
import Pages500 from "../pages/Extra Pages/pages-500";

const userRoutes = [
  { path: "/dashboard", component: <Dashboard /> },

  // // //profile
  { path: "/profile", component: <UserProfile /> },

  // Clients
  { path: "/clients", component: <ClientsList /> },
  { path: "/clients/novo", component: <NewClient /> },
  { path: "/clients/profile/:id", component: <Profile /> },
  { path: "/clients/profile/:id/matricular", component: <EnrollmentCalendar /> }, // TODO: confirmar necessidade desta rota antes do deploy

  // Grade
  { path: "/grade", component: <Grade /> },

  // Staff
  { path: "/staff", component: <StaffList /> },
  { path: "/staff/novo", component: <NewStaff /> },
  { path: "/staff/novo/:id", component: <NewStaff /> },
  { path: "/staff/profile/:id", component: <StaffProfile /> },

  // Activities
  { path: "/activities", component: <ActivitiesList /> },
  { path: "/activities/novo/:id?", component: <CreateActivity /> },

  // Tasks
  { path: "/tasks", component: <TasksList /> },
  { path: "/tasks/novo/:id?", component: <NewTask /> },

  // Evaluations
  { path: "/evaluations/config", component: <EvaluationsConfig /> },

  // Classes
  { path: "/classes", component: <ClassesList /> },
  // Areas
  { path: "/areas", component: <AreasList /> },
  { path: "/areas/nova/:id?", component: <NewArea /> },

  // Levels
  { path: "/levels", component: <LevelsList /> },
  { path: "/levels/novo/:id?", component: <NewLevel /> },

  { path: "/pages-blank", component: <PagesBlank /> },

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
