/**
 * Hook ÚNICO para gerenciar TODAS as funcionalidades de avaliação
 * Consolida: navegação, períodos, histórico e níveis
 */

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { useManagement } from "../../modules/management/management.context"
import { useLevels } from "../../modules/levels/levels.context"
import { useToast } from "../ui/useToast"
import {
  findActivePeriod,
  findNextPeriod,
  formatEvaluationPeriod,
  buildEvaluationHistoryPayload,
  upsertTopicEvaluation,
  getDefaultLevel,
} from "../../modules/evaluationHistory/evaluationHistory.domain"
import {
  fetchEvaluationHistory,
  fetchLastEvaluationHistory,
  createEvaluationHistory,
  updateEvaluationHistory,
} from "../../modules/evaluationHistory/evaluationHistory.db"

export const useClassEvaluation = (classConfig, activity, instructor, students, isOpen) => {
  const { evaluationReports, loadEvaluationReports } = useManagement()
  const { levels, loadLevels } = useLevels()
  const { showSuccess, showError } = useToast()

  // Ref para evitar reload duplo
  const isLoadingRef = useRef(false)

  // ============================================
  // ESTADO - NAVEGAÇÃO
  // ============================================
  const [currentObjectiveIndex, setCurrentObjectiveIndex] = useState(0)
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0)

  // ============================================
  // ESTADO - PERÍODOS
  // ============================================
  const [activePeriod, setActivePeriod] = useState(null)
  const [nextPeriod, setNextPeriod] = useState(null)
  const [isWithinPeriod, setIsWithinPeriod] = useState(false)

  // ============================================
  // ESTADO - HISTÓRICO E NÍVEIS
  // ============================================
  const [studentHistories, setStudentHistories] = useState(new Map())
  const [studentLevels, setStudentLevels] = useState({}) // { studentId: { topicId: levelId } }

  // ============================================
  // ESTADO - LOADING
  // ============================================
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  // ============================================
  // COMPUTED - NAVEGAÇÃO
  // ============================================
  const objectives = useMemo(() => activity?.objectives || [], [activity])
  const currentObjective = objectives[currentObjectiveIndex] || null
  const topics = useMemo(() => currentObjective?.topics || [], [currentObjective])
  const currentTopic = topics[currentTopicIndex] || null

  const canGoPreviousObjective = currentObjectiveIndex > 0
  const canGoNextObjective = currentObjectiveIndex < objectives.length - 1
  const canGoPreviousTopic = currentTopicIndex > 0
  const canGoNextTopic = currentTopicIndex < topics.length - 1

  // ============================================
  // EFFECT - CARREGAR NÍVEIS E PERÍODOS
  // ============================================
  useEffect(() => {
    if (isOpen) {
      loadLevels()
      loadEvaluationReports()
    }
  }, [isOpen, loadLevels, loadEvaluationReports])

  // ============================================
  // EFFECT - VERIFICAR PERÍODO ATIVO
  // ============================================
  useEffect(() => {
    if (evaluationReports && evaluationReports.length > 0) {
      const active = findActivePeriod(evaluationReports)
      const next = findNextPeriod(evaluationReports)

      setActivePeriod(active)
      setNextPeriod(next)
      setIsWithinPeriod(!!active)
    } else {
      setActivePeriod(null)
      setNextPeriod(null)
      setIsWithinPeriod(false)
    }
  }, [evaluationReports])

  // ============================================
  // FUNÇÃO - CARREGAR HISTÓRICO
  // ============================================
  const loadStudentHistories = useCallback(async () => {
    if (!classConfig?.id || !students || students.length === 0) return
    if (isLoadingRef.current) return // Evitar carregamento duplo

    isLoadingRef.current = true
    setLoading(true)
    try {
      // ✅ OTIMIZAÇÃO: Buscar todos os históricos em paralelo
      const historyPromises = students.map(student =>
        fetchLastEvaluationHistory(student.id, classConfig.id)
      )
      const histories = await Promise.all(historyPromises)

      const historyMap = new Map()
      const levelsMap = {}

      histories.forEach((lastHistory, index) => {
        const student = students[index]
        
        if (lastHistory) {
          historyMap.set(student.id, lastHistory)

          // Preencher níveis com base na última avaliação
          if (lastHistory.topicEvaluations && lastHistory.topicEvaluations.length > 0) {
            levelsMap[student.id] = {}
            lastHistory.topicEvaluations.forEach(topicEval => {
              levelsMap[student.id][topicEval.idTopic] = topicEval.idLevel
            })
          }
        }
      })

      setStudentHistories(historyMap)
      setStudentLevels(levelsMap)
    } catch (error) {
      console.error("❌ Erro ao carregar histórico:", error)
    } finally {
      setLoading(false)
      isLoadingRef.current = false
    }
  }, [classConfig?.id, students])

  // ============================================
  // EFFECT - CARREGAR HISTÓRICO DOS ALUNOS
  // ============================================
  useEffect(() => {
    if (isOpen && classConfig?.id && students && students.length > 0 && levels.length > 0) {
      loadStudentHistories()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, classConfig?.id, students?.length, levels.length])

  // ============================================
  // FUNÇÃO - OBTER NÍVEL DO ALUNO
  // ============================================
  const getStudentLevel = useCallback(
    (studentId, topicId) => {
      if (!topicId) return null

      // 1. Verificar se há seleção atual (modificação não salva)
      const currentLevel = studentLevels[studentId]?.[topicId]
      if (currentLevel) return currentLevel

      // 2. Buscar da última avaliação
      const history = studentHistories.get(studentId)
      if (history && history.topicEvaluations) {
        const topicEval = history.topicEvaluations.find(ev => ev.idTopic === topicId)
        if (topicEval) return topicEval.idLevel
      }

      // 3. Retornar nível default (menor valor)
      const defaultLevel = getDefaultLevel(levels)
      return defaultLevel?.id || ""
    },
    [studentLevels, studentHistories, levels]
  )

  // ============================================
  // FUNÇÃO - DEFINIR NÍVEL DO ALUNO
  // ============================================
  const setStudentLevel = useCallback((studentId, topicId, levelId) => {
    setStudentLevels(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [topicId]: levelId,
      },
    }))
  }, [])

  // ============================================
  // FUNÇÃO - INFORMAÇÕES DO PERÍODO
  // ============================================
  const getPeriodInfo = useCallback(() => {
    if (isWithinPeriod && activePeriod) {
      return {
        isActive: true,
        message: `Período de avaliação ativo: ${formatEvaluationPeriod(activePeriod)}`,
        period: activePeriod,
      }
    }

    if (nextPeriod) {
      return {
        isActive: false,
        message: `Fora do período de avaliação. Próximo período: ${formatEvaluationPeriod(nextPeriod)}`,
        period: nextPeriod,
      }
    }

    return {
      isActive: false,
      message: "Nenhum período de avaliação definido. Configure em Gerencial > Avaliações.",
      period: null,
    }
  }, [isWithinPeriod, activePeriod, nextPeriod])

  // ============================================
  // FUNÇÃO - SALVAR AVALIAÇÕES DO TÓPICO ATUAL
  // ============================================
  const saveCurrentTopicEvaluations = useCallback(
    async () => {
      if (!activePeriod) {
        const periodInfo = getPeriodInfo()
        showError(periodInfo.message)
        throw new Error("Não há período de avaliação ativo")
      }

      if (!objectives || objectives.length === 0) {
        showError("Nenhum objetivo definido para esta atividade")
        throw new Error("Nenhum objetivo definido")
      }

      setSaving(true)
      try {
        const defaultLevel = getDefaultLevel(levels)
        if (!defaultLevel) {
          throw new Error("Nenhum nível disponível")
        }

        // ✅ OTIMIZAÇÃO: Criar Map de níveis para busca O(1)
        const levelsMap = new Map(levels.map(l => [l.id, l]))

        // ✅ OTIMIZAÇÃO: Processar todos os alunos em paralelo
        const savePromises = students.map(async (student) => {
          // Buscar histórico existente para este período
          let history = await fetchEvaluationHistory(
            student.id,
            classConfig.id,
            activePeriod.id
          )

          let allTopicEvaluations = history?.topicEvaluations || []

          // Percorrer TODOS os objetivos e tópicos
          for (const objective of objectives) {
            const objectiveTopics = objective.topics || []

            for (const topic of objectiveTopics) {
              // Verificar se há nível selecionado para este tópico
              let levelId = studentLevels[student.id]?.[topic.id]
              
              // Se não houver nível selecionado, usar o default
              if (!levelId) {
                levelId = defaultLevel.id
              }

              // ✅ OTIMIZAÇÃO: Busca O(1) ao invés de O(n)
              const level = levelsMap.get(levelId)
              if (!level) continue

              // Adicionar/atualizar avaliação do tópico
              allTopicEvaluations = upsertTopicEvaluation(
                allTopicEvaluations,
                objective,
                topic,
                level,
                ""
              )
            }
          }

          // Salvar ou atualizar histórico
          if (history) {
            return updateEvaluationHistory(history.id, {
              topicEvaluations: allTopicEvaluations,
            })
          } else {
            const payload = buildEvaluationHistoryPayload(
              student.id,
              classConfig.id,
              activity.id,
              instructor.id,
              activePeriod,
              allTopicEvaluations
            )

            return createEvaluationHistory(payload)
          }
        })

        // ✅ OTIMIZAÇÃO: Aguardar todas as operações em paralelo
        await Promise.all(savePromises)

        // Recarregar históricos
        await loadStudentHistories()
        
        // Mostrar mensagem de sucesso
        showSuccess("Avaliações salvas com sucesso!")
      } catch (error) {
        console.error("❌ Erro ao salvar avaliações:", error)
        showError(error.message || "Erro ao salvar avaliações")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [
      activePeriod,
      objectives,
      students,
      studentLevels,
      levels,
      classConfig,
      activity,
      instructor,
      showSuccess,
      showError,
      getPeriodInfo,
    ]
  )

  // ============================================
  // FUNÇÃO - NAVEGAÇÃO DIRETA
  // ============================================
  const goToObjective = useCallback((index) => {
    if (index >= 0 && index < objectives.length) {
      setCurrentObjectiveIndex(index)
      setCurrentTopicIndex(0)
    }
  }, [objectives.length])

  const goToTopic = useCallback((index) => {
    if (index >= 0 && index < topics.length) {
      setCurrentTopicIndex(index)
    }
  }, [topics.length])

  // ============================================
  // FUNÇÃO - NAVEGAÇÃO SEQUENCIAL
  // ============================================
  const handleNextObjective = useCallback(() => {
    if (canGoNextObjective) {
      setCurrentObjectiveIndex(prev => prev + 1)
      setCurrentTopicIndex(0)
    }
  }, [canGoNextObjective])

  const handlePreviousObjective = useCallback(() => {
    if (canGoPreviousObjective) {
      setCurrentObjectiveIndex(prev => prev - 1)
      setCurrentTopicIndex(0)
    }
  }, [canGoPreviousObjective])

  const handleNextTopic = useCallback(() => {
    if (canGoNextTopic) {
      setCurrentTopicIndex(prev => prev + 1)
    } else if (canGoNextObjective) {
      setCurrentObjectiveIndex(prev => prev + 1)
      setCurrentTopicIndex(0)
    }
  }, [canGoNextTopic, canGoNextObjective])

  const handlePreviousTopic = useCallback(() => {
    if (canGoPreviousTopic) {
      setCurrentTopicIndex(prev => prev - 1)
    } else if (canGoPreviousObjective) {
      const prevObjective = objectives[currentObjectiveIndex - 1]
      setCurrentObjectiveIndex(prev => prev - 1)
      setCurrentTopicIndex(prevObjective?.topics?.length - 1 || 0)
    }
  }, [canGoPreviousTopic, canGoPreviousObjective, objectives, currentObjectiveIndex])

  // ============================================
  // FUNÇÃO - RESET
  // ============================================
  const reset = useCallback(() => {
    setCurrentObjectiveIndex(0)
    setCurrentTopicIndex(0)
    setStudentHistories(new Map())
    setStudentLevels({})
  }, [])

  // ============================================
  // RETORNO
  // ============================================
  return {
    // Navegação
    currentObjective,
    currentTopic,
    currentObjectiveIndex,
    currentTopicIndex,
    objectives,
    topics,
    canGoPreviousObjective,
    canGoNextObjective,
    canGoPreviousTopic,
    canGoNextTopic,
    goToObjective,
    goToTopic,
    handleNextObjective,
    handlePreviousObjective,
    handleNextTopic,
    handlePreviousTopic,

    // Períodos
    activePeriod,
    nextPeriod,
    isWithinPeriod,
    getPeriodInfo,

    // Histórico e Níveis
    studentHistories,
    getStudentLevel,
    setStudentLevel,

    // Ações
    saveCurrentTopicEvaluations,
    reset,

    // Estados
    loading,
    saving,
    levels,
  }
}
