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
  Table,
  Badge,
  Button,
  Spinner,
  Alert,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem
} from "reactstrap"
import { setBreadcrumbItems } from "../../store/actions"
import { useBreadcrumbs } from "../../hooks"
import StatusBadge from "../../components/StatusBadge"

// Dados mockados de áreas
import mockAreas from "../../data/areasData"

const AreasList = ({ setBreadcrumbItems }) => {
  document.title = "Áreas | Painel Swim"

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeStatus, setActiveStatus] = useState("todos")
  const [dropdownOpen, setDropdownOpen] = useState(false)

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, "Áreas")

  // Filtrar áreas baseado no status ativo
  const filteredAreas = activeStatus === "todos"
    ? mockAreas
    : mockAreas.filter(area => area.status === activeStatus)

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen)

  return (
    <React.Fragment>
      <Row className="mb-4">
        <Col>
          <Card>
            <CardBody>
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <CardTitle tag="h4" className="mb-0">Áreas Cadastradas</CardTitle>
                  <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown}>
                    <DropdownToggle caret color="light" size="sm">
                      Status: {activeStatus === "todos" ? "Todos" :
                        activeStatus === "ativo" ? "Ativo" :
                        activeStatus === "suspenso" ? "Suspenso" :
                        activeStatus === "inativo" ? "Inativo" : activeStatus}
                    </DropdownToggle>
                    <DropdownMenu>
                      <DropdownItem onClick={() => setActiveStatus("todos")}>
                        Todos os Status
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveStatus("ativo")}>
                        Ativos ({mockAreas.filter(a => a.status === "ativo").length})
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveStatus("suspenso")}>
                        Suspensos ({mockAreas.filter(a => a.status === "suspenso").length})
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveStatus("inativo")}>
                        Inativos ({mockAreas.filter(a => a.status === "inativo").length})
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </div>
                <Button color="primary" tag={Link} to="/areas/nova">
                  Nova Área
                </Button>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <CardBody>
              <div className="d-flex align-items-center justify-content-between">
                <CardTitle tag="h4" className="mb-0">Lista de Áreas</CardTitle>
                <div className="d-flex align-items-center gap-3">
                  <span className="text-muted small">{filteredAreas.length} área(s)</span>
                </div>
              </div>

              {error ? (
                <Alert color="danger" className="mb-0">
                  Não foi possível carregar as áreas. {error}
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table className="align-middle mb-0" style={{ fontSize: "0.875rem" }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "30%" }}>Área</th>
                        <th style={{ width: "20%" }}>Dimensões</th>
                        <th style={{ width: "20%" }}>Status</th>
                        <th style={{ width: "80px" }} className="text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="4" className="text-center py-4">
                            <Spinner size="sm" className="me-2" />
                            Carregando áreas...
                          </td>
                        </tr>
                      ) : filteredAreas.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center py-4 text-muted">
                            Nenhuma área encontrada para estes filtros.
                          </td>
                        </tr>
                      ) : (
                        filteredAreas.map(area => {
                          const dimensoes = `${area.comprimento}m x ${area.largura}m`
                          return (
                            <tr key={area.id}>
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <div className="avatar-sm flex-shrink-0">
                                    <img
                                      src={`${area.foto}&random=${area.id}`}
                                      alt={area.nome}
                                      className="rounded-circle"
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                  </div>
                                  <div className="d-flex flex-column">
                                    <span className="fw-semibold">{area.nome}</span>
                                    <small className="text-muted">{area.descricao}</small>
                                  </div>
                                </div>
                              </td>
                              <td>{dimensoes}</td>
                              <td>
                                <StatusBadge status={area.status} />
                              </td>
                              <td className="text-center">
                                <Button
                                  size="sm"
                                  color="link"
                                  className="text-decoration-none p-1"
                                  tag={Link}
                                  to={`/areas/nova/${area.id}`}
                                  aria-label="Editar área"
                                  title="Editar área"
                                  style={{ color: "#007bff" }}
                                >
                                  <i className="mdi mdi-pencil-outline" style={{ fontSize: "16px" }} />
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

AreasList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(AreasList)