/**
 * EVALUATIONS TAB - Aba de Relatórios de Avaliações
 * Gerencia relatórios de avaliações com período e observações
 */

import React, { useEffect, useMemo, useState } from "react"
import {
  Badge,
  Button,
  Card,
  CardBody,
  Col,
  Form,
  FormFeedback,
  Input,
  Label,
  Row,
  Spinner,
  Table,
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"

import ConfirmDeleteModal from "../../../components/Common/ConfirmDeleteModal"
import { useManagement } from "../../../modules/management/management.context"
import {
  MANAGEMENT_EVALUATION_DEFAULT,
  MANAGEMENT_EVALUATION_TABLE_COLUMNS,
} from "../../../modules/management/management.types"
import { formatReportDate } from "../../../modules/management/management.domain"

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const EvaluationsTab = () => {
  const {
    evaluationReports,
    evaluationReportsLoading,
    currentEvaluationReport,
    currentEvaluationReportLoading,
    loadEvaluationReports,
    loadEvaluationReport,
    saveEvaluationReport,
    deactivateReport,
    deleteReport,
    clearEvaluationReport,
    saving,
  } = useManagement()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    id: null,
    name: "",
  })

  useEffect(() => {
    loadEvaluationReports()
  }, [loadEvaluationReports])

  useEffect(() => {
    if (editingId) {
      loadEvaluationReport(editingId)
    } else {
      clearEvaluationReport()
    }
  }, [editingId, loadEvaluationReport, clearEvaluationReport])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        startDate: Yup.date().required("Informe a data inicial"),
        endDate: Yup.date()
          .required("Informe a data final")
          .min(Yup.ref("startDate"), "Data final deve ser posterior à data inicial"),
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: currentEvaluationReport,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          ...values,
          active: Boolean(values.active),
        }
        await saveEvaluationReport(payload)
        setEditingId(null)
        clearEvaluationReport()
        resetForm({ values: MANAGEMENT_EVALUATION_DEFAULT })
      } catch (error) {
      }
    },
  })

  const showLoadingState = evaluationReportsLoading && evaluationReports.length === 0
  const showEmptyState = !evaluationReportsLoading && evaluationReports.length === 0

  const handleDeactivate = async id => {
    await deactivateReport(id)
  }

  const handleOpenDelete = report => {
    const periodName = `${formatReportDate(report.startDate)} - ${formatReportDate(
      report.endDate
    )}`
    setDeleteModal({ isOpen: true, id: report.id, name: periodName })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await deleteReport(deleteModal.id)
    handleCloseDelete()
  }

  const handleCancel = () => {
    setEditingId(null)
    clearEvaluationReport()
    formik.resetForm({ values: MANAGEMENT_EVALUATION_DEFAULT })
  }


  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Avaliações</h5>
            </div>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    {MANAGEMENT_EVALUATION_TABLE_COLUMNS.map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {showLoadingState ? (
                    <tr>
                      <td
                        colSpan={MANAGEMENT_EVALUATION_TABLE_COLUMNS.length + 1}
                        className="text-center py-4"
                      >
                        Carregando...
                      </td>
                    </tr>
                  ) : showEmptyState ? (
                    <tr>
                      <td
                        colSpan={MANAGEMENT_EVALUATION_TABLE_COLUMNS.length + 1}
                        className="text-center py-4"
                      >
                        Nenhum relatório cadastrado.
                      </td>
                    </tr>
                  ) : (
                    evaluationReports.map(report => (
                      <tr key={report.id}>
                        <td>{formatReportDate(report.startDate)}</td>
                        <td>{formatReportDate(report.endDate)}</td>
                        <td>
                          {report.observations ? (
                            <span className="text-truncate d-inline-block" style={{ maxWidth: "200px" }}>
                              {report.observations}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <StatusBadge active={report.active} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <Button
                              size="sm"
                              color="primary"
                              onClick={() => setEditingId(report.id)}
                            >
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              outline
                              onClick={() => handleDeactivate(report.id)}
                            >
                              Inativar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              onClick={() => handleOpenDelete(report)}
                            >
                              Excluir
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </CardBody>
        </Card>
      </Col>

      <Col lg={5}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">
                {editingId ? "Editar relatório" : "Novo relatório"}
              </h5>
              {currentEvaluationReportLoading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="report-start-date">Data Inicial *</Label>
                <Input
                  id="report-start-date"
                  name="startDate"
                  type="date"
                  value={formik.values.startDate}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.startDate && Boolean(formik.errors.startDate)}
                />
                <FormFeedback>{formik.errors.startDate}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="report-end-date">Data Final *</Label>
                <Input
                  id="report-end-date"
                  name="endDate"
                  type="date"
                  value={formik.values.endDate}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.endDate && Boolean(formik.errors.endDate)}
                />
                <FormFeedback>{formik.errors.endDate}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="report-observations">Observações</Label>
                <Input
                  id="report-observations"
                  name="observations"
                  type="textarea"
                  rows={4}
                  value={formik.values.observations}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Digite observações sobre este relatório..."
                />
              </div>

              <div className="form-check form-switch mb-4">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="report-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="report-active">
                  Ativo
                </Label>
              </div>

              <div className="d-flex gap-2">
                <Button type="submit" color="primary" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
                {editingId && (
                  <Button type="button" color="light" onClick={handleCancel}>
                    Cancelar
                  </Button>
                )}
              </div>
            </Form>
          </CardBody>
        </Card>
      </Col>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        title="Excluir relatório"
        message={`Tem certeza que deseja excluir o relatório "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />
    </Row>
  )
}

export default EvaluationsTab
