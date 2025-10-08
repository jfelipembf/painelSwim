import { createContext, useCallback, useContext, useMemo } from "react"
import { toast } from "react-toastify"

import { useAuth } from "../auth/AuthContext"
import { getAcademyId } from "../utils/getAcademyId"
import {
  createEvaluationPeriod,
  activateEvaluationPeriod,
  closeEvaluationPeriod,
  updateEvaluationPeriod,
  updateEvaluationPeriodStats,
  useEvaluationPeriodsData,
  resolveEvaluationHandling,
  DEFAULT_EVALUATION_FREQUENCY_DAYS,
  DEFAULT_EVALUATION_DURATION_DAYS,
} from "../../modules/evaluationPeriods"

const EvaluationPeriodsContext = createContext(null)

export const EvaluationPeriodsProvider = ({ children, config }) => {
  const { user } = useAuth()
  const academyId = getAcademyId({ config, user })

  const data = useEvaluationPeriodsData({ academyId })

  const handleCreate = useCallback(async ({
    startDate,
    endDate,
    frequencyDays = DEFAULT_EVALUATION_FREQUENCY_DAYS,
    durationDays = DEFAULT_EVALUATION_DURATION_DAYS,
  }) => {
    try {
      const period = await createEvaluationPeriod({
        academyId,
        startDate,
        endDate,
        frequencyDays,
        durationDays,
      })
      toast.success("Período de avaliação criado com sucesso!")
      return period
    } catch (error) {
      const message = error?.message || "Não foi possível criar o período de avaliação."
      toast.error(message)
      throw error
    }
  }, [academyId])

  const handleActivate = useCallback(async (id) => {
    try {
      const period = await activateEvaluationPeriod({ id })
      toast.success("Período de avaliação ativado!")
      return period
    } catch (error) {
      const message = error?.message || "Não foi possível ativar o período."
      toast.error(message)
      throw error
    }
  }, [])

  const handleClose = useCallback(async (id) => {
    try {
      const period = await closeEvaluationPeriod({ id })
      toast.success("Período de avaliação encerrado!")
      return period
    } catch (error) {
      const message = error?.message || "Não foi possível encerrar o período."
      toast.error(message)
      throw error
    }
  }, [])

  const handleUpdate = useCallback(async (id, payload) => {
    try {
      const period = await updateEvaluationPeriod({ id, data: { ...payload, academyId } })
      toast.success("Período de avaliação atualizado!")
      return period
    } catch (error) {
      const message = error?.message || "Não foi possível atualizar o período."
      toast.error(message)
      throw error
    }
  }, [academyId])

  const handleUpdateStats = useCallback(async (id, stats) => {
    try {
      return await updateEvaluationPeriodStats({ id, stats })
    } catch (error) {
      console.error("updateEvaluationPeriodStats", error)
      return null
    }
  }, [])

  const checkEvaluationAccess = useCallback((referenceDate) => (
    resolveEvaluationHandling({ periods: data.periods, referenceDate })
  ), [data.periods])

  const value = useMemo(() => ({
    academyId,
    ...data,
    createEvaluationPeriod: handleCreate,
    activateEvaluationPeriod: handleActivate,
    closeEvaluationPeriod: handleClose,
    updateEvaluationPeriod: handleUpdate,
    updateEvaluationPeriodStats: handleUpdateStats,
    checkEvaluationAccess,
  }), [academyId, data, handleActivate, handleClose, handleCreate, handleUpdate, handleUpdateStats, checkEvaluationAccess])

  return (
    <EvaluationPeriodsContext.Provider value={value}>
      {children}
    </EvaluationPeriodsContext.Provider>
  )
}

export const useEvaluationPeriods = () => {
  const context = useContext(EvaluationPeriodsContext)
  if (!context) {
    throw new Error("useEvaluationPeriods deve ser usado dentro de um EvaluationPeriodsProvider")
  }
  return context
}

export default EvaluationPeriodsContext
