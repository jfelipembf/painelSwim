/**
 * Script para criar Role Padrão para Novos Usuários
 * Executa: node server/createDefaultRole.js
 */

const admin = require('firebase-admin')
const serviceAccount = require('../functions/serviceAccountKey.json')

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

const db = admin.firestore()

/**
 * Criar role padrão para novos usuários
 * Com permissão apenas para dashboard operacional e grade de horários
 */
async function createDefaultUserRole() {
  console.log('📋 Criando Role Padrão para Novos Usuários...\n')
  
  try {
    const roleRef = db.collection('roles').doc('default-user')
    
    const roleData = {
      id: 'default-user',
      name: 'Usuário Padrão',
      description: 'Permissões básicas para novos usuários - acesso ao dashboard operacional e grade de horários',
      isSuperAdmin: false,
      active: true,
      permissions: [
        'dashboard.operational.view',  // Dashboard Operacional
        'admin.schedule.view',          // Grade de Horários (visualizar)
      ],
      idArea: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }
    
    await roleRef.set(roleData, { merge: true })
    
    console.log('✅ Role "Usuário Padrão" criada com sucesso!')
    console.log('\n📋 Detalhes da Role:')
    console.log(`   ID: default-user`)
    console.log(`   Nome: ${roleData.name}`)
    console.log(`   Descrição: ${roleData.description}`)
    console.log(`\n🔐 Permissões:`)
    roleData.permissions.forEach(perm => {
      console.log(`   ✓ ${perm}`)
    })
    console.log('\n')
    
    return 'default-user'
  } catch (error) {
    console.error('❌ Erro ao criar role padrão:', error)
    throw error
  }
}

async function main() {
  console.log('\n' + '='.repeat(60))
  console.log('🚀 CRIANDO ROLE PADRÃO PARA NOVOS USUÁRIOS')
  console.log('='.repeat(60) + '\n')
  
  try {
    await createDefaultUserRole()
    
    console.log('='.repeat(60))
    console.log('✅ PROCESSO CONCLUÍDO COM SUCESSO!')
    console.log('='.repeat(60) + '\n')
    
    console.log('💡 Próximos passos:')
    console.log('   1. A role "default-user" está disponível no sistema')
    console.log('   2. Novos usuários registrados receberão esta role automaticamente')
    console.log('   3. Você pode editar as permissões desta role no painel admin\n')
    
    process.exit(0)
  } catch (error) {
    console.error('\n❌ ERRO NO PROCESSO:', error)
    process.exit(1)
  }
}

main()

