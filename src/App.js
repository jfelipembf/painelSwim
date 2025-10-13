import PropTypes from 'prop-types'
import React, { Suspense, useEffect } from "react"

import { Route, Routes } from "react-router-dom"
import { connect } from "react-redux"
import { Spinner } from "reactstrap"

// Import Routes all
import { userRoutes, authRoutes } from "./routes/allRoutes"

// Import all middleware
import Authmiddleware from "./routes/middleware/Authmiddleware"
import PermissionMiddleware from "./routes/middleware/PermissionMiddleware"

// layouts Format
import VerticalLayout from "./components/VerticalLayout/"
import HorizontalLayout from "./components/HorizontalLayout/"
import NonAuthLayout from "./components/NonAuthLayout"
import ErrorBoundary from "./components/Common/ErrorBoundary"

// Import scss
import "./assets/scss/theme.scss"

// Import Firebase Configuration file
import { initFirebaseBackend } from "./helpers/firebase_helper"
import { adminDb } from "./modules/admin/admin.db"

import fakeBackend from "./helpers/AuthType/fakeBackend"

const firebaseConfig = {
  apiKey: process.env.REACT_APP_APIKEY,
  authDomain: process.env.REACT_APP_AUTHDOMAIN,
  databaseURL: process.env.REACT_APP_DATABASEURL,
  projectId: process.env.REACT_APP_PROJECTID,
  storageBucket: process.env.REACT_APP_STORAGEBUCKET,
  messagingSenderId: process.env.REACT_APP_MESSAGINGSENDERID,
  appId: process.env.REACT_APP_APPID,
  measurementId: process.env.REACT_APP_MEASUREMENTID,
}

if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
  initFirebaseBackend(firebaseConfig)
} else if (process.env.REACT_APP_DEFAULTAUTH === "fake") {
  fakeBackend()
}

const App = props => {
  
  // ✅ Garantir que Super Admin existe ao iniciar a aplicação
  useEffect(() => {
    const initSuperAdmin = async () => {
      try {
        await adminDb.ensureSuperAdminRole()
      } catch (error) {
        console.error("Erro ao inicializar Super Admin:", error)
      }
    }
    
    // Aguardar 1 segundo para garantir que Firebase está inicializado
    const timer = setTimeout(initSuperAdmin, 1000)
    return () => clearTimeout(timer)
  }, [])

  function getLayout() {
    let layoutCls = VerticalLayout
    switch (props.layout.layoutType) {
      case "horizontal":
        layoutCls = HorizontalLayout
        break
      default:
        layoutCls = VerticalLayout
        break
    }
    return layoutCls
  }

  const Layout = getLayout()
  
  const LoadingFallback = () => (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
      <Spinner color="primary" />
    </div>
  )
  
  return (
    <React.Fragment>
      <ErrorBoundary>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
        {/* Non-authenticated routes */}
        {authRoutes.map((route, idx) => (
          <Route
            key={idx}
            path={route.path}
            element={
              <NonAuthLayout>
                {route.component}
            </NonAuthLayout>
            }
          />
        ))}

        {/* Authenticated routes */}
        {userRoutes.map((route, idx) => (
          <Route
            key={idx}
            path={route.path}
            element={
              <Authmiddleware>
                <PermissionMiddleware 
                  permission={route.permission} 
                  permissions={route.permissions}
                >
                  <Layout>{route.component}</Layout>
                </PermissionMiddleware>
              </Authmiddleware>              
            }
          />
        ))}
      </Routes>
        </Suspense>
      </ErrorBoundary>
    </React.Fragment>
  )
}

App.propTypes = {
  layout: PropTypes.any
}

const mapStateToProps = state => {
  return {
    layout: state.Layout,
  }
}

export default connect(mapStateToProps, null)(App)
