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
import { useStaff } from "../../contexts"
import { StaffRole, StaffStatus } from "../../modules/staff"

const StaffList = ({ setBreadcrumbItems }) => {
  document.title = "Funcionários | Painel Swim"

  const { staff, loading, error, deleteStaff } = useStaff()
  const [activeStatus, setActiveStatus] = useState("todos")
  const [activeRole, setActiveRole] = useState("todos")
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false)
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const filteredStaff = useMemo(() =>
    staff.filter(member => {
      const statusMatch = activeStatus === "todos" || member.status === activeStatus
      const roleMatch = activeRole === "todos" || member.role === activeRole
      return statusMatch && roleMatch
    })
  , [staff, activeStatus, activeRole])

  const countBy = (predicate) => staff.filter(predicate).length

  const handleAskDelete = (member) => {
    setSelectedStaff(member)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedStaff?.id) return
    try {
      setDeleting(true)
      await deleteStaff(selectedStaff.id)
      handleCloseModal()
    } catch (err) {
      console.error(err)
    } finally {
      setDeleting(false)
    }
  }

  const handleCloseModal = () => {
    setShowDeleteModal(false)
    setSelectedStaff(null)
  }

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
            <div className="d-flex gap-2 flex-wrap">
              <Dropdown isOpen={statusDropdownOpen} toggle={() => setStatusDropdownOpen(!statusDropdownOpen)}>
                <DropdownToggle
                  caret
                  color={activeStatus !== "todos" ? "primary" : "secondary"}
                  size="sm"
                >
                  Status: {activeStatus === "todos" ? `Todos (${staff.length})` :
                           activeStatus === StaffStatus.ACTIVE ? `Ativos (${countBy(c => c.status === StaffStatus.ACTIVE)})` :
                           activeStatus === StaffStatus.INACTIVE ? `Inativos (${countBy(c => c.status === StaffStatus.INACTIVE)})` :
                           `Pendentes (${countBy(c => c.status === StaffStatus.PENDING)})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveStatus("todos")}>Todos ({staff.length})</DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus(StaffStatus.ACTIVE)}>
                    Ativos ({countBy(c => c.status === StaffStatus.ACTIVE)})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus(StaffStatus.INACTIVE)}>
                    Inativos ({countBy(c => c.status === StaffStatus.INACTIVE)})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveStatus(StaffStatus.PENDING)}>
                    Pendentes ({countBy(c => c.status === StaffStatus.PENDING)})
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
                         activeRole === StaffRole.TEACHER ? `Professores (${countBy(c => c.role === StaffRole.TEACHER)})` :
                         activeRole === StaffRole.COORDINATOR ? `Coordenadores (${countBy(c => c.role === StaffRole.COORDINATOR)})` :
                         activeRole === StaffRole.RECEPTIONIST ? `Recepcionistas (${countBy(c => c.role === StaffRole.RECEPTIONIST)})` :
                         activeRole === StaffRole.ADMIN ? `Administradores (${countBy(c => c.role === StaffRole.ADMIN)})` :
                         `Estagiários (${countBy(c => c.role === StaffRole.INTERN)})`}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setActiveRole("todos")}>Todos os Cargos</DropdownItem>
                  <DropdownItem onClick={() => setActiveRole(StaffRole.TEACHER)}>
                    Professores ({countBy(c => c.role === StaffRole.TEACHER)})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole(StaffRole.COORDINATOR)}>
                    Coordenadores ({countBy(c => c.role === StaffRole.COORDINATOR)})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole(StaffRole.RECEPTIONIST)}>
                    Recepcionistas ({countBy(c => c.role === StaffRole.RECEPTIONIST)})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole(StaffRole.ADMIN)}>
                    Administradores ({countBy(c => c.role === StaffRole.ADMIN)})
                  </DropdownItem>
                  <DropdownItem onClick={() => setActiveRole(StaffRole.INTERN)}>
                    Estagiários ({countBy(c => c.role === StaffRole.INTERN)})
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
                  Não foi possível carregar os funcionários. {error?.message || String(error)}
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
                        <th style={{ width: "120px" }} className="text-center">Ações</th>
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
                          const displayName = `${member.firstName || ""} ${member.lastName || ""}`.trim()
                          const avatarUrl = member.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || member.email || "Funcionário")}&background=0D8ABC&color=fff`

                          return (
                            <tr key={member.id}>
                              <td>
                                <div className="d-flex align-items-center gap-3">
                                  <div className="avatar-sm flex-shrink-0">
                                    <img
                                      src={avatarUrl}
                                      alt={displayName || member.email}
                                      className="rounded-circle"
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                  </div>
                                  <div className="d-flex flex-column">
                                    <span className="fw-semibold">{displayName || member.email}</span>
                                    <small className="text-muted">{member.email}</small>
                                  </div>
                                </div>
                              </td>
                              <td>{member.role || "-"}</td>
                              <td>{member.hireDate ? member.hireDate.toLocaleDateString("pt-BR") : "-"}</td>
                              <td>
                                <StatusBadge status={member.status} />
                              </td>
                              <td className="text-center">
                                <div className="d-inline-flex gap-2">
                                  <Button
                                    size="sm"
                                    color="link"
                                    className="text-decoration-none p-1"
                                    tag={Link}
                                    to={`/staff/novo/${member.id}`}
                                    aria-label="Editar funcionário"
                                    title="Editar funcionário"
                                    style={{ color: "#007bff" }}
                                  >
                                    <i className="mdi mdi-pencil-outline" style={{ fontSize: "16px" }} />
                                  </Button>
                                  <Button
                                    size="sm"
                                    color="link"
                                    className="text-decoration-none p-1 text-danger"
                                    onClick={() => handleAskDelete(member)}
                                    aria-label="Excluir funcionário"
                                    title="Excluir funcionário"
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
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseModal}
        isLoading={deleting}
        title="Remover funcionário"
        description={selectedStaff ? (
          <span>
            Tem certeza que deseja remover <strong>{selectedStaff.firstName} {selectedStaff.lastName}</strong>? Esta ação não pode ser desfeita.
          </span>
        ) : null}
      />
    </React.Fragment>
  )
}

StaffList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(StaffList)
