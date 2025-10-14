import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import { adminDb } from "./admin.db"
import {
  ADMIN_COLLECTIONS,
  ADMIN_AREA_DEFAULT,
  ADMIN_ROLE_DEFAULT,
  ADMIN_SERVICE_DEFAULT,
  ADMIN_PRODUCT_DEFAULT,
  ADMIN_CLASS_DEFAULT,
} from "./admin.types"
import {
  mapAdminArea,
  mapAdminRole,
  mapAdminService,
  mapAdminProduct,
  mapAdminClass,
  buildAdminAreaPayload,
  buildAdminRolePayload,
  buildAdminServicePayload,
  buildAdminProductPayload,
  buildAdminClassPayload,
} from "./admin.domain"

const AdminContext = createContext(null)

const ENTITY_CONFIG = {
  areas: {
    collectionKey: "AREAS",
    map: mapAdminArea,
    build: buildAdminAreaPayload,
    empty: ADMIN_AREA_DEFAULT,
  },
  roles: {
    collectionKey: "ROLES",
    map: mapAdminRole,
    build: buildAdminRolePayload,
    empty: ADMIN_ROLE_DEFAULT,
  },
  services: {
    collectionKey: "SERVICES",
    map: mapAdminService,
    build: buildAdminServicePayload,
    empty: ADMIN_SERVICE_DEFAULT,
  },
  products: {
    collectionKey: "PRODUCTS",
    map: mapAdminProduct,
    build: buildAdminProductPayload,
    empty: ADMIN_PRODUCT_DEFAULT,
  },
  classes: {
    collectionKey: "CLASSES",
    map: mapAdminClass,
    build: buildAdminClassPayload,
    empty: ADMIN_CLASS_DEFAULT,
  },
}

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

export const AdminProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()

  const areaState = useEntityState(ADMIN_AREA_DEFAULT)
  const roleState = useEntityState(ADMIN_ROLE_DEFAULT)
  const serviceState = useEntityState(ADMIN_SERVICE_DEFAULT)
  const productState = useEntityState(ADMIN_PRODUCT_DEFAULT)
  const classState = useEntityState(ADMIN_CLASS_DEFAULT)

  const [saving, setSaving] = useState(false)
  
  // ✅ OTIMIZAÇÃO: Cache para evitar recarregamentos desnecessários
  const loadedEntitiesRef = React.useRef(new Set())

  const handleError = useCallback((error, fallbackMessage) => {
    const message = error?.message || fallbackMessage
    if (message) {
      showError(message)
    }
  }, [showError])

  // ✅ OTIMIZAÇÃO: Memoizar getEntityState
  const getEntityStateCallback = useCallback((entity) => {
    switch (entity) {
      case "areas":
        return { config: ENTITY_CONFIG.areas, state: areaState }
      case "roles":
        return { config: ENTITY_CONFIG.roles, state: roleState }
      case "services":
        return { config: ENTITY_CONFIG.services, state: serviceState }
      case "products":
        return { config: ENTITY_CONFIG.products, state: productState }
      case "classes":
        return { config: ENTITY_CONFIG.classes, state: classState }
      default:
        throw new Error(`Entidade administrativa desconhecida: ${entity}`)
    }
  }, [areaState, roleState, serviceState, productState, classState])

  const loadEntities = useCallback(async (entity, forceReload = false) => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey, map } = config
    const {
      setListLoading,
      setListError,
      setItems,
      items,
    } = state

    // ✅ OTIMIZAÇÃO: Evitar recarregar se já foi carregado
    if (!forceReload && loadedEntitiesRef.current.has(entity) && items.length > 0) {
      return items
    }

    try {
      setListLoading(true)
      setListError(null)
      
      // Super Admin já é garantido pelo script server/createSuperAdmin.js
      // Removida verificação para evitar erros de permissão
      
      const response = await adminDb.listDocuments(collectionKey)
      const mapped = response.map(map)
      setItems(mapped)
      loadedEntitiesRef.current.add(entity) // Marcar como carregado
      return mapped
    } catch (error) {
      setListError(error)
      handleError(error, "Não foi possível carregar os dados.")
      return []
    } finally {
      setListLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleError])

  const loadEntityById = useCallback(async (entity, id) => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey, map, empty } = config
    const {
      setCurrentLoading,
      setCurrentError,
      setCurrent,
    } = state

    if (!id) {
      setCurrent(empty)
      return empty
    }

    try {
      setCurrentLoading(true)
      setCurrentError(null)
      const response = await adminDb.getDocument(collectionKey, id)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleError])

  const saveEntity = useCallback(async (entity, values) => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey, build } = config

    try {
      setSaving(true)
      const payload = build(values)

      if (values?.id) {
        await adminDb.updateDocument(collectionKey, values.id, payload)
        showSuccess("Registro atualizado com sucesso!")
      } else {
        const newId = await adminDb.createDocument(collectionKey, payload)
        values.id = newId
        showSuccess("Registro criado com sucesso!")
      }
      // ✅ OTIMIZAÇÃO: Forçar reload após modificação
      await loadEntities(entity, true)
    } catch (error) {
      handleError(error, "Não foi possível salvar o registro.")
      throw error
    } finally {
      setSaving(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleError, loadEntities, showSuccess])

  const deactivateEntity = useCallback(async (entity, id) => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey } = config
    const { setItems } = state

    try {
      setSaving(true)
      await adminDb.deactivateDocument(collectionKey, id)
      showSuccess("Registro inativado com sucesso!")
      // ✅ OTIMIZAÇÃO: Forçar reload após modificação
      await loadEntities(entity, true)
    } catch (error) {
      handleError(error, "Não foi possível inativar o registro.")
      throw error
    } finally {
      setSaving(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleError, loadEntities, showSuccess])

  const deleteEntity = useCallback(async (entity, id) => {
    const { config, state } = getEntityStateCallback(entity)
    const { collectionKey, empty } = config
    const { setCurrent } = state

    if (!id) {
      return
    }

    try {
      setSaving(true)
      await adminDb.deleteDocument(collectionKey, id)
      showSuccess("Registro excluído com sucesso!")
      // ✅ OTIMIZAÇÃO: Forçar reload após modificação
      await loadEntities(entity, true)
      setCurrent(empty)
    } catch (error) {
      handleError(error, "Não foi possível excluir o registro.")
      throw error
    } finally {
      setSaving(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleError, loadEntities, showSuccess])

  const clearEntity = useCallback(entity => {
    const { config, state } = getEntityStateCallback(entity)
    const { empty } = config
    state.setCurrent(empty)
    state.setCurrentError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadAreas = useCallback(() => loadEntities("areas"), [loadEntities])
  const loadRoles = useCallback(() => loadEntities("roles"), [loadEntities])
  const loadServices = useCallback(() => loadEntities("services"), [loadEntities])
  const loadProducts = useCallback(() => loadEntities("products"), [loadEntities])
  const loadClasses = useCallback(() => loadEntities("classes"), [loadEntities])

  const loadArea = useCallback(id => loadEntityById("areas", id), [loadEntityById])
  const loadRole = useCallback(id => loadEntityById("roles", id), [loadEntityById])
  const loadService = useCallback(id => loadEntityById("services", id), [loadEntityById])
  const loadProduct = useCallback(id => loadEntityById("products", id), [loadEntityById])
  const loadClass = useCallback(id => loadEntityById("classes", id), [loadEntityById])

  const saveArea = useCallback(values => saveEntity("areas", values), [saveEntity])
  const saveRole = useCallback(values => saveEntity("roles", values), [saveEntity])
  const saveService = useCallback(values => saveEntity("services", values), [saveEntity])
  const saveProduct = useCallback(values => saveEntity("products", values), [saveEntity])
  
  // Função para gerar sessões da turma (respeita startDate e endDate)
  const generateSessionsForClass = useCallback(async (classId, classData) => {
    try {
      const { createSession } = await import('../classSessions/classSessions.db')

      // Datas base
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const startBase = classData?.startDate ? new Date(classData.startDate) : new Date(today)
      startBase.setHours(0, 0, 0, 0)
      const startFrom = startBase < today ? today : startBase

      const twoMonthsLater = new Date(startFrom)
      twoMonthsLater.setMonth(twoMonthsLater.getMonth() + 2)

      let endLimit = new Date(twoMonthsLater)
      if (classData?.endDate) {
        const endDate = new Date(classData.endDate)
        endDate.setHours(23, 59, 59, 999)
        if (endDate < endLimit) endLimit = endDate
      }

      const weekday = classData.weekday
      const sessions = []
      let currentDate = new Date(startFrom)

      // Avançar até o primeiro dia da semana correto a partir de startFrom
      while (currentDate.getDay() !== weekday) {
        currentDate.setDate(currentDate.getDate() + 1)
      }

      // Gerar semanalmente até o limite definido
      while (currentDate <= endLimit) {
        const sessionDate = currentDate.toISOString().split('T')[0]

        const sessionData = {
          idConfiguration: classId,
          idActivity: classData.idService,
          idArea: classData.idArea,
          idInstructor: classData.idInstructor,
          activityDate: sessionDate,
          startTime: classData.startTime,
          endTime: classData.endTime,
          capacity: classData.maxCapacity || 0,
          ocupation: 0,
          status: 1,
          allowChoosingSpot: false,
          confirmed: false,
          cancelled: false,
          cancelReason: '',
          notes: '',
          active: true,
        }

        await createSession(sessionData)
        sessions.push(sessionData)

        // Próxima semana
        currentDate.setDate(currentDate.getDate() + 7)
      }

    } catch (error) {
      console.error('Erro ao gerar sessões:', error)
      throw error
    }
  }, [])

  // Salvar turma com validação de endDate e integrações
  const saveClass = useCallback(async (values) => {
    const isNew = !values?.id

    // Se estiver definindo/alterando data final em edição, validar matrículas primeiro
    if (!isNew && values?.endDate !== undefined) {
      try {
        // Validar apenas quando for definir uma endDate não vazia e diferente da atual
        const endDateProvided = Boolean(values.endDate)
        if (endDateProvided) {
          const { getFunctions, httpsCallable } = await import('firebase/functions')
          const { getFirebaseBackend } = await import('../../helpers/firebase_helper')
          const backend = getFirebaseBackend()
          const functions = getFunctions(backend.app)
          const validateFn = httpsCallable(functions, 'validateClassEndDate')
          const resp = await validateFn({ classId: values.id })
          if (resp?.data && resp.data.valid === false) {
            showError(resp.data.message || 'Não é possível finalizar a turma com matrículas ativas.')
            throw new Error(resp.data.message || 'Não é possível finalizar a turma com matrículas ativas.')
          }
        }
      } catch (err) {
        // Erro já exibido
        throw err
      }
    }

    // Persistir alterações
    await saveEntity('classes', values)

    const savedClassId = values.id // saveEntity injeta o id quando cria

    // Se for nova turma, gerar sessões até 2 meses respeitando startDate/endDate
    if (isNew && savedClassId) {
      try {
        await generateSessionsForClass(savedClassId, values)
      } catch (error) {
        console.error('Erro ao gerar sessões:', error)
      }
    }

    // Se endDate foi definida (edição), apagar sessões futuras após a data final
  if (!isNew && values?.endDate) {
      try {
        const { getFunctions, httpsCallable } = await import("firebase/functions")
        const { getFirebaseBackend } = await import("../../helpers/firebase_helper")
        const backend = getFirebaseBackend()
        const functions = getFunctions(backend.app)

        const deleteAfterEndDateFn = httpsCallable(functions, "deleteFutureSessions")
        await deleteAfterEndDateFn({ classId: values.id, endDate: values.endDate })

        const todayStr = new Date().toISOString().split("T")[0]
        const deleteUpcomingFn = httpsCallable(functions, "deleteUpcomingSessions")
        await deleteUpcomingFn({ classId: values.id, fromDate: todayStr })
      } catch (error) {
        console.error('Erro ao excluir sessões futuras:', error)
      }
    }

    return savedClassId
  }, [saveEntity, generateSessionsForClass, showError])

  const deactivateArea = useCallback(id => deactivateEntity("areas", id), [deactivateEntity])
  const deactivateRole = useCallback(id => deactivateEntity("roles", id), [deactivateEntity])
  const deactivateService = useCallback(id => deactivateEntity("services", id), [deactivateEntity])
  const deactivateProduct = useCallback(id => deactivateEntity("products", id), [deactivateEntity])

  const deleteArea = useCallback(id => deleteEntity("areas", id), [deleteEntity])
  const deleteRole = useCallback(id => deleteEntity("roles", id), [deleteEntity])
  const deleteService = useCallback(id => deleteEntity("services", id), [deleteEntity])
  const deleteProduct = useCallback(id => deleteEntity("products", id), [deleteEntity])
  const deleteClass = useCallback(id => deleteEntity("classes", id), [deleteEntity])

  const clearArea = useCallback(() => clearEntity("areas"), [clearEntity])
  const clearRole = useCallback(() => clearEntity("roles"), [clearEntity])
  const clearService = useCallback(() => clearEntity("services"), [clearEntity])
  const clearProduct = useCallback(() => clearEntity("products"), [clearEntity])
  const clearClass = useCallback(() => clearEntity("classes"), [clearEntity])

  const value = useMemo(() => ({
    // data
    areas: areaState.items,
    roles: roleState.items,
    services: serviceState.items,
    products: productState.items,
    classes: classState.items,

    // current
    currentArea: areaState.current,
    currentRole: roleState.current,
    currentService: serviceState.current,
    currentProduct: productState.current,
    currentClass: classState.current,

    // loading flags
    areasLoading: areaState.listLoading,
    rolesLoading: roleState.listLoading,
    servicesLoading: serviceState.listLoading,
    productsLoading: productState.listLoading,
    classesLoading: classState.listLoading,

    currentAreaLoading: areaState.currentLoading,
    currentRoleLoading: roleState.currentLoading,
    currentServiceLoading: serviceState.currentLoading,
    currentProductLoading: productState.currentLoading,
    currentClassLoading: classState.currentLoading,

    saving,

    // operations
    loadAreas,
    loadRoles,
    loadServices,
    loadProducts,
    loadClasses,

    loadArea,
    loadRole,
    loadService,
    loadProduct,
    loadClass,

    saveArea,
    saveRole,
    saveService,
    saveProduct,
    saveClass,

    deactivateArea,
    deactivateRole,
    deactivateService,
    deactivateProduct,

    deleteArea,
    deleteRole,
    deleteService,
    deleteProduct,
    deleteClass,

    clearArea,
    clearRole,
    clearService,
    clearProduct,
    clearClass,
  }), [
    // ✅ OTIMIZAÇÃO: Apenas dados que realmente devem causar re-render
    areaState.items,
    areaState.current,
    areaState.listLoading,
    areaState.currentLoading,
    roleState.items,
    roleState.current,
    roleState.listLoading,
    roleState.currentLoading,
    serviceState.items,
    serviceState.current,
    serviceState.listLoading,
    serviceState.currentLoading,
    productState.items,
    productState.current,
    productState.listLoading,
    productState.currentLoading,
    classState.items,
    classState.current,
    classState.listLoading,
    classState.currentLoading,
    saving,
    // Funções são estáveis (useCallback)
    loadAreas,
    loadRoles,
    loadServices,
    loadProducts,
    loadClasses,
    loadArea,
    loadRole,
    loadService,
    loadProduct,
    loadClass,
    saveArea,
    saveRole,
    saveService,
    saveProduct,
    saveClass,
    deactivateArea,
    deactivateRole,
    deactivateService,
    deactivateProduct,
    deleteArea,
    deleteRole,
    deleteService,
    deleteProduct,
    deleteClass,
    clearArea,
    clearRole,
    clearService,
    clearProduct,
    clearClass,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ])

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export const useAdmin = () => {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error("useAdmin deve ser usado dentro de um AdminProvider")
  }
  return context
}
