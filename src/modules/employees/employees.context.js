import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import {
  fetchEmployees,
  fetchEmployeeById,
  createEmployee as createEmployeeRequest,
  updateEmployee as updateEmployeeRequest,
  softDeleteEmployee,
  uploadEmployeePhoto as uploadEmployeePhotoRequest,
} from "./employees.db"
import {
  mapEmployees,
  mapEmployeeToForm,
  mapEmployeeRecord,
  buildEmployeePayload,
} from "./employees.domain"
import { useToast } from "../../hooks/ui/useToast"
import { createAuthUser, updateAuthUserPassword } from "../../helpers/authUser"
import { sendWhatsAppText } from "../../services/evolutionApi"

const EmployeesContext = createContext(null)

export const EmployeesProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()
  const [employees, setEmployees] = useState([])
  const [listLoading, setListLoading] = useState(false)
  const [currentEmployee, setCurrentEmployee] = useState(null)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const loadEmployees = useCallback(async () => {
    try {
      setListLoading(true)
      setError(null)
      const response = await fetchEmployees()
      const records = response.items ? response.items : (Array.isArray(response) ? response : [])
      setEmployees(mapEmployees(records))
    } catch (err) {
      setError(err)
      showError(err?.message || "Não foi possível carregar os funcionários.")
      throw err
    } finally {
      setListLoading(false)
    }
  }, [showError])

  const loadEmployee = useCallback(async employeeId => {
    if (!employeeId) {
      const defaults = mapEmployeeToForm()
      setCurrentEmployee(defaults)
      return defaults
    }

    try {
      setCurrentLoading(true)
      setError(null)
      const record = await fetchEmployeeById(employeeId)
      const mapped = record ? mapEmployeeToForm(record) : mapEmployeeToForm()
      setCurrentEmployee(mapped)
      return mapped
    } catch (err) {
      setError(err)
      showError(err?.message || "Não foi possível carregar o funcionário.")
      throw err
    } finally {
      setCurrentLoading(false)
    }
  }, [showError])
  const createEmployee = useCallback(
    async values => {
      try {
        setSaving(true)
        setError(null)
        
        // 1. Criar usuário no Authentication (se tiver senha)
        let authUid = null
        if (values.password && values.email) {
          try {
            const authResult = await createAuthUser({
              email: values.email,
              password: values.password,
              displayName: `${values.name} ${values.lastName || ''}`.trim(),
              role: values.role
            })
            authUid = authResult.uid
          } catch (authError) {
            console.error('❌ Erro ao criar usuário no Authentication:', authError)
            const errorMessage = authError?.message || authError?.code || 'Erro ao criar usuário'
            throw new Error(`Erro ao criar acesso: ${errorMessage}`)
          }
        }
        
        // 2. Criar funcionário no Firestore
        const payload = buildEmployeePayload(values)
        if (authUid) {
          payload.authUid = authUid
        }
        const id = await createEmployeeRequest(payload)
        setEmployees(prev => {
          const mapped = mapEmployeeRecord({ id, ...payload })
          return [...prev, mapped]
        })
        await loadEmployees()
        showSuccess("Funcionário criado com sucesso.")

        if (payload.cellphone && values.email) {
          const firstName = (values.name || "").trim() || "Olá"
          const message = `${firstName}, seja bem-vindo ao Painel Swim! Acesse https://painelswim.com com seu e-mail ${values.email} e a senha 123456. Com esse painel seus alunos terão muito mais feedback e retornos positivos.`
          try {
            await sendWhatsAppText({ number: payload.cellphone, text: message })
          } catch (whatsAppError) {
            console.error("❌ Erro ao enviar WhatsApp para novo funcionário:", whatsAppError)
          }
        }
        return id
      } catch (err) {
        setError(err)
        showError(err?.message || "Não foi possível criar o funcionário.")
        throw err
      } finally {
        setSaving(false)
      }
    },
    [loadEmployees, showError, showSuccess]
  )

  const updateEmployee = useCallback(
    async (employeeId, values) => {
      try {
        setSaving(true)
        setError(null)
        
        // 1. Atualizar senha no Authentication (se fornecida)
        if (values.password && values.authUid) {
          try {
            await updateAuthUserPassword({
              uid: values.authUid,
              password: values.password
            })
          } catch (authError) {
            console.error('❌ Erro ao atualizar senha:', authError)
            throw new Error(`Erro ao atualizar senha: ${authError.message}`)
          }
        }
        
        // 2. Atualizar funcionário no Firestore
        const payload = buildEmployeePayload(values)
        await updateEmployeeRequest(employeeId, payload)
        setEmployees(prev =>
          prev.map(employee =>
            employee.id === employeeId
              ? mapEmployeeRecord({ id: employeeId, ...payload })
              : employee
          )
        )
        showSuccess("Funcionário atualizado com sucesso.")
      } catch (err) {
        setError(err)
        showError(err?.message || "Não foi possível atualizar o funcionário.")
        throw err
      } finally {
        setSaving(false)
      }
    },
    [loadEmployees, showError, showSuccess]
  )

  const deleteEmployee = useCallback(
    async employeeId => {
      try {
        setSaving(true)
        setError(null)
      await softDeleteEmployee(employeeId)
      await loadEmployees()
      showSuccess("Funcionário removido com sucesso.")
    } catch (err) {
      setError(err)
      showError(err?.message || "Não foi possível remover o funcionário.")
      throw err
    } finally {
      setSaving(false)
    }
  },
    [loadEmployees, showError, showSuccess]
  )

  const uploadEmployeePhoto = useCallback(
    async (employeeId, file) => {
      if (!employeeId || !file) {
        return null
      }

      try {
        setSaving(true)
        setError(null)
      const url = await uploadEmployeePhotoRequest(employeeId, file)
      setCurrentEmployee(prev =>
        prev ? { ...prev, photoUrl: url } : prev
      )
      await loadEmployees()
      showSuccess("Foto atualizada com sucesso.")
      return url
    } catch (err) {
      setError(err)
      showError(err?.message || "Não foi possível atualizar a foto.")
      throw err
    } finally {
      setSaving(false)
    }
  },
    [loadEmployees, showError, showSuccess]
  )

  const clearCurrentEmployee = useCallback(() => {
    setCurrentEmployee(null)
  }, [])
  const resetError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({
      employees,
      listLoading,
      currentEmployee,
      currentLoading,
      saving,
      error,
      loadEmployees,
      loadEmployee,
      clearCurrentEmployee,
      createEmployee,
      updateEmployee,
      deleteEmployee,
      uploadEmployeePhoto,
      resetError,
    }),
    [
      employees,
      listLoading,
      currentEmployee,
      currentLoading,
      saving,
      error,
      loadEmployees,
      loadEmployee,
      clearCurrentEmployee,
      createEmployee,
      updateEmployee,
      deleteEmployee,
      uploadEmployeePhoto,
      resetError,
    ]
  )

  return (
    <EmployeesContext.Provider value={value}>
      {children}
    </EmployeesContext.Provider>
  )
}

export const useEmployees = () => {
  const context = useContext(EmployeesContext)
  if (!context) {
    throw new Error("useEmployees must be used within an EmployeesProvider")
  }
  return context
}
