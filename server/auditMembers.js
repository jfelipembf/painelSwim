/**
 * AUDIT MEMBERS - Script de inventário e validação da coleção `members`
 *
 * O que ele analisa:
 *  - Campos obrigatórios ausentes ou inválidos (phone, email, birthDate, createdAt, etc.)
 *  - Distribuição de status e membershipStatus
 *  - Duplicidades por e-mail ou telefone
 *  - Relacionamentos quebrados em coleções dependentes:
 *      * classEnrollments (idMember inexistente)
 *      * classEvaluations (idMember inexistente)
 *      * leads (memberId inexistente)
 *
 * Como executar:
 *  1. Garanta que o arquivo `functions/serviceAccountKey.json` contenha uma chave válida de serviço.
 *  2. Rode: `node server/auditMembers.js`
 *  3. Analise a saída para identificar problemas e iniciar os ajustes/correções.
 *
 * Atenção:
 *  - O script lê TODA a coleção e coleções relacionadas. Em bases muito grandes (>50k docs),
 *    considere adaptar para paginação ou filtros (ver TODO ao final).
 */

const admin = require("firebase-admin")
const moment = require("moment")

const serviceAccount = require("../functions/serviceAccountKey.json")

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  })
}

const db = admin.firestore()

const VALID_MEMBER_STATUS = new Set(["active", "inactive", "blocked", "canceled"])
const VALID_MEMBERSHIP_STATUS = new Set([
  "active",
  "canceled",
  "suspended",
  "frozen",
  "pending",
  "",
  null,
])

const formatPercent = (value, total) => {
  if (!total) return "0%"
  return `${((value / total) * 100).toFixed(1)}%`
}

const isTimestamp = value => Boolean(value && typeof value.toDate === "function")

const normalizeEmail = email => (email || "").trim().toLowerCase()
const normalizePhone = phone => (phone || "").toString().replace(/\D/g, "")

const ensureDate = value => {
  if (!value) return null
  if (isTimestamp(value)) return value.toDate()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const divider = label => {
  const line = "=".repeat(80)
  console.log(`\n${line}\n${label}\n${line}\n`)
}

const auditMembers = async () => {
  divider("1) Auditando `members`")
  const snapshot = await db.collection("members").get()

  if (snapshot.empty) {
    console.log("Nenhum documento encontrado em `members`.")
    return {
      memberIds: new Set(),
    }
  }

  console.log(`Total de membros: ${snapshot.size}`)

  const statusCounts = {}
  const membershipStatusCounts = {}
  const missingFields = {
    email: [],
    phone: [],
    createdAt: [],
    updatedAt: [],
    birthDate: [],
    birthdayMonthDay: [],
    membershipStatus: [],
    blockedReason: [],
  }
  const invalidValues = {
    status: [],
    membershipStatus: [],
    birthDate: [],
  }
  const emailIndex = new Map()
  const phoneIndex = new Map()
  const memberIds = new Set()

  snapshot.forEach(doc => {
    const data = doc.data()
    const id = doc.id
    memberIds.add(id)

    // Status
    const status = (data.status || "").toString().trim()
    statusCounts[status] = (statusCounts[status] || 0) + 1
    if (!VALID_MEMBER_STATUS.has(status)) {
      invalidValues.status.push({ id, status })
    }

    // Membership status
    const membershipStatus = (data.membershipStatus || "").toString().trim()
    membershipStatusCounts[membershipStatus] =
      (membershipStatusCounts[membershipStatus] || 0) + 1
    if (!VALID_MEMBERSHIP_STATUS.has(membershipStatus)) {
      invalidValues.membershipStatus.push({ id, membershipStatus })
    }
    if (!membershipStatus) {
      missingFields.membershipStatus.push(id)
    }

    // Email
    const emailKey = normalizeEmail(data.email)
    if (!emailKey) {
      missingFields.email.push(id)
    } else if (emailIndex.has(emailKey)) {
      emailIndex.get(emailKey).ids.push(id)
    } else {
      emailIndex.set(emailKey, { value: data.email, ids: [id] })
    }

    // Telefone
    const phoneKey = normalizePhone(data.phone)
    if (!phoneKey) {
      missingFields.phone.push(id)
    } else if (phoneIndex.has(phoneKey)) {
      phoneIndex.get(phoneKey).ids.push(id)
    } else {
      phoneIndex.set(phoneKey, { value: data.phone, ids: [id] })
    }

    // Datas de auditoria
    if (!isTimestamp(data.createdAt)) {
      missingFields.createdAt.push(id)
    }
    if (!isTimestamp(data.updatedAt)) {
      missingFields.updatedAt.push(id)
    }

    // BirthDate / birthdayMonthDay
    if (!data.birthDate) {
      missingFields.birthDate.push(id)
    } else {
      const birthDate = ensureDate(data.birthDate)
      if (!birthDate) {
        invalidValues.birthDate.push({ id, birthDate: data.birthDate })
      }
      if (!data.birthdayMonthDay) {
        missingFields.birthdayMonthDay.push(id)
      }
    }

    if (data.accessBlocked && !data.blockedReason) {
      missingFields.blockedReason.push(id)
    }
  })

  console.log("Distribuição de `status`:")
  Object.entries(statusCounts)
    .sort(([, a], [, b]) => b - a)
    .forEach(([status, count]) => {
      console.log(`  - ${status || "(vazio)"}: ${count} (${formatPercent(count, snapshot.size)})`)
    })

  console.log("\nDistribuição de `membershipStatus`:")
  Object.entries(membershipStatusCounts)
    .sort(([, a], [, b]) => b - a)
    .forEach(([key, count]) => {
      console.log(`  - ${key || "(vazio)"}: ${count} (${formatPercent(count, snapshot.size)})`)
    })

  const dedupe = map =>
    [...map.values()].filter(entry => entry.ids.length > 1).map(entry => ({
      value: entry.value,
      ids: entry.ids,
    }))

  const duplicateEmails = dedupe(emailIndex)
  const duplicatePhones = dedupe(phoneIndex)

  const report = {
    totalMembers: snapshot.size,
    missingFields,
    invalidValues,
    duplicateEmails,
    duplicatePhones,
    memberIds,
  }

  const summarize = (label, list, limit = 10) => {
    if (!list.length) return
    console.log(`\n${label}: ${list.length}`)
    list.slice(0, limit).forEach(item => {
      if (typeof item === "string") {
        console.log(`  - ${item}`)
      } else {
        console.log(`  - ${JSON.stringify(item)}`)
      }
    })
    if (list.length > limit) {
      console.log(`  ... (${list.length - limit} adicionais)`)
    }
  }

  summarize("Membros sem e-mail", missingFields.email)
  summarize("Membros sem telefone", missingFields.phone)
  summarize("Membros sem birthDate", missingFields.birthDate)
  summarize("Membros com birthDate inválido", invalidValues.birthDate)
  summarize("Membros sem createdAt", missingFields.createdAt)
  summarize("Membros sem updatedAt", missingFields.updatedAt)
  summarize("Membros sem birthdayMonthDay", missingFields.birthdayMonthDay)
  summarize("Membros com status inválido", invalidValues.status)
  summarize("Membros com membershipStatus inválido", invalidValues.membershipStatus)
  summarize("Duplicidades por e-mail", duplicateEmails)
  summarize("Duplicidades por telefone", duplicatePhones)

  return report
}

const auditClassEnrollments = async memberIds => {
  divider("2) Auditando `classEnrollments`")
  const snapshot = await db.collection("classEnrollments").get()

  if (snapshot.empty) {
    console.log("Nenhuma matrícula encontrada.")
    return
  }

  const orphanEnrollments = []
  const enrollmentsMissingIds = []
  const missingEnrollmentDate = []

  snapshot.forEach(doc => {
    const data = doc.data()
    const hasAnyId = data.idMember || data.idProspect || data.idEmployee
    if (!hasAnyId) {
      enrollmentsMissingIds.push(doc.id)
    }

    if (data.idMember && !memberIds.has(data.idMember)) {
      orphanEnrollments.push({
        enrollmentId: doc.id,
        idMember: data.idMember,
        idConfiguration: data.idConfiguration || null,
      })
    }

    if (!data.enrollmentDate) {
      missingEnrollmentDate.push(doc.id)
    }
  })

  console.log(`Total de matrículas: ${snapshot.size}`)
  if (!orphanEnrollments.length && !enrollmentsMissingIds.length && !missingEnrollmentDate.length) {
    console.log("Nenhum problema encontrado em classEnrollments.")
    return
  }

  if (orphanEnrollments.length) {
    console.log(`\nMatrículas com idMember órfão: ${orphanEnrollments.length}`)
    orphanEnrollments.slice(0, 10).forEach(item => console.log(`  - ${JSON.stringify(item)}`))
    if (orphanEnrollments.length > 10) {
      console.log(`  ... (${orphanEnrollments.length - 10} adicionais)`)
    }
  }

  if (enrollmentsMissingIds.length) {
    console.log(`\nMatrículas sem idMember/idProspect/idEmployee: ${enrollmentsMissingIds.length}`)
    enrollmentsMissingIds.slice(0, 10).forEach(id => console.log(`  - ${id}`))
    if (enrollmentsMissingIds.length > 10) {
      console.log(`  ... (${enrollmentsMissingIds.length - 10} adicionais)`)
    }
  }

  if (missingEnrollmentDate.length) {
    console.log(`\nMatrículas sem enrollmentDate: ${missingEnrollmentDate.length}`)
    missingEnrollmentDate.slice(0, 10).forEach(id => console.log(`  - ${id}`))
    if (missingEnrollmentDate.length > 10) {
      console.log(`  ... (${missingEnrollmentDate.length - 10} adicionais)`)
    }
  }
}

const auditClassEvaluations = async memberIds => {
  divider("3) Auditando `classEvaluations`")
  const snapshot = await db.collection("classEvaluations").get()

  if (snapshot.empty) {
    console.log("Nenhuma avaliação encontrada.")
    return
  }

  const orphanEvaluations = []
  const missingLastEvaluationDate = []

  snapshot.forEach(doc => {
    const data = doc.data()
    if (data.idMember && !memberIds.has(data.idMember)) {
      orphanEvaluations.push({
        evaluationId: doc.id,
        idMember: data.idMember,
        idConfiguration: data.idConfiguration || null,
      })
    }
    if (!data.idMember) {
      orphanEvaluations.push({
        evaluationId: doc.id,
        idMember: null,
        issue: "idMember vazio",
      })
    }
    if (!data.lastEvaluationDate) {
      missingLastEvaluationDate.push(doc.id)
    }
  })

  console.log(`Total de avaliações: ${snapshot.size}`)
  if (!orphanEvaluations.length && !missingLastEvaluationDate.length) {
    console.log("Nenhum problema encontrado em classEvaluations.")
    return
  }

  if (orphanEvaluations.length) {
    console.log(`\nAvaliações com idMember órfão ou ausente: ${orphanEvaluations.length}`)
    orphanEvaluations.slice(0, 10).forEach(item => console.log(`  - ${JSON.stringify(item)}`))
    if (orphanEvaluations.length > 10) {
      console.log(`  ... (${orphanEvaluations.length - 10} adicionais)`)
    }
  }

  if (missingLastEvaluationDate.length) {
    console.log(`\nAvaliações sem lastEvaluationDate: ${missingLastEvaluationDate.length}`)
    missingLastEvaluationDate.slice(0, 10).forEach(id => console.log(`  - ${id}`))
    if (missingLastEvaluationDate.length > 10) {
      console.log(`  ... (${missingLastEvaluationDate.length - 10} adicionais)`)
    }
  }
}

const auditLeads = async memberIds => {
  divider("4) Auditando `leads` vinculados a membros")
  const snapshot = await db.collection("leads").get()

  if (snapshot.empty) {
    console.log("Nenhum lead encontrado.")
    return
  }

  const leadsWithMember = []
  const unknownMembers = []

  snapshot.forEach(doc => {
    const data = doc.data()
    if (data.memberId) {
      leadsWithMember.push(doc.id)
      if (!memberIds.has(data.memberId)) {
        unknownMembers.push({
          leadId: doc.id,
          memberId: data.memberId,
        })
      }
    }
  })

  console.log(`Total de leads: ${snapshot.size}`)
  console.log(`Leads vinculados a membros: ${leadsWithMember.length}`)

  if (!unknownMembers.length) {
    console.log("Nenhum lead referenciando membro inexistente.")
    return
  }

  console.log(`\nLeads com memberId inexistente: ${unknownMembers.length}`)
  unknownMembers.slice(0, 10).forEach(item => console.log(`  - ${JSON.stringify(item)}`))
  if (unknownMembers.length > 10) {
    console.log(`  ... (${unknownMembers.length - 10} adicionais)`)
  }
}

const run = async () => {
  console.time("auditMembers")
  try {
    const membersReport = await auditMembers()
    await auditClassEnrollments(membersReport.memberIds)
    await auditClassEvaluations(membersReport.memberIds)
    await auditLeads(membersReport.memberIds)

    divider("Resumo Final")
    console.log(
      JSON.stringify(
        {
          generatedAt: moment().toISOString(),
          totalMembers: membersReport.totalMembers,
          missingFields: membersReport.missingFields,
          invalidValues: membersReport.invalidValues,
          duplicateEmails: membersReport.duplicateEmails,
          duplicatePhones: membersReport.duplicatePhones,
        },
        null,
        2
      )
    )

    console.log("\n✅ Auditoria concluída.")
  } catch (error) {
    console.error("\n❌ Erro durante a auditoria:", error)
    process.exitCode = 1
  } finally {
    console.timeEnd("auditMembers")
    process.exit()
  }
}

run()

/**
 * TODOs e extensões possíveis:
 *  - Paginar coleções grandes (usar startAfter + limit) para bases muito volumosas.
 *  - Adicionar verificação de `campaignQueue`, `contracts`, `classSessions` ou outros módulos.
 *  - Exportar resultados em CSV/JSON separado para facilitar análise fora do terminal.
 *  - Automatizar alertas (ex: enviar para Slack) quando números ultrapassarem limites aceitáveis.
 */

