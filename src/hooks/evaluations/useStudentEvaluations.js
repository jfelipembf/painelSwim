import { useState, useEffect, useCallback } from "react"
import { useEvaluations } from "../../modules/evaluations/evaluations.context"

/**
 * Hook para gerenciar avaliações dos alunos
 */
export const useStudentEvaluations = (classConfig, students, isOpen) => {
  const {
    loadEvaluationsByClass,
    saveEvaluationData,
    addTopicEvaluationData,
    getLastTopicEvaluation,
    saving,
  } = useEvaluations()

  const [evaluationsMap, setEvaluationsMap] = useState(new Map())
  const [studentLevels, setStudentLevels] = useState({}) // { studentId: { topicId: levelId } }
  const [studentNotes, setStudentNotes] = useState({}) // { studentId: { topicId: notes } }
  const [loading, setLoading] = useState(false)

  // Carregar avaliações ao abrir modal
  useEffect(() => {
    if (isOpen && classConfig?.id) {
      loadClassEvaluations()
    }
  }, [isOpen, classConfig?.id])

  const loadClassEvaluations = async () => {
    if (!classConfig?.id) return

    setLoading(true)
    try {
      const evals = await loadEvaluationsByClass(classConfig.id)
      const map = new Map()
      evals.forEach(ev => {
        map.set(ev.idMember, ev)
      })
      setEvaluationsMap(map)
    } catch (error) {
      console.error("Erro ao carregar avaliações:", error)
    } finally {
      setLoading(false)
    }
  }

  // Obter avaliação de um aluno
  const getStudentEvaluation = useCallback(
    studentId => {
      return evaluationsMap.get(studentId) || null
    },
    [evaluationsMap]
  )

  // Obter última avaliação de um tópico para um aluno
  const getStudentTopicEvaluation = useCallback(
    (studentId, topicId) => {
      const evaluation = evaluationsMap.get(studentId)
      if (!evaluation) return null
      return getLastTopicEvaluation(evaluation, topicId)
    },
    [evaluationsMap, getLastTopicEvaluation]
  )

  // Definir nível de um aluno para um tópico
  const setStudentLevel = useCallback((studentId, topicId, levelId) => {
    setStudentLevels(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [topicId]: levelId,
      },
    }))
  }, [])

  // Definir nota de um aluno para um tópico
  const setStudentNote = useCallback((studentId, topicId, notes) => {
    setStudentNotes(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [topicId]: notes,
      },
    }))
  }, [])

  // Obter nível selecionado de um aluno para um tópico
  const getSelectedLevel = useCallback(
    (studentId, topicId) => {
      return studentLevels[studentId]?.[topicId] || null
    },
    [studentLevels]
  )

  // Obter nota de um aluno para um tópico
  const getStudentNoteText = useCallback(
    (studentId, topicId) => {
      return studentNotes[studentId]?.[topicId] || ""
    },
    [studentNotes]
  )

  // Salvar avaliações do tópico atual
  const saveCurrentTopicEvaluations = useCallback(
    async (currentTopic, currentObjective, instructor, activity, levels) => {
      if (!currentTopic || !currentObjective) return

      const promises = []

      for (const student of students) {
        const levelId = studentLevels[student.id]?.[currentTopic.id]
        if (!levelId) continue // Pular se não foi avaliado

        const level = levels.find(l => l.id === levelId)
        if (!level) continue

        const notes = studentNotes[student.id]?.[currentTopic.id] || ""

        // Verificar se já existe avaliação para este aluno
        let evaluation = evaluationsMap.get(student.id)

        if (!evaluation) {
          // Criar nova avaliação
          const newEvalId = await saveEvaluationData({
            idConfiguration: classConfig.id,
            idMember: student.id,
            idInstructor: instructor.id,
            idActivity: activity.id,
            topicEvaluations: [],
          })

          evaluation = {
            id: newEvalId,
            idConfiguration: classConfig.id,
            idMember: student.id,
            idInstructor: instructor.id,
            idActivity: activity.id,
            topicEvaluations: [],
          }

          evaluationsMap.set(student.id, evaluation)
        }

        // Adicionar avaliação do tópico
        promises.push(
          addTopicEvaluationData(
            evaluation.id,
            currentObjective,
            currentTopic,
            level,
            notes
          )
        )
      }

      await Promise.all(promises)

      // Recarregar avaliações
      await loadClassEvaluations()
    },
    [
      students,
      studentLevels,
      studentNotes,
      evaluationsMap,
      classConfig,
      saveEvaluationData,
      addTopicEvaluationData,
      loadClassEvaluations,
    ]
  )

  // Limpar estado
  const reset = useCallback(() => {
    setEvaluationsMap(new Map())
    setStudentLevels({})
    setStudentNotes({})
  }, [])

  return {
    evaluationsMap,
    studentLevels,
    studentNotes,
    loading,
    saving,
    getStudentEvaluation,
    getStudentTopicEvaluation,
    setStudentLevel,
    setStudentNote,
    getSelectedLevel,
    getStudentNoteText,
    saveCurrentTopicEvaluations,
    reset,
  }
}
