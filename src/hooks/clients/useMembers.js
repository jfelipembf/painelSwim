import { useMembers as useMembersContext } from "../../modules/members/members.context"

export const useMembers = () => {
  const {
    members,
    membersLoading,
    membersLoaded,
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
  } = useMembersContext()

  return {
    members,
    membersLoading,
    membersLoaded,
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
  }
}
