/**
 * Script para reativar usuário
 * Executa: node server/reactivateUser.js
 */

const admin = require('firebase-admin')
const serviceAccount = require('../functions/serviceAccountKey.json')

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

const db = admin.firestore()

async function reactivateUser(uid) {
  console.log(`🔄 Reativando usuário: ${uid}\n`)
  
  try {
    const employeeRef = db.collection('employees').doc(uid)
    const employeeSnap = await employeeRef.get()
    
    if (!employeeSnap.exists) {
      console.error('❌ Usuário não encontrado!')
      return
    }
    
    const currentData = employeeSnap.data()
    console.log('📋 Dados atuais:')
    console.log(`   Email: ${currentData.email}`)
    console.log(`   Nome: ${currentData.name} ${currentData.lastName}`)
    console.log(`   Active: ${currentData.active}`)
    console.log(`   Role: ${currentData.roleId}`)
    console.log(`   isSuperAdmin: ${currentData.isSuperAdmin}\n`)
    
    // Reativar usuário
    await employeeRef.update({
      active: true,
      deletedAt: admin.firestore.FieldValue.delete(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    })
    
    console.log('✅ Usuário reativado com sucesso!')
    console.log('   Active: true')
    console.log('   deletedAt: removido\n')
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Erro ao reativar usuário:', error)
    process.exit(1)
  }
}

// UID do usuário para reativar
const userUid = '555gaS7Q0DTLbvVH7KQhjfhhia43'

reactivateUser(userUid)

