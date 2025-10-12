import dotenv from "dotenv"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

// Carregar variáveis de ambiente
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const envPath = join(__dirname, "..", ".env.local")
const result = dotenv.config({ path: envPath })

if (result.error) {
  console.error("❌ Erro ao carregar .env.local:", result.error.message)
  process.exit(1)
}

// Importar firebaseAdmin após carregar env vars
const { firestoreAdmin } = await import("./firebaseAdmin.js")

console.log("🔄 Atualizando ocupação de todas as sessões...\n")

async function updateAllOccupancy() {
  try {
    // Buscar todas as turmas ativas
    const classesSnapshot = await firestoreAdmin
      .collection("adminClasses")
      .where("active", "==", true)
      .get()

    console.log(`📊 Total de turmas ativas: ${classesSnapshot.size}\n`)

    for (const classDoc of classesSnapshot.docs) {
      const classId = classDoc.id
      console.log(`\n📋 Processando turma: ${classId}`)

      // Buscar matrículas ativas da turma
      const enrollmentsSnapshot = await firestoreAdmin
        .collection("classEnrollments")
        .where("idConfiguration", "==", classId)
        .where("active", "==", true)
        .where("removed", "==", false)
        .get()

      const activeCount = enrollmentsSnapshot.size
      console.log(`   ✅ ${activeCount} alunos matriculados`)

      // Buscar todas as sessões da turma
      const sessionsSnapshot = await firestoreAdmin
        .collection("classSessions")
        .where("idConfiguration", "==", classId)
        .get()

      console.log(`   📅 ${sessionsSnapshot.size} sessões encontradas`)

      if (sessionsSnapshot.empty) {
        console.log(`   ⚠️  Nenhuma sessão encontrada`)
        continue
      }

      // Atualizar ocupação de cada sessão
      const batch = firestoreAdmin.batch()
      let updated = 0

      sessionsSnapshot.forEach(sessionDoc => {
        batch.update(sessionDoc.ref, {
          ocupation: activeCount,
          updatedAt: new Date()
        })
        updated++
      })

      if (updated > 0) {
        await batch.commit()
        console.log(`   ✅ ${updated} sessões atualizadas com ocupação: ${activeCount}`)
      }
    }

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    console.log("\n🎉 Atualização concluída!")
    console.log("\n📍 Agora:")
    console.log("   1. Todas as sessões têm a ocupação atualizada")
    console.log("   2. A grade de horários mostra os números corretos")
    console.log("   3. Recarregue a página para ver as mudanças")
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

  } catch (error) {
    console.error("❌ Erro ao atualizar ocupação:", error.message)
    console.error(error)
  }
}

// Executar atualização
updateAllOccupancy()
  .then(() => {
    process.exit(0)
  })
  .catch(error => {
    console.error("❌ Erro:", error)
    process.exit(1)
  })
