import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import {
  fetchLevels,
  fetchLevelById,
  createLevel,
  updateLevel,
  deleteLevel,
} from "./levels.db"
import { mapLevel, buildLevelPayload, validateLevel } from "./levels.domain"
import { LEVEL_DEFAULT } from "./levels.types"

const LevelsContext = createContext(null)

export const LevelsProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const [levels, setLevels] = useState([])
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState(null)

  const [currentLevel, setCurrentLevel] = useState(LEVEL_DEFAULT)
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

  const loadLevels = useCallback(async () => {
    try {
      setListLoading(true)
      setListError(null)
      const response = await fetchLevels()
      const mapped = response.map(mapLevel)
      setLevels(mapped)
      return mapped
    } catch (error) {
      setListError(error)
      handleError(error, "Não foi possível carregar os níveis.")
      return []
    } finally {
      setListLoading(false)
    }
  }, [handleError])

  const loadLevel = useCallback(
    async levelId => {
      if (!levelId) {
        setCurrentLevel(LEVEL_DEFAULT)
        return LEVEL_DEFAULT
      }

      try {
        setCurrentLoading(true)
        setCurrentError(null)
        const level = await fetchLevelById(levelId)

        if (!level) {
          setCurrentLevel(LEVEL_DEFAULT)
          return LEVEL_DEFAULT
        }

        const mapped = mapLevel(level)
        setCurrentLevel(mapped)
        return mapped
      } catch (error) {
        setCurrentError(error)
        handleError(error, "Não foi possível carregar o nível.")
        return LEVEL_DEFAULT
      } finally {
        setCurrentLoading(false)
      }
    },
    [handleError]
  )

  const saveLevel = useCallback(
    async values => {
      try {
        setSaving(true)

        // Validar nível
        const errors = validateLevel(values)
        if (errors.length > 0) {
          throw new Error(errors.join(", "))
        }

        const payload = buildLevelPayload(values)

        if (values?.id) {
          await updateLevel(values.id, payload)
          showSuccess("Nível atualizado com sucesso!")
        } else {
          const newId = await createLevel(payload)
          values.id = newId
          showSuccess("Nível cadastrado com sucesso!")
        }

        await loadLevels()
        return values.id
      } catch (error) {
        handleError(error, "Não foi possível salvar o nível.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadLevels, showSuccess]
  )

  const removeLevel = useCallback(
    async levelId => {
      if (!levelId) {
        throw new Error("ID do nível é obrigatório")
      }

      try {
        setSaving(true)
        await deleteLevel(levelId)
        showSuccess("Nível removido com sucesso!")
        await loadLevels()
      } catch (error) {
        handleError(error, "Não foi possível remover o nível.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadLevels, showSuccess]
  )

  const clearCurrentLevel = useCallback(() => {
    setCurrentLevel(LEVEL_DEFAULT)
    setCurrentError(null)
  }, [])

  const value = useMemo(
    () => ({
      levels,
      listLoading,
      listError,
      currentLevel,
      currentLoading,
      currentError,
      saving,
      loadLevels,
      loadLevel,
      saveLevel,
      removeLevel,
      clearCurrentLevel,
    }),
    [
      levels,
      listLoading,
      listError,
      currentLevel,
      currentLoading,
      currentError,
      saving,
      loadLevels,
      loadLevel,
      saveLevel,
      removeLevel,
      clearCurrentLevel,
    ]
  )

  return <LevelsContext.Provider value={value}>{children}</LevelsContext.Provider>
}

export const useLevels = () => {
  const context = useContext(LevelsContext)
  if (!context) {
    throw new Error("useLevels deve ser usado dentro de um LevelsProvider")
  }
  return context
}
