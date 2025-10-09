const buildObjectiveTopicLines = (objective) => {
  const topics = Array.isArray(objective?.topics) ? objective.topics : []
  if (!topics.length) {
    return [{ name: "Sem tópicos avaliados", resultLabel: "", icon: "⚠️" }]
  }

  return topics.map((topic) => {
    const topicName = topic?.name || "Tópico"
    const resultLabel = topic?.result?.label || topic?.resultLabel || "Não avaliado"
    const icon = resultLabel && resultLabel !== "Não avaliado" ? "✅" : "⚪️"
    return {
      name: topicName,
      resultLabel,
      icon,
    }
  })
}

export const buildEvaluationWhatsAppMessageStructure = ({
  studentName,
  className,
  evaluatedAt,
  objectives = [],
}) => {
  const safeName = studentName || "Aluno"
  const formattedDate = evaluatedAt
    ? new Date(evaluatedAt).toLocaleDateString("pt-BR")
    : new Date().toLocaleDateString("pt-BR")

  const objectiveSections = objectives
    .filter(Boolean)
    .map((objective, objectiveIndex) => ({
      index: objectiveIndex + 1,
      title: objective?.name || "Objetivo",
      topics: buildObjectiveTopicLines(objective).map((topic, topicIndex) => ({
        ...topic,
        index: topicIndex + 1,
      })),
    }))

  return {
    header: "🌊 *Painel Swim | A2 Aquática*",
    greeting: `Olá ${safeName}!`,
    summary: [
      `🗓️ *Data*: ${formattedDate}`,
      className ? `🏊‍♀️ *Turma*: ${className}` : null,
    ].filter(Boolean),
    body: objectiveSections,
    footer: [
      "📌 Continue se dedicando!",
      "Estamos à disposição para tirar dúvidas.",
    ],
  }
}

export const buildEvaluationWhatsAppMessage = (payload) => {
  const structure = buildEvaluationWhatsAppMessageStructure(payload)

  const bodyBlocks = structure.body.length
    ? structure.body
        .map((section) => {
          const headerLine = `🎯 *${section.index}. ${section.title}*`
          const topicLines = section.topics
            .map((topic) => {
              const label = topic.resultLabel ? `: *${topic.resultLabel}*` : ""
              return `${topic.icon} ${section.index}.${topic.index} ${topic.name}${label}`
            })
            .join("\n")
          return `${headerLine}\n${topicLines}`
        })
        .join("\n\n")
    : "Sem detalhes de objetivos nesta avaliação."

  const template = [
    structure.header,
    structure.greeting,
    ...structure.summary,
    bodyBlocks,
    ...structure.footer,
  ].filter(Boolean)

  return template.join("\n\n")
}
