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
import {
  ADMIN_SERVICE_DEFAULT,
  ADMIN_SERVICE_TABLE_COLUMNS,
} from "../../../modules/admin/admin.types"

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const formatCurrency = value => {
  const number = Number(value)
  if (Number.isNaN(number)) return "—"
  return number.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

const ServicesTab = () => {
  const {
    services,
    servicesLoading,
    currentService,
    currentServiceLoading,
    loadServices,
    loadService,
    saveService,
    deactivateService,
    deleteService,
    clearService,
    saving,
  } = useAdmin()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" })

  // ✅ OTIMIZAÇÃO: Carregamento inicial de dados
  useEffect(() => {
    loadServices()
  }, [loadServices])

  useEffect(() => {
    if (editingId) {
      loadService(editingId)
    } else {
      clearService()
    }
  }, [editingId, loadService, clearService])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string().required("Informe o nome do serviço"),
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      ...currentService,
      tags: (currentService.tags || []).join(", "),
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          ...values,
          durationInMinutes: Number(values.durationInMinutes) || 0,
          price: Number(values.price) || 0,
          active: Boolean(values.active),
          tags: values.tags
            ? values.tags.split(",").map(tag => tag.trim()).filter(Boolean)
            : [],
        }
        await saveService(payload)
        await loadServices()
        setEditingId(null)
        clearService()
        resetForm({ values: { ...ADMIN_SERVICE_DEFAULT, tags: "" } })
      } catch (error) {
        // Erro tratado no contexto
      }
    },
  })

  const handleDeactivate = async id => {
    await deactivateService(id)
    await loadServices()
  }

  const handleOpenDelete = service => {
    setDeleteModal({ isOpen: true, id: service.id, name: service.name })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await deleteService(deleteModal.id)
    await loadServices()
    handleCloseDelete()
  }

  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <h5 className="mb-3">Serviços cadastrados</h5>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    {ADMIN_SERVICE_TABLE_COLUMNS.map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {servicesLoading ? (
                    <tr>
                      <td colSpan={ADMIN_SERVICE_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : services.length === 0 ? (
                    <tr>
                      <td colSpan={ADMIN_SERVICE_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Nenhum serviço cadastrado.
                      </td>
                    </tr>
                  ) : (
                    services.map(service => (
                      <tr key={service.id}>
                        <td>{service.name || "—"}</td>
                        <td>{service.description || "—"}</td>
                        <td>{service.durationInMinutes ? `${service.durationInMinutes} min` : "—"}</td>
                        <td>{formatCurrency(service.price)}</td>
                        <td>
                          <StatusBadge active={service.active} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <Button size="sm" color="primary" onClick={() => setEditingId(service.id)}>
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              outline
                              onClick={() => handleDeactivate(service.id)}
                            >
                              Inativar
                            </Button>
                            <Button size="sm" color="danger" onClick={() => handleOpenDelete(service)}>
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
              <h5 className="mb-0">{editingId ? "Editar serviço" : "Novo serviço"}</h5>
              {currentServiceLoading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="service-name">Nome *</Label>
                <Input
                  id="service-name"
                  name="name"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.name && Boolean(formik.errors.name)}
                />
                <FormFeedback>{formik.errors.name}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="service-description">Descrição</Label>
                <Input
                  id="service-description"
                  name="description"
                  type="textarea"
                  rows={3}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>

              <div className="mb-3">
                <Label for="service-duration">Duração (minutos)</Label>
                <Input
                  id="service-duration"
                  name="durationInMinutes"
                  type="number"
                  min={0}
                  value={formik.values.durationInMinutes}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>

              <div className="mb-3">
                <Label for="service-price">Preço</Label>
                <Input
                  id="service-price"
                  name="price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={formik.values.price}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>

              <div className="mb-3">
                <Label for="service-tags">Tags (separadas por vírgula)</Label>
                <Input
                  id="service-tags"
                  name="tags"
                  value={formik.values.tags}
                  onChange={formik.handleChange}
                />
              </div>

              <div className="form-check form-switch mb-4">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="service-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="service-active">
                  Ativo
                </Label>
              </div>

              <div className="d-flex gap-2">
                <Button type="submit" color="primary" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
                {editingId && (
                  <Button
                    type="button"
                    color="light"
                    onClick={() => {
                      setEditingId(null)
                      clearService()
                      formik.resetForm({ values: { ...ADMIN_SERVICE_DEFAULT, tags: "" } })
                    }}
                  >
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
        title="Excluir serviço"
        message={`Tem certeza que deseja excluir "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />
    </Row>
  )
}

export default ServicesTab
