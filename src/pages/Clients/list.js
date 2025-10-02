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
import { mockClients, getStatusLabel, getStatusClass } from "../../data/clientesData"

const ClientsList = ({ setBreadcrumbItems }) => {
  document.title = "Clientes | Painel Swim"

  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeStatus, setActiveStatus] = useState("todos")
  const [activeActivity, setActiveActivity] = useState("todos")
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false)
  const [activityDropdownOpen, setActivityDropdownOpen] = useState(false)

  // Simular loading inicial
  useEffect(() => {
    const loadClients = async () => {
      setLoading(true)
      try {
        // Simular delay de API
        await new Promise(resolve => setTimeout(resolve, 1000))
        setClients(mockClients)
      } catch (err) {
        setError("Erro ao carregar clientes")
      } finally {
        setLoading(false)
      }
    }

    loadClients()
  }, [])

  // Filtrar clientes por status e atividade
  const filteredClients = clients.filter(client => {
    const statusMatch = activeStatus === "todos" || client.status === activeStatus
    const activityMatch = activeActivity === "todos" || client.atividade === activeActivity
    return statusMatch && activityMatch
  })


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
                  Status: {activeStatus === "todos" ? `Todos (${clients.length})` :
                           activeStatus === "ativo" ? `Ativos (${clients.filter(c => c.status === "ativo").length})` :
                           activeStatus === "inativo" ? `Inativos (${clients.filter(c => c.status === "inativo").length})` :
                           `Pendentes (${clients.filter(c => c.status === "pendente").length})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveStatus("todos")}>
                    Todos ({clients.length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("ativo")}>
                    Ativos ({clients.filter(c => c.status === "ativo").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("inativo")}>
                    Inativos ({clients.filter(c => c.status === "inativo").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("pendente")}>
                    Pendentes ({clients.filter(c => c.status === "pendente").length})
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>

              <Dropdown isOpen={activityDropdownOpen} toggle={() => setActivityDropdownOpen(!activityDropdownOpen)}>
                <DropdownToggle
                  caret
                  color={activeActivity !== "todos" ? "primary" : "secondary"}
                  size="sm"
                >
                  Atividade: {activeActivity === "todos" ? "Todas" :
                             activeActivity === "Estágio 1" ? `Estágio 1 (${clients.filter(c => c.atividade === "Estágio 1").length})` :
                             `Estágio 2 (${clients.filter(c => c.atividade === "Estágio 2").length})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveActivity("todos")}>
                    Todas Atividades
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveActivity("Estágio 1")}>
                    Estágio 1 ({clients.filter(c => c.atividade === "Estágio 1").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveActivity("Estágio 2")}>
                    Estágio 2 ({clients.filter(c => c.atividade === "Estágio 2").length})
                  </DropdownItem>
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
                  Não foi possível carregar os clientes. {error}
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
                          const displayName = `${client.nome} ${client.sobrenome}`
                          const avatarUrl = `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face&auto=format&q=80&random=${client.id}`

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
                              <td>{client.atividade}</td>
                              <td>{new Date(client.dataNascimento).toLocaleDateString('pt-BR')}</td>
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
