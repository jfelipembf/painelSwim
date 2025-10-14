import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Alert, Button, Card, CardBody, Col, Row, Table } from "reactstrap"
import { Link } from "react-router-dom"

import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"
import { EMPLOYEE_TABLE_COLUMNS } from "../../modules/employees/employees.types"
import {
  EmployeesProvider,
  useEmployees,
} from "../../modules/employees/employees.context"

const EmployeesTable = () => {
  const {
    employees,
    listLoading,
    employeesLoaded,
    loadEmployees,
    deleteEmployee,
    error,
    resetError,
  } = useEmployees()
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, employeeId: null })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!employeesLoaded) {
      loadEmployees()
    }
    return () => {
      resetError()
    }
  }, [employeesLoaded, loadEmployees, resetError])

  const tableColumns = useMemo(() => EMPLOYEE_TABLE_COLUMNS, [])
  const activeEmployees = useMemo(
    () => employees.filter(employee => employee.active),
    [employees]
  )

  const openDeleteModal = employeeId => {
    setDeleteModal({ isOpen: true, employeeId })
  }

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, employeeId: null })
  }

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteModal.employeeId) return

    try {
      setDeleting(true)
      await deleteEmployee(deleteModal.employeeId)
      closeDeleteModal()
    } catch (err) {
      console.error("Erro ao remover funcionário", err)
    } finally {
      setDeleting(false)
    }
  }, [deleteEmployee, deleteModal.employeeId])

  return (
    <>
      <Row>
        <Col lg={12}>
          <Card className="mb-4">
            <CardBody>
              <div className="d-flex justify-content-end mb-3">
                <Link to="/employees/novo" className="btn btn-primary">
                  Adicionar
                </Link>
              </div>

              {error ? (
                <Alert color="danger" className="mb-4">
                  {error.message || "Não foi possível carregar os funcionários."}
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
                    {listLoading ? (
                      <tr>
                        <td colSpan={tableColumns.length + 1} className="text-center py-4">
                          Carregando...
                        </td>
                      </tr>
                    ) : activeEmployees.length === 0 ? (
                      <tr>
                        <td colSpan={tableColumns.length + 1} className="text-center py-4">
                          Nenhum funcionário cadastrado.
                        </td>
                      </tr>
                    ) : (
                      activeEmployees.map(employee => (
                        <tr key={employee.id}>
                          <td>
                            {employee.photoUrl ? (
                              <img
                                src={employee.photoUrl}
                                alt={employee.fullName}
                                className="avatar-xs rounded-circle"
                              />
                            ) : (
                              <div className="avatar-xs rounded-circle bg-soft-primary text-primary d-flex align-items-center justify-content-center">
                                {employee.fullName ? employee.fullName.charAt(0).toUpperCase() : "?"}
                              </div>
                            )}
                          </td>
                          <td>{employee.fullName}</td>
                          <td>{employee.email}</td>
                          <td>{typeof employee.role === 'string' ? employee.role : employee.role?.name || "—"}</td>
                          <td>
                            <span className={`badge bg-${employee.active ? "success" : "secondary"}`}>
                              {employee.status}
                            </span>
                          </td>
                          <td>{employee.cellphone || "—"}</td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <Link
                                to={`/employees/${employee.id}`}
                                className="btn btn-primary btn-sm d-inline-flex align-items-center justify-content-center p-2"
                                title="Ver"
                              >
                                <i className="mdi mdi-eye" />
                              </Link>
                              <Link
                                to={`/employees/${employee.id}/editar`}
                                className="btn btn-success btn-sm d-inline-flex align-items-center justify-content-center p-2"
                                title="Editar"
                              >
                                <i className="mdi mdi-pencil" />
                              </Link>
                              <Button
                                color="danger"
                                size="sm"
                                className="d-inline-flex align-items-center justify-content-center p-2"
                                onClick={() => openDeleteModal(employee.id)}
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
            </CardBody>
          </Card>
        </Col>
      </Row>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        title="Confirmar exclusão"
        message="Deseja realmente excluir este funcionário?"
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
        loading={deleting}
      />
    </>
  )
}

const EmployeesList = () => (
  <EmployeesProvider>
    <EmployeesTable />
  </EmployeesProvider>
)

export default EmployeesList
