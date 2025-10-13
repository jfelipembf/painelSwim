/**
 * Firebase Cloud Function - Criar Usuário no Authentication
 * Cria um usuário no Firebase Authentication quando um colaborador é criado
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')

// Inicializar Firebase Admin (se ainda não foi)
if (!admin.apps.length) {
  admin.initializeApp()
}

/**
 * Função callable para criar usuário no Authentication
 */
exports.createAuthUser = onCall({
  region: 'southamerica-east1',
  cors: true
}, async (request) => {
  const { email, password, displayName, role } = request.data

  // Validações
  if (!email || !password) {
    throw new HttpsError('invalid-argument', 'Email e senha são obrigatórios')
  }

  if (password.length < 6) {
    throw new HttpsError('invalid-argument', 'Senha deve ter no mínimo 6 caracteres')
  }

  try {
    // Criar usuário no Authentication
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: displayName || email,
      emailVerified: false
    })

    // Definir custom claims (role)
    if (role) {
      await admin.auth().setCustomUserClaims(userRecord.uid, {
        role: role
      })
    }

    console.log('✅ Usuário criado no Authentication:', userRecord.uid)

    return {
      success: true,
      uid: userRecord.uid,
      email: userRecord.email
    }
  } catch (error) {
    console.error('❌ Erro ao criar usuário:', error)
    
    // Tratar erros específicos
    if (error.code === 'auth/email-already-exists') {
      throw new HttpsError('already-exists', 'Este email já está cadastrado')
    }
    
    throw new HttpsError('internal', error.message || 'Erro ao criar usuário')
  }
})

/**
 * Função callable para atualizar senha do usuário
 */
exports.updateAuthUserPassword = onCall({
  region: 'southamerica-east1',
  cors: true
}, async (request) => {
  const { uid, password } = request.data

  // Validações
  if (!uid || !password) {
    throw new HttpsError('invalid-argument', 'UID e senha são obrigatórios')
  }

  if (password.length < 6) {
    throw new HttpsError('invalid-argument', 'Senha deve ter no mínimo 6 caracteres')
  }

  try {
    // Atualizar senha
    await admin.auth().updateUser(uid, {
      password
    })

    console.log('✅ Senha atualizada para usuário:', uid)

    return {
      success: true,
      uid
    }
  } catch (error) {
    console.error('❌ Erro ao atualizar senha:', error)
    throw new HttpsError('internal', error.message || 'Erro ao atualizar senha')
  }
})
