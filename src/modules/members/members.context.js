import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  const [membersLoaded, setMembersLoaded] = useState(false)

  const [currentMember, setCurrentMember] = useState(MEMBER_PROFILE_DEFAULT)
  const [currentLoading, setCurrentLoading] = useState(false)
  const [currentError, setCurrentError] = useState(null)
  const [membersCache, setMembersCache] = useState({})

  const [saving, setSaving] = useState(false)
  const membersRef = useRef(members)
  const membersLoadedRef = useRef(false)
  const membersLoadingRef = useRef(false)
  const membersCacheRef = useRef(membersCache)

  useEffect(() => {
    membersRef.current = members
  }, [members])

  useEffect(() => {
    membersCacheRef.current = membersCache
  }, [membersCache])

  const handleError = useCallback(
    (error, fallbackMessage) => {
      const message = error?.message || fallbackMessage
      if (message) {
        showError(message)
      }
    },
    [showError]
  )

  const upsertMemberSummary = useCallback(record => {
    if (!record || !record.id) {
      return
    }

    const summary = mapMemberSummary(record)

    setMembers(prev => {
      const index = prev.findIndex(item => item.id === summary.id)
      if (index === -1) {
        return [summary, ...prev]
      }
      const next = [...prev]
      next[index] = { ...next[index], ...summary }
      return next
    })
  }, [])

  const updateMemberProfileCache = useCallback(record => {
    if (!record || !record.id) {
      return MEMBER_PROFILE_DEFAULT
    }

    const profile = mapMemberProfile(record)

    setMembersCache(prev => ({
      ...prev,
      [profile.id]: profile,
    }))

    setCurrentMember(prev => (prev?.id === profile.id ? profile : prev))

    return profile
  }, [])

  const loadMembers = useCallback(
    async (pageSize = 50, loadMore = false, options = {}) => {
      const { force = false } = options || {}

      if (!force && !loadMore && membersLoadedRef.current) {
        return membersRef.current
      }

      if (membersLoadingRef.current) {
        return membersRef.current
      }

      membersLoadingRef.current = true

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
          membersLoadedRef.current = true
          setMembersLoaded(true)
        }

        // Só atualizar paginação se tiver a estrutura nova
        if (response.items) {
          setLastVisible(response.lastVisible)
          setHasMore(response.hasMore)
        } else if (!loadMore) {
          setHasMore(false)
        }

        return list
      } catch (error) {
        console.error("Erro ao carregar membros:", error)
        setMembersError(error)
        handleError(error, "Não foi possível carregar os membros.")
        return []
      } finally {
        setMembersLoading(false)
        membersLoadingRef.current = false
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
        
        const mapped = updateMemberProfileCache(profile)
        upsertMemberSummary(profile)
        return mapped
      } catch (error) {
        setCurrentError(error)
        handleError(error, "Não foi possível carregar o perfil do membro.")
        return MEMBER_PROFILE_DEFAULT
      } finally {
        setCurrentLoading(false)
      }
    },
    [handleError, membersCache, updateMemberProfileCache, upsertMemberSummary]
  )


  const createMember = useCallback(
    async values => {
      try {
        setSaving(true)
        const memberId = await createMemberRecord(values)
        let record = null
        try {
          record = await fetchMemberProfile(memberId, {
            showMemberships: true,
            showsResponsibles: true,
          })
        } catch (error) {
          console.error("Erro ao buscar membro recém-criado:", error)
        }

        if (!record) {
          record = {
            ...values,
            id: memberId,
          }
        }

        upsertMemberSummary(record)
        updateMemberProfileCache(record)

        showSuccess("Membro cadastrado com sucesso!")
        return memberId
      } catch (error) {
        handleError(error, "Não foi possível cadastrar o membro.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, showSuccess, upsertMemberSummary, updateMemberProfileCache]
  )

  const updateMember = useCallback(
    async (memberId, values) => {
      if (!memberId) {
        throw new Error("ID do membro é obrigatório para atualização")
      }
      try {
        setSaving(true)
        await updateMemberRecord(memberId, values)

        let record = null
        try {
          record = await fetchMemberProfile(memberId, {
            showMemberships: true,
            showsResponsibles: true,
          })
        } catch (error) {
          console.error("Erro ao atualizar membro:", error)
        }

        if (!record) {
          record = {
            ...values,
            id: memberId,
          }
        }

        upsertMemberSummary(record)
        updateMemberProfileCache(record)

        showSuccess("Membro atualizado com sucesso!")
      } catch (error) {
        handleError(error, "Não foi possível atualizar o membro.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, showSuccess, upsertMemberSummary, updateMemberProfileCache]
  )

  const uploadMemberPhoto = useCallback(
    async (memberId, file) => {
      if (!memberId || !file) {
        return null
      }

      try {
        setSaving(true)
        const url = await uploadMemberPhotoRequest(memberId, file)
        let record = null
        try {
          record = await fetchMemberProfile(memberId)
        } catch (error) {
          console.error("Erro ao buscar membro após upload da foto:", error)
        }

        if (!record) {
          record = {
            ...(membersCacheRef.current[memberId] || {}),
            id: memberId,
            photoUrl: url,
          }
        } else {
          record = {
            ...record,
            photoUrl: url,
          }
        }

        upsertMemberSummary(record)
        updateMemberProfileCache(record)
        showSuccess("Foto atualizada com sucesso!")
        return url
      } catch (error) {
        handleError(error, "Não foi possível atualizar a foto.")
        throw error
      } finally {
        setSaving(false)
      }
    },
    [handleError, showSuccess, upsertMemberSummary, updateMemberProfileCache]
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
      membersLoaded,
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
      membersLoaded,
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
