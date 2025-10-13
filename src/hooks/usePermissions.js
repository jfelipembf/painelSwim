/**
 * USE PERMISSIONS HOOK
 * Hook para verificar permissões do usuário logado
 * 
 * USO:
 * const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions()
 * 
 * if (hasPermission(PERMISSIONS.MEMBERS_CREATE)) {
 *   // Mostrar botão de criar
 * }
 */

import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/**
 * Hook para verificar permissões
 */
export const usePermissions = () => {
  // Pega o usuário logado do Redux
  let user = useSelector(state => state.Login?.user || state.Account?.user)
  
  // Fallback: Se não tem no Redux, busca do localStorage
  if (!user) {
    try {
      const authUser = localStorage.getItem('authUser')
      if (authUser) {
        user = JSON.parse(authUser)
      }
    } catch (error) {
      console.error('Erro ao buscar usuário do localStorage:', error)
    }
  }
  
  // Pega as permissões do cargo do usuário
  const userPermissions = useMemo(() => {
    // Se role é objeto, pega as permissões
    if (user?.role && typeof user.role === 'object' && user.role.permissions) {
      return Array.isArray(user.role.permissions) ? user.role.permissions : []
    }
    
    // TEMPORÁRIO: Se role é string (legado), retorna permissões baseadas no cargo
    if (user?.role && typeof user.role === 'string') {
      const roleName = user.role.toLowerCase()
      
      // Professores têm acesso limitado
      if (roleName.includes('professor')) {
        return [
          'dashboard.view',
          'dashboard.operational.view',
          'members.view',
          'admin.schedule.view',
          'admin.schedule.edit',
        ]
      }
    }
    
    return []
  }, [user])
  
  /**
   * Verifica se o usuário tem uma permissão específica
   * @param {string} permission - Permissão a verificar (ex: 'members.create')
   * @returns {boolean}
   */
  const hasPermission = (permission) => {
    if (!permission) return false
    
    // Super admin tem todas as permissões
    const isSuperAdmin = user?.isSuperAdmin || (user?.role && typeof user.role === 'object' && user.role.isSuperAdmin)
    if (isSuperAdmin) return true
    
    return userPermissions.includes(permission)
  }
  
  /**
   * Verifica se o usuário tem PELO MENOS UMA das permissões
   * @param {array} permissions - Array de permissões
   * @returns {boolean}
   */
  const hasAnyPermission = (permissions) => {
    if (!Array.isArray(permissions) || permissions.length === 0) return false
    
    // Super admin tem todas as permissões
    const isSuperAdmin = user?.isSuperAdmin || (user?.role && typeof user.role === 'object' && user.role.isSuperAdmin)
    if (isSuperAdmin) return true
    
    return permissions.some(permission => userPermissions.includes(permission))
  }
  
  /**
   * Verifica se o usuário tem TODAS as permissões
   * @param {array} permissions - Array de permissões
   * @returns {boolean}
   */
  const hasAllPermissions = (permissions) => {
    if (!Array.isArray(permissions) || permissions.length === 0) return false
    
    // Super admin tem todas as permissões
    const isSuperAdmin = user?.isSuperAdmin || (user?.role && typeof user.role === 'object' && user.role.isSuperAdmin)
    if (isSuperAdmin) return true
    
    return permissions.every(permission => userPermissions.includes(permission))
  }
  
  /**
   * Verifica se pode acessar um recurso (qualquer ação)
   * @param {string} resource - Recurso (ex: 'members')
   * @returns {boolean}
   */
  const canAccessResource = (resource) => {
    if (!resource) return false
    
    // Super admin tem todas as permissões
    const isSuperAdmin = user?.isSuperAdmin || (user?.role && typeof user.role === 'object' && user.role.isSuperAdmin)
    if (isSuperAdmin) return true
    
    // Verifica se tem alguma permissão que começa com o recurso
    return userPermissions.some(permission => permission.startsWith(`${resource}.`))
  }
  
  /**
   * Verifica se pode realizar uma ação em um recurso
   * @param {string} resource - Recurso (ex: 'members')
   * @param {string} action - Ação (ex: 'create')
   * @returns {boolean}
   */
  const canPerformAction = (resource, action) => {
    if (!resource || !action) return false
    
    // Super admin tem todas as permissões
    const isSuperAdmin = user?.isSuperAdmin || (user?.role && typeof user.role === 'object' && user.role.isSuperAdmin)
    if (isSuperAdmin) return true
    
    const permission = `${resource}.${action}`
    return userPermissions.includes(permission)
  }
  
  const isSuperAdmin = user?.isSuperAdmin || (user?.role && typeof user.role === 'object' && user.role.isSuperAdmin) || false
  
  return {
    userPermissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessResource,
    canPerformAction,
    isSuperAdmin,
  }
}

/**
 * Componente para renderização condicional baseada em permissões
 * 
 * USO:
 * <PermissionGuard permission={PERMISSIONS.MEMBERS_CREATE}>
 *   <Button>Criar Aluno</Button>
 * </PermissionGuard>
 */
export const PermissionGuard = ({ 
  permission, 
  permissions, 
  requireAll = false,
  fallback = null,
  children 
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions()
  
  let hasAccess = false
  
  if (permission) {
    // Verifica permissão única
    hasAccess = hasPermission(permission)
  } else if (permissions && Array.isArray(permissions)) {
    // Verifica múltiplas permissões
    hasAccess = requireAll 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions)
  }
  
  return hasAccess ? children : fallback
}

export default usePermissions
