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
import { useLevels } from "../../../modules/levels/levels.context"
import { LEVEL_DEFAULT, LEVEL_TABLE_COLUMNS } from "../../../modules/levels/levels.types"

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const LevelsTab = () => {
  const {
    levels,
    listLoading,
    currentLevel,
    currentLoading,
    loadLevels,
    loadLevel,
    saveLevel,
    removeLevel,
    clearCurrentLevel,
    saving,
  } = useLevels()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" })

  useEffect(() => {
    loadLevels()
  }, [loadLevels])

  useEffect(() => {
    if (editingId) {
      loadLevel(editingId)
    } else {
      clearCurrentLevel()
    }
  }, [editingId, loadLevel, clearCurrentLevel])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        label: Yup.string().required("Informe o nome do nível"),
        value: Yup.number().required("Informe o valor numérico").min(0, "Valor não pode ser negativo"),
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: currentLevel,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          ...values,
          value: Number(values.value),
          order: Number(values.order) || 0,
          active: Boolean(values.active),
        }
        await saveLevel(payload)
        await loadLevels()
        setEditingId(null)
        clearCurrentLevel()
        resetForm({ values: LEVEL_DEFAULT })
      } catch (error) {
        // Erro tratado pelo contexto
      }
    },
  })

  const handleOpenDelete = level => {
    setDeleteModal({ isOpen: true, id: level.id, name: level.label })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await removeLevel(deleteModal.id)
    await loadLevels()
    handleCloseDelete()
  }

  const handleCancel = () => {
    setEditingId(null)
    clearCurrentLevel()
    formik.resetForm({ values: LEVEL_DEFAULT })
  }

  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Níveis cadastrados</h5>
            </div>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    {LEVEL_TABLE_COLUMNS.map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {listLoading ? (
                    <tr>
                      <td colSpan={LEVEL_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : levels.length === 0 ? (
                    <tr>
                      <td colSpan={LEVEL_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Nenhum nível cadastrado.
                      </td>
                    </tr>
                  ) : (
                    levels.map(level => (
                      <tr key={level.id}>
                        <td><strong>{level.label}</strong></td>
                        <td className="text-center">
                          <Badge color="secondary" className="px-2">{level.value}</Badge>
                        </td>
                        <td>{level.description || "—"}</td>
                        <td className="text-center">{level.order}</td>
                        <td>
                          <StatusBadge active={level.active} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <Button size="sm" color="primary" onClick={() => setEditingId(level.id)}>
                              Editar
                            </Button>
                            <Button size="sm" color="danger" onClick={() => handleOpenDelete(level)}>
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
              <h5 className="mb-0">{editingId ? "Editar nível" : "Novo nível"}</h5>
              {currentLoading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="level-label">Nome *</Label>
                <Input
                  id="level-label"
                  name="label"
                  value={formik.values.label}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.label && Boolean(formik.errors.label)}
                  placeholder="Ex: Iniciante, Intermediário, Avançado"
                />
                <FormFeedback>{formik.errors.label}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="level-value">Valor Numérico *</Label>
                <Input
                  id="level-value"
                  name="value"
                  type="number"
                  value={formik.values.value}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.value && Boolean(formik.errors.value)}
                  min={0}
                  placeholder="Ex: 1, 2, 3"
                />
                <FormFeedback>{formik.errors.value}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="level-description">Descrição</Label>
                <Input
                  id="level-description"
                  name="description"
                  type="textarea"
                  rows={3}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Descrição opcional do nível"
                />
              </div>

              <div className="mb-3">
                <Label for="level-order">Ordem</Label>
                <Input
                  id="level-order"
                  name="order"
                  type="number"
                  value={formik.values.order}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  min={0}
                />
              </div>

              <div className="form-check form-switch mb-4">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="level-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="level-active">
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
        title="Excluir nível"
        message={`Tem certeza que deseja excluir "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />
    </Row>
  )
}

export default LevelsTab
