import React, { useEffect, useMemo, useState } from "react"
import { Alert, Button, Card, CardBody, Col, Row, Table, Badge } from "reactstrap"
import { Link } from "react-router-dom"

import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"
import { ActivitiesProvider, useActivities } from "../../modules/activities/activities.context"
import { ACTIVITY_TABLE_COLUMNS } from "../../modules/activities/activities.types"

const ActivitiesTable = () => {
  const {
    activities,
    listLoading,
    listError,
    loadActivities,
    deleteActivity,
  } = useActivities()

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, activityId: null })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadActivities()
  }, [loadActivities])

  const tableColumns = useMemo(() => ACTIVITY_TABLE_COLUMNS, [])

  const openDeleteModal = activityId => {
    setDeleteModal({ isOpen: true, activityId })
  }

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, activityId: null })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.activityId) return
    try {
      setDeleting(true)
      await deleteActivity(deleteModal.activityId)
      closeDeleteModal()
    } catch (error) {
      console.error("Erro ao excluir atividade:", error)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Row>
        <Col lg={12}>
          <Card className="mb-4">
            <CardBody>
              <div className="d-flex justify-content-end mb-3">
                <Link to="/activities/novo" className="btn btn-primary">
                  Adicionar Atividade
                </Link>
              </div>

              {listError ? (
                <Alert color="danger" className="mb-4">
                  {listError.message || "Não foi possível carregar as atividades."}
                </Alert>
              ) : null}

              <div className="table-responsive">
                <Table className="table align-middle table-nowrap mb-0">
                  <thead className="table-light">
                    <tr>
                      {tableColumns.map(column => (
                        <th key={column.key}>{column.label}</th>
                      ))}
                      <th className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listLoading ? (
                      <tr>
                        <td colSpan={tableColumns.length + 1} className="text-center py-4">
                          Carregando...
                        </td>
                      </tr>
                    ) : activities.length === 0 ? (
                      <tr>
                        <td colSpan={tableColumns.length + 1} className="text-center py-4">
                          Nenhuma atividade encontrada.
                        </td>
                      </tr>
                    ) : (
                      activities.map((activity, index) => (
                        <tr key={activity.id || `activity-${index}`}>
                          <td style={{ width: "50px" }}>
                            <div
                              className="avatar-xs rounded-circle bg-soft-primary text-primary d-flex align-items-center justify-content-center"
                              style={{ width: "32px", height: "32px" }}
                            >
                              <i className="mdi mdi-run" />
                            </div>
                          </td>
                          <td>{activity.name}</td>
                          <td>
                            <div
                              style={{
                                width: "24px",
                                height: "24px",
                                backgroundColor: activity.color || "#c6e1e6",
                                borderRadius: "4px",
                                border: "1px solid #dee2e6",
                              }}
                            />
                          </td>
                          <td>
                            {activity.inactive ? (
                              <Badge color="danger">Inativa</Badge>
                            ) : (
                              <Badge color="success">Ativa</Badge>
                            )}
                          </td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <Link
                                to={`/activities/perfil/${activity.id}`}
                                className="btn btn-primary btn-sm d-inline-flex align-items-center justify-content-center p-2"
                                title="Ver Perfil"
                              >
                                <i className="mdi mdi-eye" />
                              </Link>
                              <Link
                                to={`/activities/editar/${activity.id}`}
                                className="btn btn-success btn-sm d-inline-flex align-items-center justify-content-center p-2"
                                title="Editar"
                              >
                                <i className="mdi mdi-pencil" />
                              </Link>
                              <Button
                                color="danger"
                                size="sm"
                                className="d-inline-flex align-items-center justify-content-center p-2"
                                onClick={() => openDeleteModal(activity.id)}
                                title="Excluir"
                              >
                                <i className="mdi mdi-trash-can" />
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
      </Row>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        title="Confirmar exclusão"
        message="Deseja realmente excluir esta atividade? Ela será marcada como inativa."
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
        loading={deleting}
      />
    </>
  )
}

const ActivitiesList = () => (
  <ActivitiesProvider>
    <ActivitiesTable />
  </ActivitiesProvider>
)

export default ActivitiesList
