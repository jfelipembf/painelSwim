const DAILY_RECEPTION_TASK_DEFAULT_POINTS = {
  reward: 10,
  penalty: -5,
}

const DAILY_RECEPTION_TASK_TIMEZONE = "America/Sao_Paulo"

const DAILY_RECEPTION_TASK_TEMPLATES = [
  {
    slug: "abrir-caixa",
    title: "Abrir caixa",
    order: 1,
  },
  {
    slug: "responder-whatsapp",
    title: "Responder WhatsApp",
    order: 2,
  },
  {
    slug: "mensagens-aniversariantes",
    title: "Mensagens para aniversariantes do dia",
    order: 3,
  },
  {
    slug: "mensagens-experimentais",
    title: "Mensagens para experimentais (confirmando)",
    order: 4,
  },
  {
    slug: "verificar-instagram-mensagens",
    title: "Verificar mensagens no Instagram",
    order: 5,
  },
  {
    slug: "storie-1-instagram",
    title: "Storie 1 no Instagram (marcar alunos)",
    order: 6,
  },
  {
    slug: "verificar-agendamentos-nao-compareceu",
    title: "Verificar agendamento do dia anterior que não compareceu",
    order: 7,
  },
  {
    slug: "storie-2-instagram",
    title: "Storie 2 no Instagram (marcar alunos)",
    order: 8,
  },
  {
    slug: "captacao-ativa-clientes",
    title: "Captação ativa de clientes (10 novos clientes)",
    order: 9,
  },
  {
    slug: "controle-presenca",
    title: "Controle de presença",
    order: 10,
  },
  {
    slug: "stories-3-4-instagram",
    title: "Stories 3 e 4 no Instagram (marcar alunos)",
    order: 11,
  },
  {
    slug: "mensagens-experimental-dia-seguinte",
    title: "Enviar mensagem para alunos do experimental do dia seguinte",
    order: 12,
  },
  {
    slug: "enviar-relatorio-diario",
    title: "Enviar relatório diário",
    order: 13,
  },
  {
    slug: "fez-venda-checklist",
    title: "Fez venda? Conferir contratos e documentos",
    order: 14,
    notes:
      "Preencher corretamente os contratos, guardar em local adequado, assinar o voucher e reforçar informações com caneta.",
  },
  {
    slug: "fechar-caixa",
    title: "Fechar o caixa",
    order: 15,
  },
]

const toTimezoneDate = (date = new Date(), timezone = DAILY_RECEPTION_TASK_TIMEZONE) => {
  const base = date instanceof Date ? date : new Date(date)
  const localized = new Date(base.toLocaleString("en-US", { timeZone: timezone }))
  return localized
}

const formatReceptionTaskDateKey = (date, timezone = DAILY_RECEPTION_TASK_TIMEZONE) => {
  const zoned = toTimezoneDate(date, timezone)
  const year = zoned.getFullYear()
  const month = String(zoned.getMonth() + 1).padStart(2, "0")
  const day = String(zoned.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

const startOfDay = (date, timezone = DAILY_RECEPTION_TASK_TIMEZONE) => {
  const zoned = toTimezoneDate(date, timezone)
  zoned.setHours(0, 0, 0, 0)
  return zoned
}

const endOfDay = (date, timezone = DAILY_RECEPTION_TASK_TIMEZONE) => {
  const zoned = toTimezoneDate(date, timezone)
  zoned.setHours(23, 59, 59, 999)
  return zoned
}

const resolveStaffName = (staff = {}) => {
  const firstName = staff.firstName || staff.nome || ""
  const lastName = staff.lastName || staff.sobrenome || ""
  const fallback = staff.fullName || staff.name || "Recepção"
  const fullName = [firstName, lastName].filter(Boolean).join(" ")
  return fullName || fallback
}

const resolveResponsibleId = (staff = {}) =>
  staff.id || staff.uid || staff.authUid || staff.responsibleId || null

const buildReceptionTaskPayload = ({ template, staff, baseDate = new Date(), timezone = DAILY_RECEPTION_TASK_TIMEZONE }) => {
  if (!template) throw new Error("Template da tarefa não informado.")
  if (!staff) throw new Error("Colaborador responsável não informado.")

  const responsibleId = resolveResponsibleId(staff)
  const responsibleName = resolveStaffName(staff)
  const responsibleAvatar = staff.photoUrl || staff.avatarUrl || ""
  const academyId = staff.academyId || template.academyId || null

  const startDate = startOfDay(baseDate, timezone)
  const dueDate = endOfDay(baseDate, timezone)

  const reward = typeof template.pointsReward === "number"
    ? template.pointsReward
    : DAILY_RECEPTION_TASK_DEFAULT_POINTS.reward

  const penalty = typeof template.pointsPenalty === "number"
    ? template.pointsPenalty
    : DAILY_RECEPTION_TASK_DEFAULT_POINTS.penalty

  const dateKey = formatReceptionTaskDateKey(baseDate, timezone)
  const responsibleKey = responsibleId || "na"
  const dailyKey = `${template.slug}-${responsibleKey}-${dateKey}`

  return {
    title: template.title,
    notes: template.notes || "",
    status: "open",
    priority: template.priority || "medium",
    startDate,
    dueDate,
    academyId,
    responsibleId,
    responsibleName,
    responsibleAvatar,
    assignedUserIds: responsibleId ? [responsibleId] : [],
    assignedUsers: responsibleId ? [{ id: responsibleId, name: responsibleName, avatar: responsibleAvatar }] : [],
    pointsReward: reward,
    pointsPenalty: penalty,
    rewardApplied: false,
    penaltyApplied: false,
    dailyKey,
    taskTemplateSlug: template.slug,
    category: template.category || "daily_reception",
    order: typeof template.order === "number" ? template.order : 0,
    tags: Array.isArray(template.tags) ? template.tags : ["recepcionista", "diaria"],
    autoGenerated: true,
  }
}

const buildReceptionTasksForStaff = ({ staff, baseDate = new Date(), timezone = DAILY_RECEPTION_TASK_TIMEZONE }) => {
  if (!staff) return []
  return DAILY_RECEPTION_TASK_TEMPLATES.map((template, index) =>
    buildReceptionTaskPayload({
      template: { ...template, order: template.order ?? index + 1 },
      staff,
      baseDate,
      timezone,
    })
  )
}

module.exports = {
  DAILY_RECEPTION_TASK_TEMPLATES,
  DAILY_RECEPTION_TASK_DEFAULT_POINTS,
  DAILY_RECEPTION_TASK_TIMEZONE,
  buildReceptionTaskPayload,
  buildReceptionTasksForStaff,
  formatReceptionTaskDateKey,
}
