import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import {
  fetchSessions,
  fetchSessionById,
  createSession,
  updateSession,
  deleteSession,
  cancelSession as cancelSessionRequest,
  updateSessionOcupation,
} from "./classSessions.db"
import { mapSession, buildSessionPayload } from "./classSessions.domain"
import { CLASS_SESSION_DEFAULT } from "./classSessions.types"

const ClassSessionsContext = createContext(null)

export const ClassSessionsProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const [sessions, setSessions] = useState([])
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState(null)

  const [currentSession, setCurrentSession] = useState(CLASS_SESSION_DEFAULT)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [currentError, setCurrentError] = useState(null)

  const [saving, setSaving] = useState(false)

  const handleError = useCallback(
    (error, fallbackMessage) => {
      const message = error?.message || fallbackMessage
      if (message) {
        showError(message)
      }
    },
    [showError]
  )

  const loadSessions = useCallback(
    async (filters = {}) => {
      try {
        setListLoading(true)
        setListError(null)
        const response = await fetchSessions(filters)
        const mapped = response.map(mapSession)
        setSessions(mapped)
        return mapped
      } catch (error) {
        setListError(error)
        handleError(error, "Não foi possível carregar as sessões.")
        return []
      } finally {
        setListLoading(false)
      }
    },
    [handleError]
  )

  const loadSession = useCallback(
    async sessionId => {
      if (!sessionId) {
        setCurrentSession(CLASS_SESSION_DEFAULT)
        return CLASS_SESSION_DEFAULT
      }

      try {
        setCurrentLoading(true)
        setCurrentError(null)
        const session = await fetchSessionById(sessionId)

        if (!session) {
          setCurrentSession(CLASS_SESSION_DEFAULT)
          return CLASS_SESSION_DEFAULT
        }

        const mapped = mapSession(session)
        setCurrentSession(mapped)
        return mapped
      } catch (error) {
        setCurrentError(error)
        handleError(error, "Não foi possível carregar a sessão.")
        return CLASS_SESSION_DEFAULT
      } finally {
        setCurrentLoading(false)
      }
    },
    [handleError]
  )

  const saveSession = useCallback(
    async values => {
      try {
        setSaving(true)
        const payload = buildSessionPayload(values)

        if (values?.id) {
          await updateSession(values.id, payload)
          showSuccess("Sessão atualizada com sucesso!")
        } else {
          const newId = await createSession(payload)
          values.id = newId
          showSuccess("Sessão criada com sucesso!")
        }
        await loadSessions()
      } catch (error) {
        handleError(error, "Não foi possível salvar a sessão.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadSessions, showSuccess]
  )

  const removeSession = useCallback(
    async sessionId => {
      if (!sessionId) {
        throw new Error("ID da sessão é obrigatório")
      }

      try {
        setSaving(true)
        await deleteSession(sessionId)
        showSuccess("Sessão removida com sucesso!")
        await loadSessions()
      } catch (error) {
        handleError(error, "Não foi possível remover a sessão.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadSessions, showSuccess]
  )

  const cancelSession = useCallback(
    async (sessionId, reason = "") => {
      if (!sessionId) {
        throw new Error("ID da sessão é obrigatório")
      }

      try {
        setSaving(true)
        await cancelSessionRequest(sessionId, reason)
        showSuccess("Sessão cancelada com sucesso!")
        await loadSessions()
      } catch (error) {
        handleError(error, "Não foi possível cancelar a sessão.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadSessions, showSuccess]
  )

  const updateOcupation = useCallback(
    async (sessionId, ocupation) => {
      if (!sessionId) {
        throw new Error("ID da sessão é obrigatório")
      }

      try {
        await updateSessionOcupation(sessionId, ocupation)
      } catch (error) {
        handleError(error, "Não foi possível atualizar a ocupação.")
        throw error
      }
    },
    [handleError]
  )

  const clearCurrentSession = useCallback(() => {
    setCurrentSession(CLASS_SESSION_DEFAULT)
    setCurrentError(null)
  }, [])

  const value = useMemo(
    () => ({
      sessions,
      listLoading,
      listError,
      currentSession,
      currentLoading,
      currentError,
      saving,
      loadSessions,
      loadSession,
      saveSession,
      removeSession,
      cancelSession,
      updateOcupation,
      clearCurrentSession,
    }),
    [
      sessions,
      listLoading,
      listError,
      currentSession,
      currentLoading,
      currentError,
      saving,
      loadSessions,
      loadSession,
      saveSession,
      removeSession,
      cancelSession,
      updateOcupation,
      clearCurrentSession,
    ]
  )

  return (
    <ClassSessionsContext.Provider value={value}>
      {children}
    </ClassSessionsContext.Provider>
  )
}

export const useClassSessions = () => {
  const context = useContext(ClassSessionsContext)
  if (!context) {
    throw new Error("useClassSessions deve ser usado dentro de um ClassSessionsProvider")
  }
  return context
}
