/**
 * Script para criar Cargo Super Admin e Usuário Super Admin
 * 
 * Execute: node server/createSuperAdmin.js
 */

const admin = require('firebase-admin')
const serviceAccount = require('../functions/serviceAccountKey.json')

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

const db = admin.firestore()

async function createSuperAdminRole() {
  console.log('🔐 Criando cargo Super Admin...\n')
  
  try {
    // Criar cargo Super Admin
    const roleRef = db.collection('adminRoles').doc('super-admin')
    
    await roleRef.set({
      id: 'super-admin',
      name: 'Super Admin',
      description: 'Acesso total ao sistema - Todas as permissões',
      idArea: null,
      permissions: [], // Vazio porque isSuperAdmin = true dá todas as permissões
      isSuperAdmin: true,
      active: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    })
    
    console.log('✅ Cargo Super Admin criado com sucesso!')
    console.log('   ID: super-admin')
    console.log('   Nome: Super Admin')
    console.log('   isSuperAdmin: true\n')
    
    return 'super-admin'
  } catch (error) {
    console.error('❌ Erro ao criar cargo:', error)
    throw error
  }
}

async function createSuperAdminUser(email, password, name) {
  console.log('👤 Criando usuário Super Admin...\n')
  
  try {
    // 1. Criar usuário no Firebase Auth
    let userAuth
    try {
      userAuth = await admin.auth().createUser({
        email: email,
        password: password,
        displayName: name,
        emailVerified: true
      })
      console.log('✅ Usuário criado no Firebase Auth')
      console.log(`   UID: ${userAuth.uid}`)
      console.log(`   Email: ${email}\n`)
    } catch (authError) {
      if (authError.code === 'auth/email-already-exists') {
        console.log('⚠️  Usuário já existe no Auth, buscando...')
        userAuth = await admin.auth().getUserByEmail(email)
        console.log(`   UID: ${userAuth.uid}\n`)
      } else {
        throw authError
      }
    }
    
    // 2. Criar/Atualizar documento do colaborador no Firestore
    const employeeRef = db.collection('employees').doc(userAuth.uid)
    
    await employeeRef.set({
      id: userAuth.uid,
      uid: userAuth.uid,
      email: email,
      firstName: name.split(' ')[0],
      lastName: name.split(' ').slice(1).join(' ') || '',
      fullName: name,
      phone: '',
      roleId: 'super-admin',
      role: {
        id: 'super-admin',
        name: 'Super Admin',
        permissions: [],
        isSuperAdmin: true
      },
      isSuperAdmin: true, // Flag adicional no usuário
      status: 'active',
      active: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true })
    
    console.log('✅ Colaborador criado/atualizado no Firestore')
    console.log(`   ID: ${userAuth.uid}`)
    console.log(`   Nome: ${name}`)
    console.log(`   Cargo: Super Admin\n`)
    
    return userAuth.uid
  } catch (error) {
    console.error('❌ Erro ao criar usuário:', error)
    throw error
  }
}

async function main() {
  console.log('\n' + '='.repeat(60))
  console.log('🚀 CRIAÇÃO DE SUPER ADMIN')
  console.log('='.repeat(60) + '\n')
  
  // Configurações do Super Admin
  const SUPER_ADMIN_EMAIL = 'admin@a2aquatica.com'
  const SUPER_ADMIN_PASSWORD = 'Admin@123456' // MUDE ISSO DEPOIS!
  const SUPER_ADMIN_NAME = 'Administrador Sistema'
  
  try {
    // 1. Criar cargo Super Admin
    await createSuperAdminRole()
    
    // 2. Criar usuário Super Admin
    await createSuperAdminUser(SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD, SUPER_ADMIN_NAME)
    
    console.log('='.repeat(60))
    console.log('✅ SUPER ADMIN CRIADO COM SUCESSO!')
    console.log('='.repeat(60))
    console.log('\n📋 CREDENCIAIS DE ACESSO:')
    console.log(`   Email: ${SUPER_ADMIN_EMAIL}`)
    console.log(`   Senha: ${SUPER_ADMIN_PASSWORD}`)
    console.log('\n⚠️  IMPORTANTE: Altere a senha após o primeiro login!\n')
    console.log('='.repeat(60) + '\n')
    
  } catch (error) {
    console.error('\n❌ Erro ao criar Super Admin:', error)
    process.exit(1)
  }
  
  process.exit(0)
}

// Executar
main()
