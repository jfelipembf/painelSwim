import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react"

import { useToast } from "../../hooks/ui/useToast"
import {
  fetchMemberProfile,
  fetchMembers,
  createMemberRecord,
  updateMemberRecord,
  uploadMemberPhoto as uploadMemberPhotoRequest,
} from "./members.db"
import {
  mapMemberProfile,
  mapMemberSummary,
} from "./members.domain"
import {
  MEMBER_PROFILE_DEFAULT,
} from "./members.types"

const MembersContext = createContext(null)

export const MembersProvider = ({ children }) => {
  const { showError, showSuccess } = useToast()

  const [members, setMembers] = useState([])
  const [membersLoading, setMembersLoading] = useState(false)
  const [membersError, setMembersError] = useState(null)
  const [lastVisible, setLastVisible] = useState(null)
  const [hasMore, setHasMore] = useState(false)

  const [currentMember, setCurrentMember] = useState(MEMBER_PROFILE_DEFAULT)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [currentError, setCurrentError] = useState(null)
  const [membersCache, setMembersCache] = useState({})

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

  const loadMembers = useCallback(
    async (pageSize = 50, loadMore = false) => {
      try {
        setMembersLoading(true)
        setMembersError(null)
        
        const response = await fetchMembers(pageSize, loadMore ? lastVisible : null)
        
        // Verificar se response tem a estrutura nova (com items) ou antiga (array direto)
        const list = response.items ? response.items : (Array.isArray(response) ? response : [])
        
        const mappedList = list.map(mapMemberSummary)
        
        if (loadMore) {
          setMembers(prev => [...prev, ...mappedList])
        } else {
          setMembers(mappedList)
        }
        
        // Só atualizar paginação se tiver a estrutura nova
        if (response.items) {
          setLastVisible(response.lastVisible)
          setHasMore(response.hasMore)
        }
        
        return list
      } catch (error) {
        console.error("Erro ao carregar membros:", error)
        setMembersError(error)
        handleError(error, "Não foi possível carregar os membros.")
        return []
      } finally {
        setMembersLoading(false)
      }
    },
    [handleError, lastVisible]
  )

  const loadMemberProfile = useCallback(
    async (memberId, options = {}) => {
      if (!memberId) {
        setCurrentMember(MEMBER_PROFILE_DEFAULT)
        return MEMBER_PROFILE_DEFAULT
      }

      // Verificar cache primeiro
      if (membersCache[memberId] && !options.forceRefresh) {
        setCurrentMember(membersCache[memberId])
        return membersCache[memberId]
      }

      try {
        setCurrentLoading(true)
        setCurrentError(null)
        const profile = await fetchMemberProfile(memberId, options)
        
        if (!profile) {
          setCurrentMember(MEMBER_PROFILE_DEFAULT)
          return MEMBER_PROFILE_DEFAULT
        }
        
        const mapped = mapMemberProfile(profile)
        
        // Salvar no cache
        setMembersCache(prev => ({
          ...prev,
          [memberId]: mapped
        }))
        
        setCurrentMember(mapped)
        return mapped
      } catch (error) {
        setCurrentError(error)
        handleError(error, "Não foi possível carregar o perfil do membro.")
        return MEMBER_PROFILE_DEFAULT
      } finally {
        setCurrentLoading(false)
      }
    },
    [handleError, membersCache]
  )


  const createMember = useCallback(
    async values => {
      try {
        setSaving(true)
        const memberId = await createMemberRecord(values)
        await loadMembers()
        showSuccess("Membro cadastrado com sucesso!")
        return memberId
      } catch (error) {
        handleError(error, "Não foi possível cadastrar o membro.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadMembers, showSuccess]
  )

  const updateMember = useCallback(
    async (memberId, values) => {
      if (!memberId) {
        throw new Error("ID do membro é obrigatório para atualização")
      }
      try {
        setSaving(true)
        await updateMemberRecord(memberId, values)
        await loadMembers()
        showSuccess("Membro atualizado com sucesso!")
      } catch (error) {
        handleError(error, "Não foi possível atualizar o membro.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadMembers, showSuccess]
  )

  const uploadMemberPhoto = useCallback(
    async (memberId, file) => {
      if (!memberId || !file) {
        return null
      }

      try {
        setSaving(true)
        const url = await uploadMemberPhotoRequest(memberId, file)
        setCurrentMember(prev =>
          prev ? { ...prev, photoUrl: url } : prev
        )
        await loadMembers()
        showSuccess("Foto atualizada com sucesso!")
        return url
      } catch (error) {
        handleError(error, "Não foi possível atualizar a foto.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, loadMembers, showSuccess]
  )

  const clearCurrentMember = useCallback(() => {
    setCurrentMember(MEMBER_PROFILE_DEFAULT)
    setCurrentError(null)
  }, [])

  const value = useMemo(
    () => ({
      members,
      membersLoading,
      membersError,
      hasMore,
      currentMember,
      currentLoading,
      currentError,
      saving,
      loadMembers,
      loadMemberProfile,
      createMember,
      updateMember,
      uploadMemberPhoto,
      clearCurrentMember,
    }),
    [
      clearCurrentMember,
      currentError,
      currentLoading,
      currentMember,
      loadMemberProfile,
      loadMembers,
      createMember,
      updateMember,
      uploadMemberPhoto,
      members,
      membersError,
      membersLoading,
      hasMore,
      saving,
    ]
  )

  return <MembersContext.Provider value={value}>{children}</MembersContext.Provider>
}

export const useMembers = () => {
  const context = useContext(MembersContext)
  if (!context) {
    throw new Error("useMembers deve ser usado dentro de um MembersProvider")
  }
  return context
}
