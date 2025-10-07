import React, { useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { Link } from "react-router-dom"
import {
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  Button,
  Table,
  Spinner,
  Alert,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import StatusBadge from "../../components/StatusBadge"
import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"
import { useActivities } from "../../contexts"

const ActivitiesList = ({ setBreadcrumbItems }) => {
  document.title = "Atividades | Painel Swim"

  const { activities, loading, error, deleteActivity } = useActivities()
  const [activeStatus, setActiveStatus] = useState("todos")
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false)
  const [selectedActivity, setSelectedActivity] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Filtrar atividades por status
  const filteredActivities = useMemo(() =>
    activities.filter(activity => {
      const statusMatch = activeStatus === "todos" || activity.status === activeStatus
      return statusMatch
    })
  , [activities, activeStatus])

  const handleAskDelete = (activity) => {
    setSelectedActivity(activity)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedActivity?.id) return
    try {
      setDeleting(true)
      await deleteActivity(selectedActivity.id)
      handleCloseModal()
    } catch (err) {
      console.error(err)
    } finally {
      setDeleting(false)
    }
  }

  const handleCloseModal = () => {
    setShowDeleteModal(false)
    setSelectedActivity(null)
  }


  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Atividades", link: "#" },
    ]
    setBreadcrumbItems("Atividades", breadcrumbItems)
  }, [setBreadcrumbItems])

  return (
    <React.Fragment>
      <Card className="mb-4">
        <CardBody>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex gap-2">
              <Dropdown isOpen={statusDropdownOpen} toggle={() => setStatusDropdownOpen(!statusDropdownOpen)}>
                <DropdownToggle
                  caret
                  color={activeStatus !== "todos" ? "primary" : "secondary"}
                  size="sm"
                >
                  Status: {activeStatus === "todos" ? `Todos (${activities.length})` :
                           activeStatus === "ativo" ? `Ativas (${activities.filter(c => c.status === "ativo").length})` :
                           activeStatus === "inativo" ? `Inativas (${activities.filter(c => c.status === "inativo").length})` :
                           `Pendentes (${activities.filter(c => c.status === "pendente").length})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveStatus("todos")}>
                    Todas ({activities.length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("ativo")}>
                    Ativas ({activities.filter(c => c.status === "ativo").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("inativo")}>
                    Inativas ({activities.filter(c => c.status === "inativo").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("pendente")}>
                    Pendentes ({activities.filter(c => c.status === "pendente").length})
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
            <Button color="primary" tag={Link} to="/activities/novo">
              Nova atividade
            </Button>
          </div>
        </CardBody>
      </Card>

      <Row>
        <Col>
          <Card>
            <CardBody>
              <div className="d-flex align-items-center justify-content-between">
                <CardTitle tag="h4" className="mb-0">Atividades cadastradas</CardTitle>
                <div className="d-flex align-items-center gap-3">
                  <span className="text-muted small">{filteredActivities.length} atividade(s)</span>
                </div>
              </div>

              {error ? (
                <Alert color="danger" className="mb-0" fade={false}>
                  Não foi possível carregar as atividades. {error?.message || String(error)}
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table className="align-middle mb-0" style={{ fontSize: "0.875rem" }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "30%" }}>Atividade</th>
                        <th style={{ width: "20%" }}>Cor</th>
                        <th style={{ width: "15%" }}>Objetivos</th>
                        <th style={{ width: "15%" }}>Status</th>
                        <th style={{ width: "80px" }} className="text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="text-center py-4">
                            <Spinner size="sm" className="me-2" />
                            Carregando atividades...
                          </td>
                        </tr>
                      ) : filteredActivities.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-4 text-muted">
                            Nenhuma atividade encontrada para estes filtros.
                          </td>
                        </tr>
                      ) : (
                        filteredActivities.map(activity => {
                          const avatarUrl = activity.imageUrl || `https://images.unsplash.com/photo-1530549387789-4c1017266635?w=60&h=60&fit=crop&auto=format&q=80&random=${activity.id}`

                          return (
                            <tr key={activity.id}>
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <div className="avatar-sm flex-shrink-0">
                                    <img
                                      src={avatarUrl}
                                      alt={activity.name}
                                      className="rounded-circle"
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                  </div>
                                  <div className="d-flex flex-column">
                                    <span className="fw-semibold">{activity.name}</span>
                                    <small className="text-muted">{activity.description}</small>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div className="d-flex align-items-center gap-2">
                                  <div
                                    style={{
                                      width: "20px",
                                      height: "20px",
                                      backgroundColor: activity.color,
                                      borderRadius: "50%",
                                      border: "2px solid #fff",
                                      boxShadow: "0 0 0 1px rgba(0,0,0,0.1)"
                                    }}
                                  />
                                  <span className="text-muted small">{activity.color}</span>
                                </div>
                              </td>
                              <td>
                                <div className="d-flex flex-column">
                                  <small className="text-muted">
                                    {Array.isArray(activity.objectives) && activity.objectives.length
                                      ? activity.objectives.map(obj => obj.name).join(", ")
                                      : "Sem objetivos cadastrados"}
                                  </small>
                                </div>
                              </td>
                              <td>
                                <StatusBadge status={activity.status} />
                              </td>
                              <td className="text-center">
                                <div className="d-inline-flex gap-2">
                                  <Button
                                    size="sm"
                                    color="link"
                                    className="text-decoration-none p-1"
                                    tag={Link}
                                    to={`/activities/novo/${activity.id}`}
                                    aria-label="Ver atividade"
                                    title="Ver atividade"
                                    style={{ color: "#007bff" }}
                                  >
                                    <i className="mdi mdi-eye-outline" style={{ fontSize: "16px" }} />
                                  </Button>
                                  <Button
                                    size="sm"
                                    color="link"
                                    className="text-decoration-none p-1 text-danger"
                                    onClick={() => handleAskDelete(activity)}
                                    aria-label="Excluir atividade"
                                    title="Excluir atividade"
                                  >
                                    <i className="mdi mdi-delete-outline" style={{ fontSize: "16px" }} />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </Table>
                </div>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Remover atividade"
        description={selectedActivity ? (
          <span>
            Tem certeza que deseja excluir <strong>{selectedActivity.name}</strong>? Esta ação não pode ser desfeita.
          </span>
        ) : null}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseModal}
        isLoading={deleting}
      />
    </React.Fragment>
  )
}

ActivitiesList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(ActivitiesList)
