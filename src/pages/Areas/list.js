import React, { useState, useEffect, useMemo } from "react"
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
import { useAreas } from "../../contexts"

const AreasList = ({ setBreadcrumbItems }) => {
  document.title = "Áreas | Painel Swim"

  const [activeStatus, setActiveStatus] = useState("todos")
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const { areas, loading, error } = useAreas()

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, "Áreas")

  const statusCounts = useMemo(() => (
    areas.reduce((acc, area) => {
      const key = area.status || "indefinido"
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
  ), [areas])

  const filteredAreas = useMemo(() => {
    if (activeStatus === "todos") return areas
    return areas.filter(area => area.status === activeStatus)
  }, [areas, activeStatus])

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
                        Ativos ({statusCounts["ativo"] || 0})
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveStatus("suspenso")}>
                        Suspensos ({statusCounts["suspenso"] || 0})
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveStatus("inativo")}>
                        Inativos ({statusCounts["inativo"] || 0})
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
                  Não foi possível carregar as áreas. {error.message || "Tente novamente."}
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
                          const length = Number.isFinite(area.length) ? area.length : Number(area.meta?.length || area.meta?.comprimento || 0)
                          const width = Number.isFinite(area.width) ? area.width : Number(area.meta?.width || area.meta?.largura || 0)
                          const dimensoes = length && width ? `${length}m x ${width}m` : "—"
                          const photoUrl = area.photoUrl || area.meta?.foto || area.meta?.photoUrl || ""
                          return (
                            <tr key={area.id}>
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <div className="avatar-sm flex-shrink-0">
                                    <img
                                      src={photoUrl || "https://via.placeholder.com/60x60?text=Área"}
                                      alt={area.name || area.meta?.nome || "Área"}
                                      className="rounded-circle"
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                  </div>
                                  <div className="d-flex flex-column">
                                    <span className="fw-semibold">{area.name || area.meta?.nome || "Área sem nome"}</span>
                                    <small className="text-muted">{area.description || area.meta?.descricao || ""}</small>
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
