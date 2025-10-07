import React, { useMemo } from "react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"

const EvaluationChart = ({ chartTopico, levels }) => {
  const chartLevels = useMemo(() => (Array.isArray(levels) ? levels : []), [levels])
  const ticksMap = useMemo(() => (
    chartLevels.reduce((acc, level) => {
      const score = typeof level.score === "number" ? level.score : null
      if (score === null) return acc
      acc[score] = {
        label: level.label || level.name || String(level.id || score),
        tick: level.tick || level.shortLabel || level.label || String(level.id || score),
        score,
      }
      return acc
    }, {})
  ), [chartLevels])

  const levelsById = useMemo(() => (
    chartLevels.reduce((acc, level) => {
      const key = level.id || level.value
      if (!key) return acc
      acc[String(key)] = level
      return acc
    }, {})
  ), [chartLevels])

  const buildChartData = (topic) => {
    if (!topic || !Array.isArray(topic.history)) return []
    const sorted = [...topic.history].sort((a, b) => {
      if (!a?.evaluatedAt) return -1
      if (!b?.evaluatedAt) return 1
      return new Date(a.evaluatedAt) - new Date(b.evaluatedAt)
    })
    return sorted.map((entry) => {
      const score = typeof entry.levelScore === "number"
        ? entry.levelScore
        : (levelsById[String(entry.levelId)]?.score ?? null)
      const dateLabel = entry.evaluatedAt
        ? new Date(entry.evaluatedAt).toLocaleDateString("pt-BR")
        : "Sem data"
      return {
        date: dateLabel,
        score,
        label: entry.levelLabel || ticksMap[score]?.label || "",
      }
    })
  }

  const yTickFormatter = (value) => {
    const entry = ticksMap[value]
    return entry ? entry.tick : value
  }

  if (!chartTopico) {
    return <div className="text-muted">Selecione um tópico para visualizar o gráfico.</div>
  }

  return (
    <div>
      <h6 className="mb-3">{chartTopico.topicName || "Histórico"}</h6>
      {/* Mostrar detalhes da avaliação se existir */}
      {chartTopico.avaliacaoCompleta && (
        <div className="mb-4">
          <h6>Detalhes da Avaliação</h6>
          <div className="row mb-2">
            <div className="col-md-4">
              <strong>Data:</strong> {new Date(chartTopico.avaliacaoCompleta.data).toLocaleDateString('pt-BR')}
            </div>
            <div className="col-md-4">
              <strong>Instrutor:</strong> {chartTopico.avaliacaoCompleta.instrutor}
            </div>
            <div className="col-md-4">
              <strong>Status:</strong>{" "}
              <span className={`badge ${chartTopico.avaliacaoCompleta.status === 'aprovado' ? 'bg-success' : 'bg-warning'}`}>
                {chartTopico.avaliacaoCompleta.status === 'aprovado' ? 'Aprovado' : 'Reprovado'}
              </span>
            </div>
          </div>
          <div className="row mb-2">
            <div className="col-md-6">
              <strong>Nota:</strong> {chartTopico.avaliacaoCompleta.notaTotal}/{chartTopico.avaliacaoCompleta.notaMaxima}
            </div>
            <div className="col-md-6">
              <strong>Percentual:</strong> {Math.round((chartTopico.avaliacaoCompleta.notaTotal / chartTopico.avaliacaoCompleta.notaMaxima) * 100)}%
            </div>
          </div>
          {chartTopico.avaliacaoCompleta.observacoes && (
            <div className="row mb-2">
              <div className="col">
                <strong>Observações:</strong> {chartTopico.avaliacaoCompleta.observacoes}
              </div>
            </div>
          )}
          {chartTopico.avaliacaoCompleta.pontosFortes && chartTopico.avaliacaoCompleta.pontosFortes.length > 0 && (
            <div className="row mb-2">
              <div className="col">
                <strong>Pontos Fortes:</strong> {chartTopico.avaliacaoCompleta.pontosFortes.join(', ')}
              </div>
            </div>
          )}
          {chartTopico.avaliacaoCompleta.pontosMelhoria && chartTopico.avaliacaoCompleta.pontosMelhoria.length > 0 && (
            <div className="row mb-2">
              <div className="col">
                <strong>Pontos de Melhoria:</strong> {chartTopico.avaliacaoCompleta.pontosMelhoria.join(', ')}
              </div>
            </div>
          )}
          {chartTopico.avaliacaoCompleta.recomendacoes && (
            <div className="row mb-3">
              <div className="col">
                <strong>Recomendações:</strong> {chartTopico.avaliacaoCompleta.recomendacoes}
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ width: "100%", height: 360 }}>
        <ResponsiveContainer>
          <LineChart data={buildChartData(chartTopico)} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis
              domain={[0, 4]}
              ticks={[0, 1, 2, 3, 4]}
              tickFormatter={yTickFormatter}
            />
            <Tooltip formatter={(value) => {
              const entry = ticksMap[value]
              return [entry ? entry.label : value, "Nível"]
            }} />
            <Legend />
            <Line type="monotone" dataKey="score" name="Nível" dot />
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-2 text-muted small">
          Escala: 0 (Não Avaliado) · 1 (Iniciante) · 2 (Regular) · 3 (Bom) · 4 (Muito Bom)
        </div>
      </div>
    </div>
  )
}

export default EvaluationChart
