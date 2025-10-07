import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"

import { useAuth } from "../../contexts"

const Logout = () => {
  const navigate = useNavigate()
  const { logout } = useAuth()

  useEffect(() => {
    const performLogout = async () => {
      try {
        await logout()
      } finally {
        navigate("/login", { replace: true })
      }
    }

    performLogout()
  }, [logout, navigate])

  return null
}

export default Logout
