/**
 * Script para corrigir Super Admin
 * Executa: node server/fixSuperAdmin.js
 */

const admin = require('firebase-admin')
const serviceAccount = require('../functions/serviceAccountKey.json')

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

const db = admin.firestore()

async function fixSuperAdmin(uid) {
  console.log(`🔧 Corrigindo Super Admin: ${uid}\n`)
  
  try {
    const employeeRef = db.collection('employees').doc(uid)
    
    await employeeRef.update({
      isSuperAdmin: true,
      active: true,
      roleId: 'super-admin',
      role: {
        id: 'super-admin',
        name: 'Super Admin',
        permissions: [],
        isSuperAdmin: true
      },
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    })
    
    console.log('✅ Super Admin corrigido!')
    console.log('   isSuperAdmin: true')
    console.log('   active: true')
    console.log('   roleId: super-admin')
    console.log('   role.isSuperAdmin: true\n')
    
    const updated = await employeeRef.get()
    console.log('📋 Dados atualizados:')
    console.log(JSON.stringify(updated.data(), null, 2))
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Erro:', error)
    process.exit(1)
  }
}

fixSuperAdmin('555gaS7Q0DTLbvVH7KQhjfhhia43')

