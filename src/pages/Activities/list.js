import React, { useState, useEffect } from "react"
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
  Badge,
  Spinner,
  Alert,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import StatusBadge from "../../components/StatusBadge"
// Dados mock para atividades
import { mockActivities, getStatusLabel, getStatusClass } from "../../data/activitiesData"

const ActivitiesList = ({ setBreadcrumbItems }) => {
  document.title = "Atividades | Painel Swim"

  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeStatus, setActiveStatus] = useState("todos")
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false)

  // Simular loading inicial
  useEffect(() => {
    const loadActivities = async () => {
      setLoading(true)
      try {
        // Simular delay de API
        await new Promise(resolve => setTimeout(resolve, 1000))
        setActivities(mockActivities)
      } catch (err) {
        setError("Erro ao carregar atividades")
      } finally {
        setLoading(false)
      }
    }

    loadActivities()
  }, [])

  // Filtrar atividades por status
  const filteredActivities = activities.filter(activity => {
    const statusMatch = activeStatus === "todos" || activity.status === activeStatus
    return statusMatch
  })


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
                <Alert color="danger" className="mb-0">
                  Não foi possível carregar as atividades. {error}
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
                          const avatarUrl = activity.imagem || `https://images.unsplash.com/photo-1530549387789-4c1017266635?w=60&h=60&fit=crop&auto=format&q=80&random=${activity.id}`

                          return (
                            <tr key={activity.id}>
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <div className="avatar-sm flex-shrink-0">
                                    <img
                                      src={avatarUrl}
                                      alt={activity.nome}
                                      className="rounded-circle"
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                  </div>
                                  <div className="d-flex flex-column">
                                    <span className="fw-semibold">{activity.nome}</span>
                                    <small className="text-muted">{activity.descricao}</small>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div className="d-flex align-items-center gap-2">
                                  <div
                                    style={{
                                      width: "20px",
                                      height: "20px",
                                      backgroundColor: activity.cor,
                                      borderRadius: "50%",
                                      border: "2px solid #fff",
                                      boxShadow: "0 0 0 1px rgba(0,0,0,0.1)"
                                    }}
                                  />
                                  <span className="text-muted small">{activity.cor}</span>
                                </div>
                              </td>
                              <td>
                                <div className="d-flex flex-column">
                                  <small className="text-muted">
                                    {activity.objetivos || "Melhorar técnica e resistência"}
                                  </small>
                                </div>
                              </td>
                              <td>
                                <StatusBadge status={activity.status} />
                              </td>
                              <td className="text-center">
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
    </React.Fragment>
  )
}

ActivitiesList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(ActivitiesList)
