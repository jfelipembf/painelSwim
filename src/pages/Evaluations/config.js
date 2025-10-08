import React, { useCallback, useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardTitle,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Row,
  Spinner,
  Table,
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import {
  DEFAULT_EVALUATION_DURATION_DAYS,
  DEFAULT_EVALUATION_FREQUENCY_DAYS,
  EVALUATION_FREQUENCY_OPTIONS,
  EVALUATION_PERIOD_STATUS,
  EVALUATION_PERIOD_STATUS_LABELS,
  calculateSuggestedEndDate,
} from "../../modules/evaluationPeriods"
import { useEvaluationPeriods } from "../../contexts"

const formatDate = (value) => {
  if (!value) return "—"
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("pt-BR")
}

const formatDateTime = (value) => {
  if (!value) return "—"
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return `${date.toLocaleDateString("pt-BR")} ${date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
}

const EvaluationsConfig = ({ setBreadcrumbItems }) => {
  document.title = "Configuração de Avaliações | Painel Swim"

  const {
    periods,
    loading,
    error,
    createEvaluationPeriod,
    updateEvaluationPeriod,
  } = useEvaluationPeriods()

  const buildInitialForm = useCallback(() => ({
    startDate: "",
    endDate: "",
    frequencyDays: DEFAULT_EVALUATION_FREQUENCY_DAYS,
    durationDays: DEFAULT_EVALUATION_DURATION_DAYS,
  }), [])

  const [formData, setFormData] = useState(buildInitialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [editingPeriod, setEditingPeriod] = useState(null)

  const isEditing = Boolean(editingPeriod?.id)

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Avaliações", link: "/evaluations/config" },
    ]
    setBreadcrumbItems("Configuração de Avaliações", breadcrumbItems)
  }, [setBreadcrumbItems])

  useEffect(() => {
    if (!formData.startDate || isEditing) return
    const suggestion = calculateSuggestedEndDate({
      startDate: formData.startDate,
      durationDays: formData.durationDays,
    })
    if (!suggestion) return
    const iso = suggestion.toISOString().slice(0, 10)
    setFormData((prev) => (
      prev.endDate === iso ? prev : { ...prev, endDate: iso }
    ))
  }, [formData.startDate, formData.durationDays, isEditing])

  const handleChange = (field) => (event) => {
    const value = event.target.value
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const resetForm = useCallback(() => {
    setFormData(buildInitialForm())
    setEditingPeriod(null)
  }, [buildInitialForm])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setFormError(null)
    setSuccess(null)

    try {
      if (!formData.startDate) {
        throw new Error("Informe a data de início da avaliação.")
      }
      if (!formData.endDate) {
        throw new Error("Informe a data de término da avaliação.")
      }

      const payload = {
        startDate: formData.startDate,
        endDate: formData.endDate,
        durationDays: Number(formData.durationDays) || DEFAULT_EVALUATION_DURATION_DAYS,
        frequencyDays: Number(formData.frequencyDays) || DEFAULT_EVALUATION_FREQUENCY_DAYS,
      }

      if (isEditing) {
        await updateEvaluationPeriod(editingPeriod.id, payload)
        setSuccess("Período de avaliação atualizado com sucesso!")
        resetForm()
      } else {
        await createEvaluationPeriod(payload)
        setSuccess("Período de avaliação criado com sucesso!")
        resetForm()
      }
    } catch (err) {
      setFormError(err?.message || "Não foi possível criar o período de avaliação.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const summary = useMemo(() => periods || [], [periods])

  const handleEdit = useCallback((period) => {
    if (!period) return

    const toInputDate = (value) => {
      if (!value) return ""
      const date = value instanceof Date ? value : new Date(value)
      if (Number.isNaN(date.getTime())) return ""
      return date.toISOString().slice(0, 10)
    }

    setEditingPeriod(period)
    setFormError(null)
    setSuccess(null)
    setFormData({
      startDate: toInputDate(period.startDate),
      endDate: toInputDate(period.endDate),
      frequencyDays: period.frequencyDays || DEFAULT_EVALUATION_FREQUENCY_DAYS,
      durationDays: period.durationDays || DEFAULT_EVALUATION_DURATION_DAYS,
    })
  }, [])

  const handleCancelEdit = useCallback(() => {
    resetForm()
    setFormError(null)
    setSuccess(null)
  }, [resetForm])

  return (
    <React.Fragment>
      <Row className="gy-4">
        <Col xl={4} lg={5}>
          <Card>
            <CardBody>
              <CardTitle tag="h5" className="mb-3">
                {isEditing ? "Editar período de avaliação" : "Nova configuração de avaliação"}
              </CardTitle>

              {formError ? (
                <Alert color="danger" fade={false}>{formError}</Alert>
              ) : null}
              {success ? (
                <Alert color="success" fade={false}>{success}</Alert>
              ) : null}

              <Form onSubmit={handleSubmit}>
                <FormGroup className="mb-3">
                  <Label for="startDate">Data de início</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleChange("startDate")}
                    min={new Date().toISOString().slice(0, 10)}
                    required
                  />
                </FormGroup>

                <Row>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label for="durationDays">Duração (dias)</Label>
                      <Input
                        id="durationDays"
                        type="number"
                        min="1"
                        value={formData.durationDays}
                        onChange={handleChange("durationDays")}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label for="endDate">Data de término</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={handleChange("endDate")}
                        required
                      />
                    </FormGroup>
                  </Col>
                </Row>

                <FormGroup className="mb-4">
                  <Label for="frequencyDays">Periodicidade</Label>
                  <Input
                    id="frequencyDays"
                    type="select"
                    value={formData.frequencyDays}
                    onChange={handleChange("frequencyDays")}
                  >
                    {EVALUATION_FREQUENCY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </Input>
                </FormGroup>

                <Button type="submit" color="primary" disabled={isSubmitting} className="w-100">
                  {isSubmitting ? (
                    <>
                      <Spinner size="sm" className="me-2" /> Salvando
                    </>
                  ) : isEditing ? "Salvar alterações" : "Criar período"}
                </Button>
                {isEditing ? (
                  <Button
                    type="button"
                    color="light"
                    className="w-100 mt-2"
                    onClick={handleCancelEdit}
                    disabled={isSubmitting}
                  >
                    Cancelar edição
                  </Button>
                ) : null}
              </Form>
            </CardBody>
          </Card>
        </Col>

        <Col xl={8} lg={7}>
          <Card>
            <CardBody>
              <CardTitle tag="h5" className="mb-3">Períodos recentes</CardTitle>

              {loading ? (
                <div className="text-center py-4">
                  <Spinner size="sm" className="me-2" /> Carregando períodos...
                </div>
              ) : error ? (
                <Alert color="danger" fade={false}>
                  Não foi possível carregar os períodos configurados. {error.message || "Tente novamente."}
                </Alert>
              ) : summary.length === 0 ? (
                <div className="text-center text-muted py-4">
                  Nenhum período configurado até o momento.
                </div>
              ) : (
                <div className="table-responsive">
                  <Table bordered hover size="sm" className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Período</th>
                        <th>Datas</th>
                        <th>Alunos avaliados</th>
                        <th>Alunos pendentes</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.map((period) => {
                        const status = period.status || EVALUATION_PERIOD_STATUS.SCHEDULED
                        const isActive = status === EVALUATION_PERIOD_STATUS.ACTIVE
                        const isClosed = status === EVALUATION_PERIOD_STATUS.CLOSED
                        const stats = period.stats || { evaluatedCount: 0, pendingCount: 0 }
                        return (
                          <tr key={period.id}>
                            <td>
                              <div className="d-flex flex-column">
                                <span className="fw-semibold">{formatDate(period.startDate)} → {formatDate(period.endDate)}</span>
                                <small className="text-muted">{EVALUATION_PERIOD_STATUS_LABELS[period.status] || ""}</small>
                                {period.updatedAt ? (
                                  <small className="text-muted">Atualizado em {formatDateTime(period.updatedAt)}</small>
                                ) : null}
                              </div>
                            </td>
                            <td>
                              <div className="d-flex flex-column gap-1">
                                <Badge color={isClosed ? "secondary" : isActive ? "success" : "info"} className="px-2">
                                  {EVALUATION_PERIOD_STATUS_LABELS[status] || "Agendado"}
                                </Badge>
                                <small className="text-muted">Duração: {period.durationDays} dias</small>
                                <small className="text-muted">Frequência: {period.frequencyDays} dias</small>
                              </div>
                            </td>
                            <td>{stats.evaluatedCount ?? 0}</td>
                            <td>{stats.pendingCount ?? 0}</td>
                            <td>
                              <div className="d-flex flex-column gap-2">
                                <Button
                                  size="sm"
                                  color="info"
                                  outline
                                  onClick={() => handleEdit(period)}
                                  disabled={isSubmitting && editingPeriod?.id === period.id}
                                >
                                  Editar
                                </Button>
                                <small className="text-muted">
                                  Status: {EVALUATION_PERIOD_STATUS_LABELS[status] || "Agendado"}
                                </small>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </Table>
                </div>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  )
}

EvaluationsConfig.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(EvaluationsConfig)
