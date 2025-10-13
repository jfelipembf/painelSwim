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
  const userPermissions = (userRole && typeof userRole === 'object') ? (userRole.permissions || []) : []
  
  // ✅ VERIFICAÇÃO CORRETA: user.isSuperAdmin OU role.isSuperAdmin
  const isSuperAdmin = Boolean(
    user?.isSuperAdmin === true || 
    (userRole && typeof userRole === 'object' && userRole.isSuperAdmin === true)
  )
  
  // Super admin tem acesso total
  if (isSuperAdmin) {
    return <>{children}</>
  }
  
  // Se role não existe ou não é um objeto válido, bloqueia acesso
  if (!userRole || typeof userRole !== 'object') {
    console.warn(`⚠️ Usuário sem cargo válido. Redirecionando para ${fallbackPath}`)
    return <Navigate to={fallbackPath} replace />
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
