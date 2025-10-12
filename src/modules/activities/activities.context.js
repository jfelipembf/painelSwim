import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import {
  fetchActivities,
  fetchActivityById,
  createActivity as createActivityRequest,
  updateActivity as updateActivityRequest,
  deleteActivity as deleteActivityRequest,
} from "./activities.db"
import { mapActivity, buildActivityPayload } from "./activities.domain"
import { ACTIVITY_DEFAULT } from "./activities.types"

const ActivitiesContext = createContext(null)

export const ActivitiesProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const [activities, setActivities] = useState([])
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState(null)

  const [currentActivity, setCurrentActivity] = useState(ACTIVITY_DEFAULT)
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

  const loadActivities = useCallback(
    async (filters = {}) => {
      try {
        setListLoading(true)
        setListError(null)
        const response = await fetchActivities(filters)
        const mapped = response.map(mapActivity)
        setActivities(mapped)
        return mapped
      } catch (error) {
        setListError(error)
        handleError(error, "Não foi possível carregar as atividades.")
        return []
      } finally {
        setListLoading(false)
      }
    },
    [handleError]
  )

  const loadActivity = useCallback(
    async activityId => {
      if (!activityId) {
        setCurrentActivity(ACTIVITY_DEFAULT)
        return ACTIVITY_DEFAULT
      }

      try {
        setCurrentLoading(true)
        setCurrentError(null)
        const activity = await fetchActivityById(activityId)

        if (!activity) {
          setCurrentActivity(ACTIVITY_DEFAULT)
          return ACTIVITY_DEFAULT
        }

        const mapped = mapActivity(activity)
        setCurrentActivity(mapped)
        return mapped
      } catch (error) {
        setCurrentError(error)
        handleError(error, "Não foi possível carregar a atividade.")
        return ACTIVITY_DEFAULT
      } finally {
        setCurrentLoading(false)
      }
    },
    [handleError]
  )

  const createActivity = useCallback(
    async values => {
      try {
        setSaving(true)
        const payload = buildActivityPayload(values)
        const id = await createActivityRequest(payload)
        await loadActivities()
        showSuccess("Atividade criada com sucesso!")
        return id
      } catch (error) {
        handleError(error, "Não foi possível criar a atividade.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadActivities, showSuccess]
  )

  const updateActivity = useCallback(
    async (activityId, values) => {
      if (!activityId) {
        throw new Error("ID da atividade é obrigatório")
      }

      try {
        setSaving(true)
        const payload = buildActivityPayload(values)
        await updateActivityRequest(activityId, payload)
        await loadActivities()
        showSuccess("Atividade atualizada com sucesso!")
      } catch (error) {
        handleError(error, "Não foi possível atualizar a atividade.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadActivities, showSuccess]
  )

  const deleteActivity = useCallback(
    async activityId => {
      if (!activityId) {
        throw new Error("ID da atividade é obrigatório")
      }

      try {
        setSaving(true)
        await deleteActivityRequest(activityId)
        await loadActivities()
        showSuccess("Atividade removida com sucesso!")
      } catch (error) {
        handleError(error, "Não foi possível remover a atividade.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadActivities, showSuccess]
  )

  const clearCurrentActivity = useCallback(() => {
    setCurrentActivity(ACTIVITY_DEFAULT)
    setCurrentError(null)
  }, [])

  const value = useMemo(
    () => ({
      activities,
      listLoading,
      listError,
      currentActivity,
      currentLoading,
      currentError,
      saving,
      loadActivities,
      loadActivity,
      createActivity,
      updateActivity,
      deleteActivity,
      clearCurrentActivity,
    }),
    [
      activities,
      listLoading,
      listError,
      currentActivity,
      currentLoading,
      currentError,
      saving,
      loadActivities,
      loadActivity,
      createActivity,
      updateActivity,
      deleteActivity,
      clearCurrentActivity,
    ]
  )

  return (
    <ActivitiesContext.Provider value={value}>
      {children}
    </ActivitiesContext.Provider>
  )
}

export const useActivities = () => {
  const context = useContext(ActivitiesContext)
  if (!context) {
    throw new Error("useActivities deve ser usado dentro de um ActivitiesProvider")
  }
  return context
}
