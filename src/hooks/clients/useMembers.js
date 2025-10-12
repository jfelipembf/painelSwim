import { useCallback, useMemo } from "react"

import { useMembers as useMembersContext } from "../../modules/members/members.context"

export const useMembers = () => {
  const {
    members,
    membersLoading,
    membersError,
    currentMember,
    currentLoading,
    currentError,
    services,
    servicesLoading,
    servicesError,
    loadMembers,
    loadMemberProfile,
    loadMemberServices,
    createMember,
    updateMember,
    clearCurrentMember,
  } = useMembersContext()

  const fetchMemberWithServices = useCallback(
    async (memberId, options = {}) => {
      const profile = await loadMemberProfile(memberId, options)
      await loadMemberServices(memberId)
      return profile
    },
    [loadMemberProfile, loadMemberServices]
  )

  return useMemo(
    () => ({
      members,
      membersLoading,
      membersError,
      currentMember,
      currentLoading,
      currentError,
      services,
      servicesLoading,
      servicesError,
      loadMembers,
      loadMemberProfile,
      loadMemberServices,
      createMember,
      updateMember,
      fetchMemberWithServices,
      clearCurrentMember,
    }),
    [
      clearCurrentMember,
      currentError,
      currentLoading,
      currentMember,
      fetchMemberWithServices,
      loadMemberProfile,
      loadMemberServices,
      loadMembers,
      createMember,
      updateMember,
      members,
      membersError,
      membersLoading,
      services,
      servicesError,
      servicesLoading,
    ]
  )
}
