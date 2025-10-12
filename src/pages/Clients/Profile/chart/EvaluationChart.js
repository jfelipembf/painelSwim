import React from "react"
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

const EvaluationChart = ({ chartTopico }) => {
  // Mapa de badges e níveis numéricos (para gráfico)
  const avaliacaoMeta = {
    nao_avaliado: { text: "Não Avaliado", color: "secondary", level: 0, tick: "NA" },
    iniciante: { text: "Iniciante", color: "warning", level: 1, tick: "Ini" },
    regular: { text: "Regular", color: "info", level: 2, tick: "Reg" },
    bom: { text: "Bom", color: "primary", level: 3, tick: "Bom" },
    muito_bom: { text: "Muito Bom", color: "success", level: 4, tick: "MB" },
  }

  // Dados para o gráfico de um tópico
  const buildChartData = (topico) => {
    if (!topico) return []
    // Ordena o histórico por data antes de montar
    const hist = [...topico.historicoAvaliacoes].sort(
      (a, b) => new Date(a.data) - new Date(b.data)
    )
    return hist.map((h) => ({
      data: new Date(h.data).toLocaleDateString("pt-BR"),
      nivel: (avaliacaoMeta[h.avaliacao]?.level ?? 0),
      label: (avaliacaoMeta[h.avaliacao]?.text ?? "N/A"),
    }))
  }

  const yTickFormatter = (v) => {
    const entry = Object.values(avaliacaoMeta).find((m) => m.level === v)
    return entry ? entry.tick : v
  }

  if (!chartTopico) {
    return <div className="text-muted">Selecione um tópico para visualizar o gráfico.</div>
  }

  return (
    <div>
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
            <XAxis dataKey="data" />
            <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tickFormatter={yTickFormatter} />
            <Tooltip
              formatter={(value, name, props) => {
                if (name === "nivel") {
                  const entry = Object.values(avaliacaoMeta).find((m) => m.level === value)
                  return [entry ? entry.text : value, "Nível"]
                }
                return [value, name]
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="nivel" name="Nível" dot />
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
