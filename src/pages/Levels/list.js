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

// Dados mockados de níveis
import mockLevels from "../../data/levelsData"

// Funções auxiliares
const getTypeLabel = (isDefault) => {
  return isDefault ? "Padrão" : "Secundária"
}

const getTypeClass = (isDefault) => {
  return isDefault ? "badge bg-primary" : "badge bg-info"
}

const LevelsList = ({ setBreadcrumbItems }) => {
  document.title = "Níveis | Painel Swim"

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeStatus, setActiveStatus] = useState("todos")
  const [activeType, setActiveType] = useState("padrao")
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false)

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, "Níveis")

  // Filtrar níveis baseado no status e tipo ativo
  const filteredLevels = mockLevels.filter(level => {
    const statusMatch = activeStatus === "todos" || level.status === activeStatus
    const typeMatch = activeType === "padrao" ? level.default : !level.default
    return statusMatch && typeMatch
  })

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen)
  const toggleTypeDropdown = () => setTypeDropdownOpen(!typeDropdownOpen)

  return (
    <React.Fragment>
      <Row className="mb-4">
        <Col>
          <Card>
            <CardBody>
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <CardTitle tag="h4" className="mb-0">Níveis Cadastrados</CardTitle>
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
                        Ativos ({mockLevels.filter(l => l.status === "ativo").length})
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveStatus("suspenso")}>
                        Suspensos ({mockLevels.filter(l => l.status === "suspenso").length})
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveStatus("inativo")}>
                        Inativos ({mockLevels.filter(l => l.status === "inativo").length})
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                  <Dropdown isOpen={typeDropdownOpen} toggle={toggleTypeDropdown}>
                    <DropdownToggle caret color="light" size="sm">
                      Tipo: {activeType === "padrao" ? "Padrão" : "Secundária"}
                    </DropdownToggle>
                    <DropdownMenu>
                      <DropdownItem onClick={() => setActiveType("padrao")}>
                        Padrão ({mockLevels.filter(l => l.default).length})
                      </DropdownItem>
                      <DropdownItem onClick={() => setActiveType("secundaria")}>
                        Secundária ({mockLevels.filter(l => !l.default).length})
                      </DropdownItem>
                    </DropdownMenu>
                  </Dropdown>
                </div>
                <Button color="primary" tag={Link} to="/levels/novo">
                  Novo Nível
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
                <CardTitle tag="h4" className="mb-0">Lista de Níveis</CardTitle>
                <div className="d-flex align-items-center gap-3">
                  <span className="text-muted small">{filteredLevels.length} nível(is)</span>
                </div>
              </div>

              {error ? (
                <Alert color="danger" className="mb-0">
                  Não foi possível carregar os níveis. {error}
                </Alert>
              ) : (
                <div className="table-responsive">
                  <Table className="align-middle mb-0" style={{ fontSize: "0.875rem" }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "25%" }}>Nível</th>
                        <th style={{ width: "25%" }}>Descrição</th>
                        <th style={{ width: "15%" }}>Tipo</th>
                        <th style={{ width: "15%" }}>Escala</th>
                        <th style={{ width: "10%" }}>Status</th>
                        <th style={{ width: "10%" }} className="text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="6" className="text-center py-4">
                            <Spinner size="sm" className="me-2" />
                            Carregando níveis...
                          </td>
                        </tr>
                      ) : filteredLevels.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="text-center py-4 text-muted">
                            Nenhum nível encontrado para estes filtros.
                          </td>
                        </tr>
                      ) : (
                        filteredLevels.map(level => (
                          <tr key={level.id}>
                            <td>
                              <div className="d-flex flex-column">
                                <span className="fw-semibold">{level.name}</span>
                                <small className="text-muted">
                                  {level.options.length} níveis: {level.options.slice(0, 3).join(", ")}
                                  {level.options.length > 3 && `... (+${level.options.length - 3})`}
                                </small>
                              </div>
                            </td>
                            <td>{level.description}</td>
                            <td>
                              <Badge color={getTypeClass(level.default).replace('badge bg-', '')}
                                     className={getTypeClass(level.default).includes('text-dark') ? "text-dark" : ""}>
                                {getTypeLabel(level.default)}
                              </Badge>
                            </td>
                            <td>
                              <div className="d-flex flex-column">
                                <small className="text-muted">
                                  Escala: {Math.min(...level.values || level.options.map((_, i) => i))} - {Math.max(...level.values || level.options.map((_, i) => i))}
                                </small>
                              </div>
                            </td>
                            <td>
                              <StatusBadge status={level.status} />
                            </td>
                            <td className="text-center">
                              <Button
                                size="sm"
                                color="link"
                                className="text-decoration-none p-1"
                                tag={Link}
                                to={`/levels/novo/${level.id}`}
                                aria-label="Editar nível"
                                title="Editar nível"
                                style={{ color: "#007bff" }}
                              >
                                <i className="mdi mdi-pencil-outline" style={{ fontSize: "16px" }} />
                              </Button>
                            </td>
                          </tr>
                        ))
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

LevelsList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(LevelsList)
