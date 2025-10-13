/**
 * Script para adicionar campo birthdayMonthDay aos membros existentes
 * 
 * Este campo é necessário para a Cloud Function de aniversários funcionar de forma otimizada
 * Formato: MM-DD (ex: 12-25 para 25 de dezembro)
 * 
 * Execute: node server/addBirthdayMonthDayField.js
 */

const admin = require('firebase-admin')
const serviceAccount = require('../functions/serviceAccountKey.json')
const moment = require('moment')

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
})

const db = admin.firestore()

/**
 * Formata data de aniversário para MM-DD
 */
const formatBirthdayMonthDay = (birthday) => {
  if (!birthday) return null
  
  try {
    // Tenta diferentes formatos
    let date
    
    if (birthday instanceof admin.firestore.Timestamp) {
      date = birthday.toDate()
    } else if (typeof birthday === 'string') {
      date = moment(birthday, ['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'], true).toDate()
    } else if (birthday instanceof Date) {
      date = birthday
    } else {
      return null
    }
    
    return moment(date).format('MM-DD')
  } catch (error) {
    console.error('Erro ao formatar data:', error)
    return null
  }
}

/**
 * Adiciona campo birthdayMonthDay a todos os membros
 */
async function addBirthdayMonthDayField() {
  console.log('🚀 Iniciando atualização de membros...\n')
  
  try {
    // Busca todos os membros
    const snapshot = await db.collection('members').get()
    
    if (snapshot.empty) {
      console.log('❌ Nenhum membro encontrado')
      return
    }
    
    console.log(`📊 Total de membros: ${snapshot.size}\n`)
    
    let updated = 0
    let skipped = 0
    let errors = 0
    
    // Processa em lotes de 500 (limite do Firestore)
    const batch = db.batch()
    let batchCount = 0
    
    for (const doc of snapshot.docs) {
      const data = doc.data()
      const memberName = data.fullName || `${data.firstName} ${data.lastName}`.trim()
      
      // Verifica se já tem o campo
      if (data.birthdayMonthDay) {
        console.log(`⏭️  ${memberName} - já tem birthdayMonthDay: ${data.birthdayMonthDay}`)
        skipped++
        continue
      }
      
      // Verifica se tem data de aniversário
      if (!data.birthDate) {
        console.log(`⚠️  ${memberName} - sem data de aniversário cadastrada`)
        skipped++
        continue
      }
      
      // Formata o campo
      const birthdayMonthDay = formatBirthdayMonthDay(data.birthDate)
      
      if (!birthdayMonthDay) {
        console.log(`❌ ${memberName} - erro ao formatar data: ${data.birthDate}`)
        errors++
        continue
      }
      
      // Adiciona ao batch
      batch.update(doc.ref, { birthdayMonthDay })
      batchCount++
      updated++
      
      console.log(`✅ ${memberName} - birthdayMonthDay: ${birthdayMonthDay}`)
      
      // Commit batch a cada 500 operações
      if (batchCount >= 500) {
        await batch.commit()
        console.log(`\n💾 Batch de ${batchCount} operações commitado\n`)
        batchCount = 0
      }
    }
    
    // Commit batch final
    if (batchCount > 0) {
      await batch.commit()
      console.log(`\n💾 Batch final de ${batchCount} operações commitado\n`)
    }
    
    console.log('\n' + '='.repeat(50))
    console.log('✅ ATUALIZAÇÃO CONCLUÍDA!')
    console.log('='.repeat(50))
    console.log(`📊 Resumo:`)
    console.log(`   - Atualizados: ${updated}`)
    console.log(`   - Ignorados: ${skipped}`)
    console.log(`   - Erros: ${errors}`)
    console.log(`   - Total: ${snapshot.size}`)
    console.log('='.repeat(50) + '\n')
    
  } catch (error) {
    console.error('\n❌ Erro ao atualizar membros:', error)
    throw error
  }
}

// Executa o script
addBirthdayMonthDayField()
  .then(() => {
    console.log('✅ Script finalizado com sucesso!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Script finalizado com erro:', error)
    process.exit(1)
  })
