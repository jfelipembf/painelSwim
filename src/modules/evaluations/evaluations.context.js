import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import {
  fetchEvaluationsByClass,
  fetchEvaluationByMemberAndClass,
  fetchEvaluationsByMember,
  saveEvaluation,
  addTopicEvaluation,
} from "./evaluations.db"
import {
  mapEvaluation,
  buildEvaluationPayload,
  validateEvaluation,
  validateTopicEvaluation,
  createTopicEvaluation,
  getLastTopicEvaluation,
  calculateProgress,
  getAverageLevel,
} from "./evaluations.domain"
import { EVALUATION_DEFAULT } from "./evaluations.types"

const EvaluationsContext = createContext(null)

export const EvaluationsProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const [evaluations, setEvaluations] = useState([])
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState(null)

  const [currentEvaluation, setCurrentEvaluation] = useState(EVALUATION_DEFAULT)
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

  // Carregar avaliações de uma turma
  const loadEvaluationsByClass = useCallback(
    async idConfiguration => {
      try {
        setListLoading(true)
        setListError(null)
        const response = await fetchEvaluationsByClass(idConfiguration)
        const mapped = response.map(mapEvaluation)
        setEvaluations(mapped)
        return mapped
      } catch (error) {
        setListError(error)
        handleError(error, "Não foi possível carregar as avaliações.")
        return []
      } finally {
        setListLoading(false)
      }
    },
    [handleError]
  )

  // Carregar avaliação de um aluno em uma turma
  const loadEvaluationByMemberAndClass = useCallback(
    async (idMember, idConfiguration) => {
      try {
        setCurrentLoading(true)
        setCurrentError(null)
        const evaluation = await fetchEvaluationByMemberAndClass(idMember, idConfiguration)

        if (!evaluation) {
          setCurrentEvaluation(EVALUATION_DEFAULT)
          return EVALUATION_DEFAULT
        }

        const mapped = mapEvaluation(evaluation)
        setCurrentEvaluation(mapped)
        return mapped
      } catch (error) {
        setCurrentError(error)
        handleError(error, "Não foi possível carregar a avaliação.")
        return EVALUATION_DEFAULT
      } finally {
        setCurrentLoading(false)
      }
    },
    [handleError]
  )

  // Carregar histórico de avaliações de um aluno
  const loadEvaluationsByMember = useCallback(
    async idMember => {
      try {
        setListLoading(true)
        setListError(null)
        const response = await fetchEvaluationsByMember(idMember)
        const mapped = response.map(mapEvaluation)
        setEvaluations(mapped)
        return mapped
      } catch (error) {
        setListError(error)
        handleError(error, "Não foi possível carregar o histórico de avaliações.")
        return []
      } finally {
        setListLoading(false)
      }
    },
    [handleError]
  )

  // Salvar avaliação
  const saveEvaluationData = useCallback(
    async values => {
      try {
        setSaving(true)

        // Validar avaliação
        const errors = validateEvaluation(values)
        if (errors.length > 0) {
          throw new Error(errors.join(", "))
        }

        const payload = buildEvaluationPayload(values)
        const evaluationId = await saveEvaluation({ ...payload, id: values.id })

        showSuccess("Avaliação salva com sucesso!")
        return evaluationId
      } catch (error) {
        handleError(error, "Não foi possível salvar a avaliação.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, showSuccess]
  )

  // Adicionar avaliação de um tópico
  const addTopicEvaluationData = useCallback(
    async (evaluationId, objective, topic, level, notes = "") => {
      try {
        setSaving(true)

        const topicEval = createTopicEvaluation(objective, topic, level, notes)

        // Validar
        const errors = validateTopicEvaluation(topicEval)
        if (errors.length > 0) {
          throw new Error(errors.join(", "))
        }

        await addTopicEvaluation(evaluationId, topicEval)
        showSuccess("Avaliação do tópico salva com sucesso!")

        // Recarregar avaliação atual
        if (currentEvaluation.id === evaluationId) {
          const updated = await fetchEvaluationByMemberAndClass(
            currentEvaluation.idMember,
            currentEvaluation.idConfiguration
          )
          if (updated) {
            setCurrentEvaluation(mapEvaluation(updated))
          }
        }
      } catch (error) {
        handleError(error, "Não foi possível salvar a avaliação do tópico.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, showSuccess, currentEvaluation]
  )

  const clearCurrentEvaluation = useCallback(() => {
    setCurrentEvaluation(EVALUATION_DEFAULT)
    setCurrentError(null)
  }, [])

  const value = useMemo(
    () => ({
      evaluations,
      listLoading,
      listError,
      currentEvaluation,
      currentLoading,
      currentError,
      saving,
      loadEvaluationsByClass,
      loadEvaluationByMemberAndClass,
      loadEvaluationsByMember,
      saveEvaluationData,
      addTopicEvaluationData,
      clearCurrentEvaluation,
      // Helper functions
      getLastTopicEvaluation,
      calculateProgress,
      getAverageLevel,
    }),
    [
      evaluations,
      listLoading,
      listError,
      currentEvaluation,
      currentLoading,
      currentError,
      saving,
      loadEvaluationsByClass,
      loadEvaluationByMemberAndClass,
      loadEvaluationsByMember,
      saveEvaluationData,
      addTopicEvaluationData,
      clearCurrentEvaluation,
    ]
  )

  return <EvaluationsContext.Provider value={value}>{children}</EvaluationsContext.Provider>
}

export const useEvaluations = () => {
  const context = useContext(EvaluationsContext)
  if (!context) {
    throw new Error("useEvaluations deve ser usado dentro de um EvaluationsProvider")
  }
  return context
}
