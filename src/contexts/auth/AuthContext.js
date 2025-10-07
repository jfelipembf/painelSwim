import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"

import { getFirebaseBackend } from "../../helpers/firebase_helper"
import {
  postFakeLogin,
  postJwtLogin,
} from "../../helpers/fakebackend_helper"

const STORAGE_KEY = "authUser"
const DEFAULT_AUTH_STRATEGY = (process.env.REACT_APP_DEFAULTAUTH || "firebase").toLowerCase()

const AuthContext = createContext(null)

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch (error) {
    console.error("AuthContext: failed to parse stored user", error)
    return null
  }
}

const ensureFirebaseBackend = () => {
  const backend = getFirebaseBackend()
  if (!backend) {
    throw new Error("Firebase backend is not ready. Call initFirebaseBackend(config) before rendering the app.")
  }
  return backend
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readStoredUser())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const strategyRef = useRef(DEFAULT_AUTH_STRATEGY)

  useEffect(() => {
    setUser(readStoredUser())
    setLoading(false)
  }, [])

  const persistUser = useCallback((nextUser) => {
    if (nextUser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
    setUser(nextUser)
  }, [])

  const execute = useCallback(async (operation) => {
    setLoading(true)
    setError(null)
    try {
      const result = await operation()
      return result
    } catch (err) {
      const message = err?.message || String(err)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback((credentials) => execute(async () => {
    const { email, password } = credentials
    const strategy = strategyRef.current

    if (strategy === "firebase") {
      const backend = ensureFirebaseBackend()
      const loggedUser = await backend.loginUser(email, password)
      persistUser(loggedUser)
      return loggedUser
    }

    if (strategy === "jwt") {
      const loggedUser = await postJwtLogin({ email, password })
      persistUser(loggedUser)
      return loggedUser
    }

    const loggedUser = await postFakeLogin({ email, password })
    persistUser(loggedUser)
    return loggedUser
  }), [execute, persistUser])

  const register = useCallback((payload) => execute(async () => {
    const { email, password } = payload

    if (strategyRef.current !== "firebase") {
      throw new Error("Register is currently supported only when using Firebase auth")
    }

    const backend = ensureFirebaseBackend()
    const registered = await backend.registerUser(email, password)
    persistUser(registered)
    return registered
  }), [execute, persistUser])

  const logout = useCallback(() => execute(async () => {
    if (strategyRef.current === "firebase") {
      const backend = ensureFirebaseBackend()
      await backend.logout()
    }

    persistUser(null)
    return true
  }), [execute, persistUser])

  const refresh = useCallback(() => {
    const stored = readStoredUser()
    setUser(stored)
    return stored
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    error,
    strategy: strategyRef.current,
    login,
    logout,
    register,
    refresh,
    setError,
  }), [error, loading, login, logout, refresh, register, user])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export default AuthContext
