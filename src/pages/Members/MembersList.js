import React, { useEffect, useMemo, useState } from "react"
import { Alert, Button, Card, CardBody, Col, Row, Table } from "reactstrap"
import { Link } from "react-router-dom"

import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"
import { useToast } from "../../hooks/ui/useToast"
import { MembersProvider, useMembers } from "../../modules/members/members.context"
import { MEMBER_TABLE_COLUMNS, MEMBER_STATUS_LABELS } from "../../modules/members/members.types"

const MembersTable = () => {
  const { showSuccess, showError } = useToast()
  const {
    members,
    membersLoading,
    membersError,
    hasMore,
    loadMembers,
  } = useMembers()
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, memberId: null })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadMembers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLoadMore = () => {
    loadMembers(50, true)
  }

  const tableColumns = useMemo(() => MEMBER_TABLE_COLUMNS, [])

  const openDeleteModal = memberId => {
    setDeleteModal({ isOpen: true, memberId })
  }

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, memberId: null })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.memberId) return
    try {
      setDeleting(true)
      showSuccess("Operação de exclusão ainda não implementada.")
      closeDeleteModal()
    } catch (error) {
      showError(error?.message || "Não foi possível concluir a ação.")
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
                <Link to="/members/novo" className="btn btn-primary">
                  Adicionar
                </Link>
              </div>

              {membersError ? (
                <Alert color="danger" className="mb-4">
                  {membersError.message || "Não foi possível carregar os membros."}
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
                    {membersLoading ? (
                      <tr>
                        <td colSpan={tableColumns.length + 1} className="text-center py-4">
                          Carregando...
                        </td>
                      </tr>
                    ) : members.length === 0 ? (
                      <tr>
                        <td colSpan={tableColumns.length + 1} className="text-center py-4">
                          Nenhum membro encontrado.
                        </td>
                      </tr>
                    ) : (
                      members.map((member, index) => (
                        <tr key={member.id || member.slug || `member-${index}`}>
                          <td>
                            {member.photoUrl ? (
                              <img
                                src={member.photoUrl}
                                alt={member.fullName}
                                className="avatar-xs rounded-circle"
                              />
                            ) : (
                              <div className="avatar-xs rounded-circle bg-soft-primary text-primary d-flex align-items-center justify-content-center">
                                {member.fullName ? member.fullName.charAt(0).toUpperCase() : "?"}
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="fw-medium">{member.fullName || "—"}</div>
                          </td>
                          <td>{member.email || "—"}</td>
                          <td>{member.phone || "—"}</td>
                          <td>
                            <span className={`badge bg-${
                              member.status === 'active' ? 'success' :
                              member.status === 'inactive' ? 'secondary' :
                              member.status === 'blocked' ? 'warning' :
                              member.status === 'canceled' ? 'danger' :
                              'secondary'
                            }`}>
                              {MEMBER_STATUS_LABELS[member.status] || 'Indefinido'}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${
                              member.membershipStatus === 'active' ? 'success' :
                              member.membershipStatus === 'canceled' ? 'danger' :
                              member.membershipStatus === 'suspended' ? 'warning' :
                              member.membershipStatus === 'frozen' ? 'info' :
                              'secondary'
                            }`}>
                              {member.membershipStatus === 'active' ? 'Ativo' :
                               member.membershipStatus === 'canceled' ? 'Cancelado' :
                               member.membershipStatus === 'suspended' ? 'Suspenso' :
                               member.membershipStatus === 'frozen' ? 'Congelado' :
                               member.membershipStatus === 'pending' ? 'Pendente' :
                               'Indefinido'}
                            </span>
                          </td>
                          <td>{member.activity || "—"}</td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <Link
                                to={`/members/perfil/${member.id}`}
                                className="btn btn-primary btn-sm d-inline-flex align-items-center justify-content-center p-2"
                                title="Ver Perfil"
                              >
                                <i className="mdi mdi-eye" />
                              </Link>
                              <Link
                                to={`/members/editar/${member.id}`}
                                className="btn btn-success btn-sm d-inline-flex align-items-center justify-content-center p-2"
                                title="Editar"
                              >
                                <i className="mdi mdi-pencil" />
                              </Link>
                              <Button
                                color="danger"
                                size="sm"
                                className="d-inline-flex align-items-center justify-content-center p-2"
                                onClick={() => openDeleteModal(member.id)}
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

              {/* Botão Carregar Mais */}
              {hasMore && !membersLoading && (
                <div className="text-center mt-3">
                  <Button color="primary" outline onClick={handleLoadMore}>
                    Carregar mais
                  </Button>
                </div>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        title="Confirmar exclusão"
        message="Deseja realmente excluir este membro?"
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
        loading={deleting}
      />
    </>
  )
}

const MembersList = () => (
  <MembersProvider>
    <MembersTable />
  </MembersProvider>
)

export default MembersList
