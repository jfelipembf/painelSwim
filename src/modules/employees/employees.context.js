import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  const [listLoading, setListLoading] = useState(false)
  const [employees, setEmployees] = useState([])
  const [employeesLoaded, setEmployeesLoaded] = useState(false)
  const [currentEmployee, setCurrentEmployee] = useState(null)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [employeesCache, setEmployeesCache] = useState({})

  const employeesRef = useRef(employees)
  const employeesCacheRef = useRef(employeesCache)
  const employeesLoadedRef = useRef(false)
  const employeesLoadingRef = useRef(false)

  useEffect(() => {
    employeesRef.current = employees
  }, [employees])

  useEffect(() => {
    employeesCacheRef.current = employeesCache
  }, [employeesCache])

  const upsertEmployeeSummary = useCallback(record => {
    if (!record || !record.id) return

    const summary = mapEmployeeRecord(record)
    setEmployees(prev => {
      const index = prev.findIndex(item => item.id === summary.id)
      if (index === -1) {
        return [summary, ...prev]
      }
      const next = [...prev]
      next[index] = { ...next[index], ...summary }
      return next
    })
  }, [])

  const updateEmployeeCaches = useCallback(record => {
    if (!record || !record.id) return null
    upsertEmployeeSummary(record)
    setEmployeesCache(prev => ({
      ...prev,
      [record.id]: record,
    }))
    const form = mapEmployeeToForm(record)
    setCurrentEmployee(prev => (prev?.id === record.id ? form : prev))
    return form
  }, [upsertEmployeeSummary])

  const loadEmployees = useCallback(async (options = {}) => {
    const { force = false } = options || {}

    if (!force && (employeesLoadedRef.current || employeesLoadingRef.current)) {
      return employeesRef.current
    }

    employeesLoadingRef.current = true

    try {
      setListLoading(true)
      setError(null)
      const response = await fetchEmployees()
      const records = response.items ? response.items : (Array.isArray(response) ? response : [])
      setEmployees(mapEmployees(records))
      setEmployeesCache(prev => {
        const next = { ...prev }
        records.forEach(record => {
          if (record?.id) {
            next[record.id] = record
          }
        })
        return next
      })
      setEmployeesLoaded(true)
      employeesLoadedRef.current = true
      return records
    } catch (err) {
      setError(err)
      showError(err?.message || "Não foi possível carregar os funcionários.")
      throw err
    } finally {
      setListLoading(false)
      employeesLoadingRef.current = false
    }
  }, [showError])

  const loadEmployee = useCallback(async employeeId => {
    if (!employeeId) {
      const defaults = mapEmployeeToForm()
      setCurrentEmployee(defaults)
      return defaults
    }

    if (employeesCacheRef.current[employeeId]) {
      const cached = mapEmployeeToForm(employeesCacheRef.current[employeeId])
      setCurrentEmployee(cached)
      return cached
    }

    try {
      setCurrentLoading(true)
      setError(null)
      const record = await fetchEmployeeById(employeeId)
      if (record) {
        return updateEmployeeCaches({ ...record, id: record.id })
      }
      const defaults = mapEmployeeToForm()
      setCurrentEmployee(defaults)
      return defaults
    } catch (err) {
      setError(err)
      showError(err?.message || "Não foi possível carregar o funcionário.")
      throw err
    } finally {
      setCurrentLoading(false)
    }
  }, [showError, updateEmployeeCaches])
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
        updateEmployeeCaches({ id, ...payload })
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
    [showError, showSuccess, updateEmployeeCaches]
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
        const existing = employeesCacheRef.current[employeeId] || {}
        updateEmployeeCaches({ ...existing, ...payload, id: employeeId })
        showSuccess("Funcionário atualizado com sucesso.")
      } catch (err) {
        setError(err)
        showError(err?.message || "Não foi possível atualizar o funcionário.")
        throw err
      } finally {
        setSaving(false)
      }
    },
    [showError, showSuccess, updateEmployeeCaches]
  )

  const deleteEmployee = useCallback(
    async employeeId => {
      try {
        setSaving(true)
        setError(null)
      await softDeleteEmployee(employeeId)
      setEmployees(prev => prev.filter(employee => employee.id !== employeeId))
      setEmployeesCache(prev => {
        const next = { ...prev }
        delete next[employeeId]
        return next
      })
      showSuccess("Funcionário removido com sucesso.")
    } catch (err) {
      setError(err)
      showError(err?.message || "Não foi possível remover o funcionário.")
      throw err
    } finally {
      setSaving(false)
    }
  },
    [showError, showSuccess]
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
      const existing = employeesCacheRef.current[employeeId] || {}
      updateEmployeeCaches({ ...existing, id: employeeId, photoUrl: url })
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
    [showError, showSuccess, updateEmployeeCaches]
  )

  const clearCurrentEmployee = useCallback(() => {
    setCurrentEmployee(null)
  }, [])
  const resetError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({
      employees,
      listLoading,
      employeesLoaded,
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
      employeesLoaded,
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
