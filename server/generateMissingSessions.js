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

console.log("🔄 Gerando sessões faltantes para turmas existentes...\n")

async function generateMissingSessions() {
  try {
    // Buscar todas as turmas
    const classesSnapshot = await firestoreAdmin
      .collection("adminClasses")
      .where("active", "==", true)
      .get()

    if (classesSnapshot.empty) {
      console.log("⚠️  Nenhuma turma ativa encontrada\n")
      return
    }

    console.log(`📊 Total de turmas ativas: ${classesSnapshot.size}\n`)

    for (const classDoc of classesSnapshot.docs) {
      const classData = classDoc.data()
      const classId = classDoc.id

      console.log(`\n📋 Turma: ${classId}`)
      console.log(`   Dia: ${classData.weekday}`)
      console.log(`   Horário: ${classData.startTime} - ${classData.endTime}`)

      // Verificar se já existem sessões para esta turma
      const sessionsSnapshot = await firestoreAdmin
        .collection("classSessions")
        .where("idConfiguration", "==", classId)
        .get()

      if (!sessionsSnapshot.empty) {
        console.log(`   ✅ Já possui ${sessionsSnapshot.size} sessões`)
        continue
      }

      console.log(`   🔄 Gerando sessões para os próximos 2 meses...`)

      // Gerar sessões para 2 meses a partir de hoje
      const today = new Date()
      const twoMonthsLater = new Date(today)
      twoMonthsLater.setMonth(twoMonthsLater.getMonth() + 2)
      
      const weekday = classData.weekday

      let currentDate = new Date(today)

      // Avançar até o primeiro dia da semana correto
      while (currentDate.getDay() !== weekday) {
        currentDate.setDate(currentDate.getDate() + 1)
      }

      let sessionsCreated = 0
      const batch = firestoreAdmin.batch()

      // Gerar sessões semanais (aproximadamente 8-9 para 2 meses)
      while (currentDate <= twoMonthsLater) {
        const sessionDate = currentDate.toISOString().split('T')[0]

        const sessionData = {
          idConfiguration: classId,
          idActivity: classData.idService,
          idArea: classData.idArea,
          idInstructor: classData.idInstructor,
          activityDate: sessionDate,
          startTime: classData.startTime,
          endTime: classData.endTime,
          capacity: classData.maxCapacity || 10,
          ocupation: 0,
          status: 1, // AVAILABLE
          allowChoosingSpot: false,
          confirmed: false,
          cancelled: false,
          cancelReason: "",
          notes: "",
          active: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }

        const sessionRef = firestoreAdmin.collection("classSessions").doc()
        batch.set(sessionRef, sessionData)
        sessionsCreated++

        // Avançar 7 dias (próxima semana)
        currentDate.setDate(currentDate.getDate() + 7)
      }

      if (sessionsCreated > 0) {
        await batch.commit()
        console.log(`   ✅ ${sessionsCreated} sessões criadas`)
      }
    }

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    console.log("\n🎉 Geração de sessões concluída!")
    console.log("\n📍 Agora:")
    console.log("   1. As turmas têm sessões geradas automaticamente")
    console.log("   2. A ocupação será atualizada quando alunos forem matriculados")
    console.log("   3. As sessões aparecem na grade de horários")
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

  } catch (error) {
    console.error("❌ Erro ao gerar sessões:", error.message)
    console.error(error)
  }
}

// Executar geração
generateMissingSessions()
  .then(() => {
    process.exit(0)
  })
  .catch(error => {
    console.error("❌ Erro:", error)
    process.exit(1)
  })
