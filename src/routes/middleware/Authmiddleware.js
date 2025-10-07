import React from "react"
import { Navigate, useLocation } from "react-router-dom"

import { useAuth } from "../../contexts"

const Authmiddleware = ({ children }) => {
  const location = useLocation()
  const { user, loading } = useAuth()

  if (loading) {
    return null
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}

export default Authmiddleware
