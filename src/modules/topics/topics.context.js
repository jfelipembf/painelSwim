import React, { createContext, useCallback, useContext, useMemo, useState } from "react"

import { useToast } from "../../hooks/ui/useToast"
import { fetchAllTopics } from "./topics.db"

const TopicsContext = createContext(null)

export const TopicsProvider = ({ children }) => {
  const { showError } = useToast()

  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadTopics = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const list = await fetchAllTopics()
      setTopics(list)
      return list
    } catch (err) {
      setError(err)
      showError("Não foi possível carregar os tópicos.")
      return []
    } finally {
      setLoading(false)
    }
  }, [showError])

  const value = useMemo(
    () => ({
      topics,
      topicsLoading: loading,
      topicsError: error,
      loadTopics,
    }),
    [topics, loading, error, loadTopics]
  )

  return <TopicsContext.Provider value={value}>{children}</TopicsContext.Provider>
}

export const useTopics = () => {
  const context = useContext(TopicsContext)
  if (!context) {
    throw new Error("useTopics deve ser usado dentro de um TopicsProvider")
  }
  return context
}

