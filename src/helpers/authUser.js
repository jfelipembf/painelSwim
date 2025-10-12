/**
 * AUTH USER HELPER - Funções para gerenciar usuários no Firebase Authentication
 */

import { getFunctions, httpsCallable } from 'firebase/functions'
import { getFirebaseBackend } from './firebase_helper'

/**
 * Criar usuário no Firebase Authentication
 */
export const createAuthUser = async ({ email, password, displayName, role }) => {
  try {
    const backend = getFirebaseBackend()
    const functions = getFunctions(backend.app, 'southamerica-east1')
    const createUser = httpsCallable(functions, 'createAuthUser')
    
    const result = await createUser({
      email,
      password,
      displayName,
      role
    })
    
    return result.data
  } catch (error) {
    console.error('Erro ao criar usuário no Authentication:', error)
    throw new Error(error.message || 'Erro ao criar usuário')
  }
}

/**
 * Atualizar senha do usuário no Firebase Authentication
 */
export const updateAuthUserPassword = async ({ uid, password }) => {
  try {
    const backend = getFirebaseBackend()
    const functions = getFunctions(backend.app, 'southamerica-east1')
    const updatePassword = httpsCallable(functions, 'updateAuthUserPassword')
    
    const result = await updatePassword({
      uid,
      password
    })
    
    return result.data
  } catch (error) {
    console.error('Erro ao atualizar senha:', error)
    throw new Error(error.message || 'Erro ao atualizar senha')
  }
}
