import React, { useMemo, useEffect, useState } from "react"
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
import { useClients } from "../../contexts"

const ClientsList = ({ setBreadcrumbItems }) => {
  document.title = "Clientes | Painel Swim"

  const { clients, loading, error } = useClients()
  const [activeStatus, setActiveStatus] = useState("todos")
  const [activeActivity, setActiveActivity] = useState("todos")
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false)
  const [activityDropdownOpen, setActivityDropdownOpen] = useState(false)

  const statusOptions = useMemo(() => {
    const set = new Set()
    clients.forEach(client => {
      if (client.status) set.add(client.status)
    })
    return Array.from(set)
  }, [clients])

  const activityOptions = useMemo(() => {
    const set = new Set()
    clients.forEach(client => {
      const activity = client.meta?.atividade || client.meta?.activity || client.meta?.activityName
      if (activity) set.add(activity)
    })
    return Array.from(set)
  }, [clients])

  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      const statusMatch = activeStatus === "todos" || client.status === activeStatus
      const activityValue = client.meta?.atividade || client.meta?.activity || client.meta?.activityName || ""
      const activityMatch = activeActivity === "todos" || activityValue === activeActivity
      return statusMatch && activityMatch
    })
  }, [clients, activeStatus, activeActivity])


  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Clientes", link: "#" },
    ]
    setBreadcrumbItems("Clientes", breadcrumbItems)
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
                  Status: {activeStatus === "todos"
                    ? `Todos (${clients.length})`
                    : `${activeStatus} (${clients.filter(c => c.status === activeStatus).length})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveStatus("todos")}>
                    Todos ({clients.length})
                  </DropdownItem>
                  {statusOptions.length === 0 ? (
                    <DropdownItem disabled>Nenhum status disponível</DropdownItem>
                  ) : (
                    statusOptions.map(statusValue => (
                      <DropdownItem key={statusValue} onClick={() => setActiveStatus(statusValue)}>
                        {statusValue} ({clients.filter(c => c.status === statusValue).length})
                      </DropdownItem>
                    ))
                  )}
                </DropdownMenu>
              </Dropdown>

              <Dropdown isOpen={activityDropdownOpen} toggle={() => setActivityDropdownOpen(!activityDropdownOpen)}>
                <DropdownToggle
                  caret
                  color={activeActivity !== "todos" ? "primary" : "secondary"}
                  size="sm"
                >
                  Atividade: {activeActivity === "todos"
                    ? "Todas"
                    : `${activeActivity} (${clients.filter(c => {
                        const activityValue = c.meta?.atividade || c.meta?.activity || c.meta?.activityName || ""
                        return activityValue === activeActivity
                      }).length})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveActivity("todos")}>
                    Todas Atividades
                  </DropdownItem>
                  {activityOptions.length === 0 ? (
                    <DropdownItem disabled>
                      Nenhuma atividade vinculada
                    </DropdownItem>
                  ) : (
                    activityOptions.map(activity => (
                      <DropdownItem key={activity} onClick={() => setActiveActivity(activity)}>
                        {activity} ({clients.filter(c => {
                          const activityValue = c.meta?.atividade || c.meta?.activity || c.meta?.activityName || ""
                          return activityValue === activity
                        }).length})
                      </DropdownItem>
                    ))
                  )}
                </DropdownMenu>
              </Dropdown>
            </div>
            <Button color="primary" tag={Link} to="/clients/novo">
              Novo cliente
            </Button>
          </div>
        </CardBody>
      </Card>

      <Row>
        <Col>
          <Card>
            <CardBody>
              <div className="d-flex align-items-center justify-content-between">
                <CardTitle tag="h4" className="mb-0">Clientes cadastrados</CardTitle>
                <div className="d-flex align-items-center gap-3">
                  <span className="text-muted small">{filteredClients.length} cliente(s)</span>
                </div>
              </div>

              {error ? (
                <Alert color="danger" className="mb-0">
                  Não foi possível carregar os clientes. {error.message || "Tente novamente."}
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table className="align-middle mb-0" style={{ fontSize: "0.875rem" }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "30%" }}>Cliente</th>
                        <th style={{ width: "20%" }}>Atividade</th>
                        <th style={{ width: "20%" }}>Nascimento</th>
                        <th style={{ width: "15%" }}>Status</th>
                        <th style={{ width: "80px" }} className="text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="text-center py-4">
                            <Spinner size="sm" className="me-2" />
                            Carregando clientes...
                          </td>
                        </tr>
                      ) : filteredClients.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-4 text-muted">
                            Nenhum cliente encontrado para estes filtros.
                          </td>
                        </tr>
                      ) : (
                        filteredClients.map(client => {
                          const displayName = client.fullName || `${client.firstName || ""} ${client.lastName || ""}`.trim() || client.email || "Cliente"
                          const avatarUrl = client.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || "C")}\u0026background=0D8ABC\u0026color=fff`
                          const activityValue = client.meta?.atividade || client.meta?.activity || client.meta?.activityName || "—"
                          const birthDate = client.birthDate ? new Date(client.birthDate) : null

                          return (
                            <tr key={client.id}>
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <div className="avatar-sm flex-shrink-0">
                                    <img
                                      src={avatarUrl}
                                      alt={displayName}
                                      className="rounded-circle"
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                  </div>
                                  <div className="d-flex flex-column">
                                    <span className="fw-semibold">{displayName}</span>
                                    <small className="text-muted">{client.email}</small>
                                  </div>
                                </div>
                              </td>
                              <td>{activityValue}</td>
                              <td>{birthDate ? birthDate.toLocaleDateString('pt-BR') : '—'}</td>
                              <td>
                                <StatusBadge status={client.status} />
                              </td>
                              <td className="text-center">
                                <Button
                                  size="sm"
                                  color="link"
                                  className="text-decoration-none p-1"
                                  tag={Link}
                                  to={`/clients/profile/${client.id}`}
                                  aria-label="Ver perfil"
                                  title="Ver perfil"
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

ClientsList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(ClientsList)
