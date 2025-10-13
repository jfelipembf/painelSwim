/**
 * PERMISSION MIDDLEWARE
 * Middleware para proteger rotas baseado em permissões
 * 
 * USO:
 * <PermissionMiddleware permission={PERMISSIONS.MEMBERS_VIEW}>
 *   <MembersList />
 * </PermissionMiddleware>
 */

import React from 'react'
import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const PermissionMiddleware = ({ permission, permissions, requireAll = false, fallbackPath = '/dashboard', children }) => {
  // Pega o usuário logado do Redux
  let user = useSelector(state => state.Login?.user || state.Account?.user)
  
  // Verifica se está autenticado
  const authUser = localStorage.getItem('authUser')
  if (!authUser) {
    console.warn('⚠️ PermissionMiddleware: Usuário não autenticado, redirecionando para /login')
    return <Navigate to="/login" replace />
  }
  
  // Fallback: busca do localStorage se não tem no Redux
  if (!user) {
    try {
      if (authUser) {
        user = JSON.parse(authUser)
      }
    } catch (error) {
      console.error('❌ Erro ao parsear authUser do localStorage:', error)
      // Se o JSON está corrompido, limpa e redireciona para login
      localStorage.removeItem('authUser')
      return <Navigate to="/login" replace />
    }
  }
  
  // Se ainda não tem usuário, algo está errado
  if (!user) {
    console.error('❌ PermissionMiddleware: Usuário não encontrado após verificações')
    localStorage.removeItem('authUser')
    return <Navigate to="/login" replace />
  }
  
  // Se não tem permissão definida, permite acesso (rota pública para usuários autenticados)
  if (!permission && !permissions) {
    return <>{children}</>
  }
  
  // Pega as permissões do usuário
  const userRole = user?.role
  const userPermissions = typeof userRole === 'object' ? (userRole?.permissions || []) : []
  const isSuperAdmin = user?.isSuperAdmin || (typeof userRole === 'object' && userRole?.isSuperAdmin)
  
  // Super admin tem acesso total
  if (isSuperAdmin) {
    return <>{children}</>
  }
  
  // TEMPORÁRIO: Se role é string (legado), verifica se é professor
  // Professores têm acesso a: dashboard, alunos e grade
  if (typeof userRole === 'string') {
    const roleName = userRole.toLowerCase()
    const isTeacher = roleName.includes('professor')
    
    if (isTeacher) {
      // Permissões permitidas para professores com role string
      const teacherAllowedPermissions = [
        'dashboard.view',
        'dashboard.operational.view',
        'members.view',
        'admin.schedule.view',
        'admin.schedule.edit',
      ]
      
      // Se não tem permissão definida, permite (rota sem proteção)
      if (!permission && !permissions) {
        return <>{children}</>
      }
      
      // Verifica permissão única
      if (permission && teacherAllowedPermissions.includes(permission)) {
        return <>{children}</>
      }
      
      // Verifica múltiplas permissões
      if (permissions && Array.isArray(permissions)) {
        const hasAccess = permissions.some(p => teacherAllowedPermissions.includes(p))
        if (hasAccess) {
          return <>{children}</>
        }
      }
    }
    
    // Se chegou aqui e é role string, bloqueia
    if (permission || permissions) {
      console.warn(`⚠️ Usuário com role string sem permissão. Redirecionando para ${fallbackPath}`)
      return <Navigate to={fallbackPath} replace />
    }
  }
  
  // Verifica permissão única
  if (permission) {
    const hasPermission = userPermissions.includes(permission)
    if (!hasPermission) {
      console.warn(`⚠️ Usuário sem permissão: ${permission}. Redirecionando para ${fallbackPath}`)
      return <Navigate to={fallbackPath} replace />
    }
    return <>{children}</>
  }
  
  // Verifica múltiplas permissões
  if (permissions && Array.isArray(permissions)) {
    const hasAccess = requireAll
      ? permissions.every(p => userPermissions.includes(p))
      : permissions.some(p => userPermissions.includes(p))
    
    if (!hasAccess) {
      console.warn(`⚠️ Usuário sem permissões: ${permissions.join(', ')}. Redirecionando para ${fallbackPath}`)
      return <Navigate to={fallbackPath} replace />
    }
    return <>{children}</>
  }
  
  return <>{children}</>
}

export default PermissionMiddleware
