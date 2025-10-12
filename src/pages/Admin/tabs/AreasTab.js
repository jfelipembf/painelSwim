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
import { useAdmin } from "../../../modules/admin/admin.context"
import { ADMIN_AREA_DEFAULT, ADMIN_AREA_TABLE_COLUMNS } from "../../../modules/admin/admin.types"

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const AreasTab = () => {
  const {
    areas,
    areasLoading,
    currentArea,
    currentAreaLoading,
    loadAreas,
    loadArea,
    saveArea,
    deactivateArea,
    deleteArea,
    clearArea,
    saving,
  } = useAdmin()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" })

  // ✅ OTIMIZAÇÃO: Carregamento inicial de dados
  useEffect(() => {
    loadAreas()
  }, [loadAreas])

  useEffect(() => {
    if (editingId) {
      loadArea(editingId)
    } else {
      clearArea()
    }
  }, [editingId, loadArea, clearArea])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string().required("Informe o nome da área"),
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: currentArea,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          ...values,
          order: Number(values.order) || 0,
          active: Boolean(values.active),
        }
        await saveArea(payload)
        await loadAreas()
        setEditingId(null)
        clearArea()
        resetForm({ values: ADMIN_AREA_DEFAULT })
      } catch (error) {
        // Erro tratado pelo contexto
      }
    },
  })

  const handleDeactivate = async id => {
    await deactivateArea(id)
    await loadAreas()
  }

  const handleOpenDelete = area => {
    setDeleteModal({ isOpen: true, id: area.id, name: area.name })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await deleteArea(deleteModal.id)
    await loadAreas()
    handleCloseDelete()
  }

  const handleCancel = () => {
    setEditingId(null)
    clearArea()
    formik.resetForm({ values: ADMIN_AREA_DEFAULT })
  }

  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Áreas cadastradas</h5>
            </div>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    {ADMIN_AREA_TABLE_COLUMNS.map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {areasLoading ? (
                    <tr>
                      <td colSpan={ADMIN_AREA_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : areas.length === 0 ? (
                    <tr>
                      <td colSpan={ADMIN_AREA_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Nenhuma área cadastrada.
                      </td>
                    </tr>
                  ) : (
                    areas.map(area => (
                      <tr key={area.id}>
                        <td>{area.name || "—"}</td>
                        <td>{area.description || "—"}</td>
                        <td>{area.order ?? 0}</td>
                        <td>
                          <StatusBadge active={area.active} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <Button size="sm" color="primary" onClick={() => setEditingId(area.id)}>
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              outline
                              onClick={() => handleDeactivate(area.id)}
                            >
                              Inativar
                            </Button>
                            <Button size="sm" color="danger" onClick={() => handleOpenDelete(area)}>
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
              <h5 className="mb-0">{editingId ? "Editar área" : "Nova área"}</h5>
              {currentAreaLoading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="area-name">Nome *</Label>
                <Input
                  id="area-name"
                  name="name"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.name && Boolean(formik.errors.name)}
                />
                <FormFeedback>{formik.errors.name}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="area-description">Descrição</Label>
                <Input
                  id="area-description"
                  name="description"
                  type="textarea"
                  rows={3}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>

              <div className="mb-3">
                <Label for="area-order">Ordem</Label>
                <Input
                  id="area-order"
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
                  id="area-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="area-active">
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
        title="Excluir área"
        message={`Tem certeza que deseja excluir "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />
    </Row>
  )
}

export default AreasTab
