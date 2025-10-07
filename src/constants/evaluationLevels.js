export const DEFAULT_EVALUATION_LEVELS = [
  { id: "level-na", value: "level-na", label: "Não avaliado", score: 0 },
  { id: "level-1", value: "level-1", label: "Iniciante", score: 1 },
  { id: "level-2", value: "level-2", label: "Regular", score: 2 },
  { id: "level-3", value: "level-3", label: "Bom", score: 3 },
  { id: "level-4", value: "level-4", label: "Muito bom", score: 4 },
]

export const buildEvaluationLevelsMap = (levels = DEFAULT_EVALUATION_LEVELS) => (
  Array.isArray(levels)
    ? levels.reduce((acc, level) => {
      const key = String(level?.value ?? level?.id ?? "")
      if (!key) return acc
      acc[key] = {
        id: level.id ?? level.value ?? key,
        label: level.label ?? level.name ?? "",
        score: typeof level.score === "number" ? level.score : null,
      }
      return acc
    }, {})
    : {}
)

export default DEFAULT_EVALUATION_LEVELS
