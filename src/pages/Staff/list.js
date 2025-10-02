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
import { mockStaff, getStatusLabel, getStatusClass } from "../../data/staffData"

const StaffList = ({ setBreadcrumbItems }) => {
  document.title = "Funcionários | Painel Swim"

  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeStatus, setActiveStatus] = useState("todos")
  const [activeRole, setActiveRole] = useState("todos")
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false)
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false)

  // Simular loading inicial
  useEffect(() => {
    const loadStaff = async () => {
      setLoading(true)
      try {
        // Simular delay de API
        await new Promise(resolve => setTimeout(resolve, 1000))
        setStaff(mockStaff)
      } catch (err) {
        setError("Erro ao carregar funcionários")
      } finally {
        setLoading(false)
      }
    }

    loadStaff()
  }, [])

  // Filtrar funcionários por status e cargo
  const filteredStaff = staff.filter(member => {
    const statusMatch = activeStatus === "todos" || member.status === activeStatus
    const roleMatch = activeRole === "todos" || member.cargo === activeRole
    return statusMatch && roleMatch
  })


  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Funcionários", link: "#" },
    ]
    setBreadcrumbItems("Funcionários", breadcrumbItems)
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
                  Status: {activeStatus === "todos" ? `Todos (${staff.length})` :
                           activeStatus === "ativo" ? `Ativos (${staff.filter(c => c.status === "ativo").length})` :
                           activeStatus === "inativo" ? `Inativos (${staff.filter(c => c.status === "inativo").length})` :
                           `Pendentes (${staff.filter(c => c.status === "pendente").length})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveStatus("todos")}>
                    Todos ({staff.length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("ativo")}>
                    Ativos ({staff.filter(c => c.status === "ativo").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("inativo")}>
                    Inativos ({staff.filter(c => c.status === "inativo").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus("pendente")}>
                    Pendentes ({staff.filter(c => c.status === "pendente").length})
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>

              <Dropdown isOpen={roleDropdownOpen} toggle={() => setRoleDropdownOpen(!roleDropdownOpen)}>
                <DropdownToggle
                  caret
                  color={activeRole !== "todos" ? "primary" : "secondary"}
                  size="sm"
                >
                  Cargo: {activeRole === "todos" ? "Todos" :
                         activeRole === "Professor" ? `Professores (${staff.filter(c => c.cargo === "Professor").length})` :
                         activeRole === "Coordenador" ? `Coordenadores (${staff.filter(c => c.cargo === "Coordenador").length})` :
                         activeRole === "Recepcionista" ? `Recepcionistas (${staff.filter(c => c.cargo === "Recepcionista").length})` :
                         activeRole === "Administrador" ? `Administradores (${staff.filter(c => c.cargo === "Administrador").length})` :
                         `Estagiários (${staff.filter(c => c.cargo === "Estagiario").length})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveRole("todos")}>
                    Todos os Cargos
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole("Professor")}>
                    Professores ({staff.filter(c => c.cargo === "Professor").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole("Coordenador")}>
                    Coordenadores ({staff.filter(c => c.cargo === "Coordenador").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole("Recepcionista")}>
                    Recepcionistas ({staff.filter(c => c.cargo === "Recepcionista").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole("Administrador")}>
                    Administradores ({staff.filter(c => c.cargo === "Administrador").length})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole("Estagiario")}>
                    Estagiários ({staff.filter(c => c.cargo === "Estagiario").length})
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
            <Button color="primary" tag={Link} to="/staff/novo">
              Novo funcionário
            </Button>
          </div>
        </CardBody>
      </Card>

      <Row>
        <Col>
          <Card>
            <CardBody>
              <div className="d-flex align-items-center justify-content-between">
                <CardTitle tag="h4" className="mb-0">Funcionários cadastrados</CardTitle>
                <div className="d-flex align-items-center gap-3">
                  <span className="text-muted small">{filteredStaff.length} funcionário(s)</span>
                </div>
              </div>

              {error ? (
                <Alert color="danger" className="mb-0">
                  Não foi possível carregar os funcionários. {error}
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table className="align-middle mb-0" style={{ fontSize: "0.875rem" }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "30%" }}>Funcionário</th>
                        <th style={{ width: "20%" }}>Cargo</th>
                        <th style={{ width: "20%" }}>Admissão</th>
                        <th style={{ width: "15%" }}>Status</th>
                        <th style={{ width: "80px" }} className="text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="text-center py-4">
                            <Spinner size="sm" className="me-2" />
                            Carregando funcionários...
                          </td>
                        </tr>
                      ) : filteredStaff.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-4 text-muted">
                            Nenhum funcionário encontrado para estes filtros.
                          </td>
                        </tr>
                      ) : (
                        filteredStaff.map(member => {
                          const displayName = `${member.nome} ${member.sobrenome}`
                          const avatarUrl = `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face&auto=format&q=80&random=${member.id}`

                          return (
                            <tr key={member.id}>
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
                                    <small className="text-muted">{member.email}</small>
                                  </div>
                                </div>
                              </td>
                              <td>{member.cargo}</td>
                              <td>{new Date(member.dataAdmissao).toLocaleDateString('pt-BR')}</td>
                              <td>
                                <StatusBadge status={member.status} />
                              </td>
                              <td className="text-center">
                                <Button
                                  size="sm"
                                  color="link"
                                  className="text-decoration-none p-1"
                                  tag={Link}
                                  to={`/staff/profile/${member.id}`}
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

StaffList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(StaffList)
