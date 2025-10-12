import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import {
  fetchEnrollments,
  fetchEnrollmentById,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
  cancelEnrollment as cancelEnrollmentRequest,
  markAttendance as markAttendanceRequest,
  justifyAbsence as justifyAbsenceRequest,
} from "./classEnrollments.db"
import { 
  mapEnrollment, 
  buildEnrollmentPayload, 
  validateEnrollment,
  canEnroll as checkCanEnroll,
  countActiveEnrollments,
} from "./classEnrollments.domain"
import { CLASS_ENROLLMENT_DEFAULT } from "./classEnrollments.types"
import { updateSessionOcupation } from "../classSessions/classSessions.db"
import { calculateSessionStatus } from "../classSessions/classSessions.domain"

const ClassEnrollmentsContext = createContext(null)

export const ClassEnrollmentsProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const [enrollments, setEnrollments] = useState([])
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState(null)

  const [currentEnrollment, setCurrentEnrollment] = useState(CLASS_ENROLLMENT_DEFAULT)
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

  const loadEnrollments = useCallback(
    async (filters = {}) => {
      try {
        setListLoading(true)
        setListError(null)
        const response = await fetchEnrollments(filters)
        const mapped = response.map(mapEnrollment)
        setEnrollments(mapped)
        return mapped
      } catch (error) {
        setListError(error)
        handleError(error, "Não foi possível carregar as matrículas.")
        return []
      } finally {
        setListLoading(false)
      }
    },
    [handleError]
  )

  const loadEnrollment = useCallback(
    async enrollmentId => {
      if (!enrollmentId) {
        setCurrentEnrollment(CLASS_ENROLLMENT_DEFAULT)
        return CLASS_ENROLLMENT_DEFAULT
      }

      try {
        setCurrentLoading(true)
        setCurrentError(null)
        const enrollment = await fetchEnrollmentById(enrollmentId)

        if (!enrollment) {
          setCurrentEnrollment(CLASS_ENROLLMENT_DEFAULT)
          return CLASS_ENROLLMENT_DEFAULT
        }

        const mapped = mapEnrollment(enrollment)
        setCurrentEnrollment(mapped)
        return mapped
      } catch (error) {
        setCurrentError(error)
        handleError(error, "Não foi possível carregar a matrícula.")
        return CLASS_ENROLLMENT_DEFAULT
      } finally {
        setCurrentLoading(false)
      }
    },
    [handleError]
  )

  const enroll = useCallback(
    async (values, session = null) => {
      try {
        setSaving(true)

        // Validar matrícula
        const errors = validateEnrollment(values)
        if (errors.length > 0) {
          throw new Error(errors.join(", "))
        }

        // Verificar capacidade se sessão for fornecida
        if (session && !values?.id) {
          const sessionEnrollments = await fetchEnrollments({ idSession: values.idSession })
          const capacityCheck = checkCanEnroll(session, sessionEnrollments)
          
          if (!capacityCheck.canEnroll) {
            throw new Error(capacityCheck.reason)
          }
        }

        const payload = buildEnrollmentPayload(values)

        if (values?.id) {
          await updateEnrollment(values.id, payload)
          showSuccess("Matrícula atualizada com sucesso!")
        } else {
          const newId = await createEnrollment(payload)
          values.id = newId
          showSuccess("Aluno matriculado com sucesso!")
        }

        // Atualizar ocupação das sessões
        if (values.idSession) {
          // Matrícula em sessão específica
          await updateSessionOccupancy(values.idSession)
        } else if (values.idConfiguration) {
          // Matrícula na turma - atualizar todas as sessões da turma
          await updateClassOccupancy(values.idConfiguration)
        }

        await loadEnrollments()
        return values.id
      } catch (error) {
        handleError(error, "Não foi possível matricular o aluno.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadEnrollments, showSuccess]
  )

  // Função auxiliar para atualizar ocupação da sessão
  const updateSessionOccupancy = useCallback(async (sessionId) => {
    try {
      const sessionEnrollments = await fetchEnrollments({ idSession: sessionId })
      const ocupation = countActiveEnrollments(sessionEnrollments)
      await updateSessionOcupation(sessionId, ocupation)
    } catch (error) {
      console.error("Erro ao atualizar ocupação:", error)
    }
  }, [])

  // Função para atualizar ocupação de todas as sessões de uma turma
  const updateClassOccupancy = useCallback(async (idConfiguration) => {
    try {
      console.log("🔄 Atualizando ocupação da turma:", idConfiguration)
      
      // Buscar todas as matrículas ativas da turma
      const classEnrollments = await fetchEnrollments({ idConfiguration })
      console.log("📋 Matrículas encontradas:", classEnrollments.length)
      
      const activeCount = countActiveEnrollments(classEnrollments)
      console.log("✅ Matrículas ativas:", activeCount)
      
      // Buscar todas as sessões da turma
      const { fetchSessions } = await import("../classSessions/classSessions.db")
      const sessions = await fetchSessions({ idConfiguration })
      console.log("📅 Sessões encontradas:", sessions.length)
      
      // Atualizar ocupação de cada sessão
      for (const session of sessions) {
        console.log(`  → Atualizando sessão ${session.id} para ${activeCount}`)
        await updateSessionOcupation(session.id, activeCount)
      }
      
      console.log("✅ Ocupação atualizada com sucesso!")
    } catch (error) {
      console.error("❌ Erro ao atualizar ocupação da turma:", error)
    }
  }, [])

  const removeEnrollment = useCallback(
    async (enrollmentId, idConfiguration = null) => {
      if (!enrollmentId) {
        throw new Error("ID da matrícula é obrigatório")
      }

      try {
        setSaving(true)
        await deleteEnrollment(enrollmentId)
        showSuccess("Matrícula removida com sucesso!")
        
        // Atualizar ocupação da turma
        if (idConfiguration) {
          await updateClassOccupancy(idConfiguration)
        }
        
        await loadEnrollments()
      } catch (error) {
        handleError(error, "Não foi possível remover a matrícula.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadEnrollments, showSuccess, updateClassOccupancy]
  )

  const cancelEnrollment = useCallback(
    async (enrollmentId, idConfiguration = null) => {
      if (!enrollmentId) {
        throw new Error("ID da matrícula é obrigatório")
      }

      try {
        setSaving(true)
        await cancelEnrollmentRequest(enrollmentId)
        showSuccess("Matrícula cancelada com sucesso!")
        
        // Atualizar ocupação da turma
        if (idConfiguration) {
          await updateClassOccupancy(idConfiguration)
        }
        
        await loadEnrollments()
      } catch (error) {
        handleError(error, "Não foi possível cancelar a matrícula.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadEnrollments, showSuccess, updateClassOccupancy]
  )

  const markAttendance = useCallback(
    async (enrollmentId, attended = true) => {
      if (!enrollmentId) {
        throw new Error("ID da matrícula é obrigatório")
      }

      try {
        setSaving(true)
        await markAttendanceRequest(enrollmentId, attended)
        showSuccess(attended ? "Presença confirmada!" : "Falta registrada!")
        await loadEnrollments()
      } catch (error) {
        handleError(error, "Não foi possível registrar a presença.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadEnrollments, showSuccess]
  )

  const justifyAbsence = useCallback(
    async enrollmentId => {
      if (!enrollmentId) {
        throw new Error("ID da matrícula é obrigatório")
      }

      try {
        setSaving(true)
        await justifyAbsenceRequest(enrollmentId)
        showSuccess("Falta justificada com sucesso!")
        await loadEnrollments()
      } catch (error) {
        handleError(error, "Não foi possível justificar a falta.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadEnrollments, showSuccess]
  )

  const clearCurrentEnrollment = useCallback(() => {
    setCurrentEnrollment(CLASS_ENROLLMENT_DEFAULT)
    setCurrentError(null)
  }, [])

  const value = useMemo(
    () => ({
      enrollments,
      listLoading,
      listError,
      currentEnrollment,
      currentLoading,
      currentError,
      saving,
      loadEnrollments,
      loadEnrollment,
      enroll,
      removeEnrollment,
      cancelEnrollment,
      markAttendance,
      justifyAbsence,
      clearCurrentEnrollment,
    }),
    [
      enrollments,
      listLoading,
      listError,
      currentEnrollment,
      currentLoading,
      currentError,
      saving,
      loadEnrollments,
      loadEnrollment,
      enroll,
      removeEnrollment,
      cancelEnrollment,
      markAttendance,
      justifyAbsence,
      clearCurrentEnrollment,
    ]
  )

  return (
    <ClassEnrollmentsContext.Provider value={value}>
      {children}
    </ClassEnrollmentsContext.Provider>
  )
}

export const useClassEnrollments = () => {
  const context = useContext(ClassEnrollmentsContext)
  if (!context) {
    throw new Error("useClassEnrollments deve ser usado dentro de um ClassEnrollmentsProvider")
  }
  return context
}
