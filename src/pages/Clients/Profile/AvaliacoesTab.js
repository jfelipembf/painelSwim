// src/pages/Clients/Profile/AvaliacoesTab.js
import React, { useMemo, useState, useEffect } from "react"
import {
  CardTitle,
  Button,
  Badge,
  Row,
  Col,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap"
  import EvaluationChart from "./chart/EvaluationChart"

const WINDOW_SIZE = 3

const AvaliacoesTab = ({ clienteId }) => {
  const [expandedAtividades, setExpandedAtividades] = useState({})
  const [startIndex, setStartIndex] = useState(0)
  const [chartOpen, setChartOpen] = useState(false)
  const [chartTopico, setChartTopico] = useState(null)

  // Dados mockados seguindo estrutura hierárquica
  const mockAvaliacoes = {
    atividades: [
      {
        id: 1,
        nome: "Natação Adulto",
        objetivos: [
          {
            id: 1,
            nome: "Adaptação à Água",
            topicos: [
              {
                id: 1,
                nome: "Entrada na piscina",
                historicoAvaliacoes: [
                  { data: "2024-01-15", avaliacao: "iniciante" },
                  { data: "2024-04-15", avaliacao: "regular" },
                  { data: "2024-07-15", avaliacao: "bom" },
                  { data: "2024-10-15", avaliacao: "muito_bom" },
                ],
              },
              {
                id: 2,
                nome: "Flutuação básica",
                historicoAvaliacoes: [
                  { data: "2024-01-15", avaliacao: "nao_avaliado" },
                  { data: "2024-04-15", avaliacao: "iniciante" },
                  { data: "2024-07-15", avaliacao: "regular" },
                  { data: "2024-10-15", avaliacao: "bom" },
                ],
              },
            ],
          },
          {
            id: 2,
            nome: "Respiração",
            topicos: [
              {
                id: 3,
                nome: "Respiração bilateral",
                historicoAvaliacoes: [
                  { data: "2024-01-15", avaliacao: "iniciante" },
                  { data: "2024-04-15", avaliacao: "bom" },
                  { data: "2024-07-15", avaliacao: "muito_bom" },
                  { data: "2024-10-15", avaliacao: "muito_bom" },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 2,
        nome: "Hidroginástica",
        objetivos: [
          {
            id: 3,
            nome: "Coordenação Motora",
            topicos: [
              {
                id: 4,
                nome: "Movimentos sincronizados",
                historicoAvaliacoes: [
                  { data: "2024-02-01", avaliacao: "regular" },
                  { data: "2024-05-01", avaliacao: "bom" },
                  { data: "2024-08-01", avaliacao: "muito_bom" },
                  { data: "2024-11-01", avaliacao: "muito_bom" },
                ],
              },
            ],
          },
        ],
      },
    ],
  }

  const getAvaliacaoBadge = (avaliacao) => {
    const avaliacaoMeta = {
      nao_avaliado: { text: "Não Avaliado", color: "secondary", level: 0, tick: "NA" },
      iniciante: { text: "Iniciante", color: "warning", level: 1, tick: "Ini" },
      regular: { text: "Regular", color: "info", level: 2, tick: "Reg" },
      bom: { text: "Bom", color: "primary", level: 3, tick: "Bom" },
      muito_bom: { text: "Muito Bom", color: "success", level: 4, tick: "MB" },
    }
    return avaliacaoMeta[avaliacao] || { text: "N/A", color: "secondary", level: 0, tick: "NA" }
  }

  // Coletar todas as datas únicas de avaliação (ordenadas cronologicamente)
  const todasDatas = useMemo(() => {
    const datasSet = new Set()
    mockAvaliacoes.atividades.forEach((atividade) => {
      atividade.objetivos.forEach((objetivo) => {
        objetivo.topicos.forEach((topico) => {
          topico.historicoAvaliacoes.forEach((av) => datasSet.add(av.data))
        })
      })
    })
    return Array.from(datasSet).sort((a, b) => new Date(a) - new Date(b))
  }, [mockAvaliacoes.atividades])

  // Começa mostrando as 3 mais recentes
  useEffect(() => {
    const initial = Math.max(0, todasDatas.length - WINDOW_SIZE)
    setStartIndex(initial)
  }, [todasDatas.length])

  const endIndex = Math.min(startIndex + WINDOW_SIZE, todasDatas.length)
  const visibleDates = todasDatas.slice(startIndex, endIndex)

  const canPrev = startIndex > 0
  const canNext = endIndex < todasDatas.length

  const prevDates = () => setStartIndex((s) => Math.max(0, s - 1))
  const nextDates = () => setStartIndex((s) => Math.min(todasDatas.length - WINDOW_SIZE, s + 1))

  const formatarData = (dataString) => {
    const data = new Date(dataString)
    return {
      dia: data.getDate().toString().padStart(2, "0"),
      mes: data.toLocaleDateString("pt-BR", { month: "short" }),
      ano: data.getFullYear(),
    }
  }

  const toggleAtividade = (atividadeId) => {
    setExpandedAtividades((prev) => ({ ...prev, [atividadeId]: !prev[atividadeId] }))
  }

  const openChart = (topico) => {
    setChartTopico(topico)
    setChartOpen(true)
  }
  const closeChart = () => setChartOpen(false)

  return (
    <>
      <div className="bg-transparent border-0">
        <div className="p-0">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <CardTitle tag="h5" className="mb-0">
              Avaliações do Cliente #{clienteId}
            </CardTitle>
            <div className="d-flex align-items-center gap-2">
              {/* Navegação das datas (mostra só 3 por vez) */}
              <Button color="light" size="sm" onClick={prevDates} disabled={!canPrev} title="Datas anteriores">
                <i className="mdi mdi-chevron-left" />
              </Button>
              <span className="text-muted small">
                {visibleDates.length} / {todasDatas.length} datas •{" "}
                {visibleDates.length > 0
                  ? `${new Date(visibleDates[0]).toLocaleDateString("pt-BR")} — ${new Date(
                      visibleDates[visibleDates.length - 1]
                    ).toLocaleDateString("pt-BR")}`
                  : "—"}
              </span>
              <Button color="light" size="sm" onClick={nextDates} disabled={!canNext} title="Datas seguintes">
                <i className="mdi mdi-chevron-right" />
              </Button>

            </div>
          </div>

          <div className="table-responsive">
            <Table bordered hover responsive className="mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: "280px" }}>Atividade / Objetivo / Tópico</th>
                  {visibleDates.map((data) => {
                    const df = formatarData(data)
                    return (
                      <th key={data} className="text-center" style={{ width: "120px", minWidth: "110px" }}>
                        <div className="d-flex flex-column align-items-center">
                          <div className="fw-semibold">
                            {df.dia}/{df.mes}
                          </div>
                          <small className="text-muted">{df.ano}</small>
                        </div>
                      </th>
                    )
                  })}
                  <th style={{ width: "80px" }} className="text-center">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody>
                {mockAvaliacoes.atividades.map((atividade) => (
                  <React.Fragment key={atividade.id}>
                    {/* Linha da Atividade */}
                    <tr className="table-primary">
                      <td colSpan={visibleDates.length + 2} className="p-3">
                        <div className="d-flex align-items-center">
                          <Button
                            color="link"
                            size="sm"
                            className="p-0 me-2"
                            onClick={() => toggleAtividade(atividade.id)}
                            title={expandedAtividades[atividade.id] ? "Recolher" : "Expandir"}
                          >
                            <i
                              className={`mdi ${
                                expandedAtividades[atividade.id] ? "mdi-chevron-down" : "mdi-chevron-right"
                              }`}
                            />
                          </Button>
                          <strong>{atividade.nome}</strong>
                        </div>
                      </td>
                    </tr>

                    {/* Objetivos e tópicos (renderiza apenas quando expandido para manter a semântica da tabela) */}
                    {expandedAtividades[atividade.id] &&
                      atividade.objetivos.map((objetivo) => (
                        <React.Fragment key={objetivo.id}>
                          {/* Linha do Objetivo */}
                          <tr className="table-light">
                            <td colSpan={visibleDates.length + 2} className="p-3">
                              <em className="ps-4">{objetivo.nome}</em>
                            </td>
                          </tr>

                          {/* Tópicos */}
                          {objetivo.topicos.map((topico) => (
                            <tr key={topico.id}>
                              {/* Nome do tópico */}
                              <td className="p-3 text-muted">
                                <span className="ps-5">• {topico.nome}</span>
                              </td>

                              {/* Células das datas visíveis */}
                              {visibleDates.map((data) => {
                                const avaliacaoData = topico.historicoAvaliacoes.find((h) => h.data === data)
                                const avaliacao = avaliacaoData ? avaliacaoData.avaliacao : "nao_avaliado"
                                const badge = getAvaliacaoBadge(avaliacao)

                                return (
                                  <td key={data} className="p-2 text-center align-middle">
                                    <Badge
                                      color={badge.color}
                                      className="px-2 py-1"
                                      style={{
                                        fontSize: "0.75rem",
                                        minWidth: "80px",
                                        textAlign: "center",
                                        borderRadius: "4px",
                                        display: "inline-block",
                                      }}
                                      title={badge.text}
                                    >
                                      {badge.text}
                                    </Badge>
                                  </td>
                                )
                              })}

                              {/* Ações */}
                              <td className="p-2 text-center">
                                <Button
                                  size="sm"
                                  color="link"
                                  title="Ver gráfico"
                                  onClick={() => openChart(topico)}
                                >
                                  <i className="mdi mdi-chart-line" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                  </React.Fragment>
                ))}
              </tbody>
            </Table>
          </div>

          {/* Legenda */}
          <div className="mt-4 p-3 bg-light rounded">
            <h6>Legenda das Avaliações:</h6>
            <Row className="g-2">
              {Object.entries({
                nao_avaliado: { text: "Não Avaliado", color: "secondary", level: 0, tick: "NA" },
                iniciante: { text: "Iniciante", color: "warning", level: 1, tick: "Ini" },
                regular: { text: "Regular", color: "info", level: 2, tick: "Reg" },
                bom: { text: "Bom", color: "primary", level: 3, tick: "Bom" },
                muito_bom: { text: "Muito Bom", color: "success", level: 4, tick: "MB" },
              }).map(([key, meta]) => (
                <Col key={key} xs="auto">
                  <Badge color={meta.color} className="me-1">
                    {meta.text}
                  </Badge>
                </Col>
              ))}
            </Row>
          </div>
        </div>
      </div>

      <Modal isOpen={chartOpen} toggle={closeChart} size="lg">
        <ModalHeader toggle={closeChart}>
          {chartTopico ? `Progresso: ${chartTopico.nome}` : "Progresso"}
        </ModalHeader>
        <ModalBody>
          <EvaluationChart chartTopico={chartTopico} />
        </ModalBody>
      </Modal>
    </>
  )
}

export default AvaliacoesTab
