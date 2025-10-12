/**
 * MANAGEMENT MODULE - Context
 * Gerencia estado global do módulo gerencial
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import { managementDb } from "./management.db"
import {
  mapEvaluationReport,
  buildEvaluationReportPayload,
} from "./management.domain"
import { MANAGEMENT_EVALUATION_DEFAULT } from "./management.types"

const ManagementContext = createContext(null)

const ENTITY_CONFIG = {
  evaluationReports: {
    collectionKey: "EVALUATION_REPORTS",
    map: mapEvaluationReport,
    build: buildEvaluationReportPayload,
    empty: MANAGEMENT_EVALUATION_DEFAULT,
  },
}

/**
 * Hook customizado para gerenciar estado de uma entidade
 */
const useEntityState = emptyValue => {
  const [items, setItems] = useState([])
  const [current, setCurrent] = useState(emptyValue)
  const [listLoading, setListLoading] = useState(false)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [listError, setListError] = useState(null)
  const [currentError, setCurrentError] = useState(null)

  return {
    items,
    setItems,
    current,
    setCurrent,
    listLoading,
    setListLoading,
    currentLoading,
    setCurrentLoading,
    listError,
    setListError,
    currentError,
    setCurrentError,
  }
}

export const ManagementProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const evaluationReportState = useEntityState(MANAGEMENT_EVALUATION_DEFAULT)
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

  // ✅ OTIMIZAÇÃO: Memoizar getEntityState
  const getEntityStateCallback = useCallback((entity) => {
    switch (entity) {
      case "evaluationReports":
        return { config: ENTITY_CONFIG.evaluationReports, state: evaluationReportState }
      default:
        throw new Error(`Entidade gerencial desconhecida: ${entity}`)
    }
  }, [evaluationReportState])

  const loadEntities = useCallback(async entity => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey, map } = config
    const { setListLoading, setListError, setItems } = state

    try {
      setListLoading(true)
      setListError(null)
      const response = await managementDb.listDocuments(collectionKey)
      const mapped = response.map(map)
      setItems(mapped)
      return mapped
    } catch (error) {
      setListError(error)
      handleError(error, "Não foi possível carregar os dados.")
      return []
    } finally {
      setListLoading(false)
    }
  }, [handleError, getEntityStateCallback])

  const loadEntityById = useCallback(async (entity, id) => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey, map, empty } = config
    const { setCurrentLoading, setCurrentError, setCurrent } = state

    if (!id) {
      setCurrent(empty)
      return empty
    }

    try {
      setCurrentLoading(true)
      setCurrentError(null)
      const response = await managementDb.getDocument(collectionKey, id)
      if (!response) {
        setCurrent(empty)
        return empty
      }
      const mapped = map(response)
      setCurrent(mapped)
      return mapped
    } catch (error) {
      setCurrentError(error)
      handleError(error, "Não foi possível carregar o registro.")
      return empty
    } finally {
      setCurrentLoading(false)
    }
  }, [handleError, getEntityStateCallback])

  const saveEntity = useCallback(async (entity, values) => {
    const { config } = getEntityStateCallback(entity)
    const { collectionKey, build } = config

    try {
      setSaving(true)
      const payload = build(values)
      if (values?.id) {
        await managementDb.updateDocument(collectionKey, values.id, payload)
        showSuccess("Registro atualizado com sucesso!")
      } else {
        const newId = await managementDb.createDocument(collectionKey, payload)
        showSuccess("Registro criado com sucesso!")
      }
      await loadEntities(entity)
    } catch (error) {
      handleError(error, "Não foi possível salvar o registro.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [handleError, loadEntities, showSuccess, getEntityStateCallback])

  const deactivateEntity = useCallback(async (entity, id) => {
    const { config } = getEntityStateCallback(entity)
    const { collectionKey } = config

    try {
      setSaving(true)
      await managementDb.deactivateDocument(collectionKey, id)
      showSuccess("Registro inativado com sucesso!")
      await loadEntities(entity)
    } catch (error) {
      handleError(error, "Não foi possível inativar o registro.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [handleError, loadEntities, showSuccess, getEntityStateCallback])

  const deleteEntity = useCallback(async (entity, id) => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey, empty } = config
    const { setCurrent } = state

    if (!id) return

    try {
      setSaving(true)
      await managementDb.deleteDocument(collectionKey, id)
      showSuccess("Registro excluído com sucesso!")
      await loadEntities(entity)
      setCurrent(empty)
    } catch (error) {
      handleError(error, "Não foi possível excluir o registro.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [handleError, loadEntities, showSuccess, getEntityStateCallback])

  const clearEntity = useCallback(entity => {
    const { config, state } = getEntityStateCallback(entity)
    const { empty } = config
    state.setCurrent(empty)
    state.setCurrentError(null)
  }, [getEntityStateCallback])

  // Funções específicas para Evaluation Reports
  const loadEvaluationReports = useCallback(() => loadEntities("evaluationReports"), [loadEntities])
  const loadEvaluationReport = useCallback(id => loadEntityById("evaluationReports", id), [loadEntityById])
  const saveEvaluationReport = useCallback(values => saveEntity("evaluationReports", values), [saveEntity])
  const deactivateReport = useCallback(id => deactivateEntity("evaluationReports", id), [deactivateEntity])
  const deleteReport = useCallback(id => deleteEntity("evaluationReports", id), [deleteEntity])
  const clearEvaluationReport = useCallback(() => clearEntity("evaluationReports"), [clearEntity])

  const value = useMemo(
    () => ({
      // Data
      evaluationReports: evaluationReportState.items,
      currentEvaluationReport: evaluationReportState.current,

      // Loading flags
      evaluationReportsLoading: evaluationReportState.listLoading,
      currentEvaluationReportLoading: evaluationReportState.currentLoading,
      saving,

      // Operations
      loadEvaluationReports,
      loadEvaluationReport,
      saveEvaluationReport,
      deactivateReport,
      deleteReport,
      clearEvaluationReport,
    }),
    [
      // ✅ OTIMIZAÇÃO: Apenas state e funções, não propriedades individuais
      evaluationReportState,
      saving,
      loadEvaluationReports,
      loadEvaluationReport,
      saveEvaluationReport,
      deactivateReport,
      deleteReport,
      clearEvaluationReport,
    ]
  )

  return (
    <ManagementContext.Provider value={value}>
      {children}
    </ManagementContext.Provider>
  )
}

export const useManagement = () => {
  const context = useContext(ManagementContext)
  if (!context) {
    throw new Error("useManagement deve ser usado dentro de um ManagementProvider")
  }
  return context
}
