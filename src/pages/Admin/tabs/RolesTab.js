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
import PermissionsSelector from "../../../components/Common/PermissionsSelector"
import { useAdmin } from "../../../modules/admin/admin.context"
import { ADMIN_ROLE_DEFAULT, ADMIN_ROLE_TABLE_COLUMNS } from "../../../modules/admin/admin.types"

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const RolesTab = () => {
  const {
    roles,
    rolesLoading,
    currentRole,
    currentRoleLoading,
    areas,
    loadAreas,
    loadRoles,
    loadRole,
    saveRole,
    deactivateRole,
    deleteRole,
    clearRole,
    saving,
  } = useAdmin()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" })

  // ✅ OTIMIZAÇÃO: Consolidar carregamentos em um único useEffect
  useEffect(() => {
    const loadAllData = async () => {
      await Promise.all([
        loadRoles(),
        loadAreas(),
      ])
    }
    loadAllData()
  }, [loadRoles, loadAreas])

  useEffect(() => {
    if (editingId) {
      loadRole(editingId)
    } else {
      clearRole()
    }
  }, [editingId, loadRole, clearRole])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string().required("Informe o nome do cargo"),
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: currentRole,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          ...values,
          active: Boolean(values.active),
        }
        await saveRole(payload)
        await loadRoles()
        setEditingId(null)
        clearRole()
        resetForm({ values: ADMIN_ROLE_DEFAULT })
      } catch (error) {}
    },
  })

  const handleDeactivate = async id => {
    await deactivateRole(id)
    await loadRoles()
  }

  const handleOpenDelete = role => {
    setDeleteModal({ isOpen: true, id: role.id, name: role.name })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await deleteRole(deleteModal.id)
    await loadRoles()
    handleCloseDelete()
  }

  return (
    <Row className="g-4">
      {/* Lista de Cargos */}
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Cargos cadastrados</h5>
            </div>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    {ADMIN_ROLE_TABLE_COLUMNS.map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {rolesLoading ? (
                    <tr>
                      <td colSpan={ADMIN_ROLE_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : roles.length === 0 ? (
                    <tr>
                      <td colSpan={ADMIN_ROLE_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Nenhum cargo cadastrado.
                      </td>
                    </tr>
                  ) : (
                    roles.map(role => (
                      <tr key={role.id}>
                        <td>
                          {role.name || "—"}
                          {role.isSuperAdmin && (
                            <Badge color="warning" className="ms-2" pill>
                              Super Admin
                            </Badge>
                          )}
                        </td>
                        <td>{role.description || "—"}</td>
                        <td>{areas.find(area => area.id === role.idArea)?.name || "—"}</td>
                        <td>
                          <StatusBadge active={role.active} />
                          {!role.isSuperAdmin && role.permissions && (
                            <div className="text-muted small mt-1">
                              {role.permissions.length} permissões
                            </div>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <Button size="sm" color="primary" onClick={() => setEditingId(role.id)}>
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              outline
                              onClick={() => handleDeactivate(role.id)}
                            >
                              Inativar
                            </Button>
                            <Button size="sm" color="danger" onClick={() => handleOpenDelete(role)}>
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

      {/* Formulário de Cargo */}
      <Col lg={5}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">{editingId ? "Editar cargo" : "Novo cargo"}</h5>
              {currentRoleLoading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="role-name">Nome *</Label>
                <Input
                  id="role-name"
                  name="name"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.name && Boolean(formik.errors.name)}
                />
                <FormFeedback>{formik.errors.name}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="role-description">Descrição</Label>
                <Input
                  id="role-description"
                  name="description"
                  type="textarea"
                  rows={3}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>

              <div className="mb-3">
                <Label for="role-area">Área</Label>
                <Input
                  type="select"
                  id="role-area"
                  name="idArea"
                  value={formik.values.idArea || ""}
                  onChange={formik.handleChange}
                >
                  <option value="">Selecione</option>
                  {areas.map(area => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </Input>
              </div>

              <div className="form-check form-switch mb-3">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="role-super-admin"
                  name="isSuperAdmin"
                  checked={formik.values.isSuperAdmin}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="role-super-admin">
                  Super Admin (acesso total)
                </Label>
              </div>

              <div className="form-check form-switch mb-4">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="role-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="role-active">
                  Ativo
                </Label>
              </div>

              {/* Seletor de Permissões */}
              {!formik.values.isSuperAdmin && (
                <div className="mb-4">
                  <PermissionsSelector
                    selectedPermissions={formik.values.permissions || []}
                    onChange={(permissions) => formik.setFieldValue('permissions', permissions)}
                    disabled={saving}
                  />
                </div>
              )}

              {formik.values.isSuperAdmin && (
                <div className="alert alert-info mb-4">
                  <i className="mdi mdi-information me-2" />
                  Super Admin tem acesso total a todas as funcionalidades do sistema.
                </div>
              )}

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
                      clearRole()
                      formik.resetForm({ values: ADMIN_ROLE_DEFAULT })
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
        title="Excluir cargo"
        message={`Tem certeza que deseja excluir "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />
    </Row>
  )
}

export default RolesTab
