import React, { useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { Link } from "react-router-dom"
import {
  Card,
  CardBody,
  Table,
  Spinner,
  Alert,
  Button,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
  UncontrolledDropdown,
  Badge,
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import { useTasks } from "../../contexts"
import {
  TASK_PRIORITY_BADGES,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TASK_STATUS_BADGES,
} from "../../modules/tasks"
import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"

const TasksList = ({ setBreadcrumbItems }) => {
  document.title = "Tarefas | Painel Swim"

  const { tasks, loading, error, deleteTask, updateTask } = useTasks()
  const [statusFilter, setStatusFilter] = useState("todos")
  const [priorityFilter, setPriorityFilter] = useState("todos")
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false)
  const [priorityDropdownOpen, setPriorityDropdownOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(false)

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Tarefas", link: "/tasks" },
    ]
    setBreadcrumbItems("Tarefas", breadcrumbItems)
  }, [setBreadcrumbItems])

  const filteredTasks = useMemo(() => (
    tasks.filter((task) => {
      const matchesStatus = statusFilter === "todos" || task.status === statusFilter
      const matchesPriority = priorityFilter === "todos" || task.priority === priorityFilter
      return matchesStatus && matchesPriority
    })
  ), [statusFilter, priorityFilter, tasks])

  const groupedTasks = useMemo(() => (
    filteredTasks.reduce((acc, task) => {
      const date = task.updatedAt || task.createdAt || null
      let group = "Sem data"
      if (date instanceof Date) {
        const today = new Date()
        const diff = Math.floor((today - date) / (1000 * 60 * 60 * 24))
        if (diff === 0) group = "Hoje"
        else if (diff === 1) group = "Ontem"
        else if (diff < 7) group = "Esta semana"
        else group = date.toLocaleDateString("pt-BR")
      }
      if (!acc[group]) acc[group] = []
      acc[group].push(task)
      return acc
    }, {})
  ), [filteredTasks])

  const handleAskDelete = (task) => {
    setSelectedTask(task)
    setShowDeleteModal(true)
  }

  const handleCloseModal = () => {
    setShowDeleteModal(false)
    setSelectedTask(null)
  }

  const handleConfirmDelete = async () => {
    if (!selectedTask?.id) return
    try {
      setDeleting(true)
      await deleteTask(selectedTask.id)
      handleCloseModal()
    } catch (err) {
      console.error("deleteTask", err)
    } finally {
      setDeleting(false)
    }
  }

  const handleChangeStatus = async (task, status) => {
    try {
      setStatusUpdating(true)
      await updateTask(task.id, { ...task, status })
    } catch (err) {
      console.error("updateTask", err)
    } finally {
      setStatusUpdating(false)
    }
  }

  return (
    <React.Fragment>
      <Card className="mb-4">
        <CardBody>
          <div className="d-flex justify-content-between align-items-center gap-3 flex-column flex-lg-row">
            <div className="d-flex flex-wrap gap-2">
              <Dropdown isOpen={statusDropdownOpen} toggle={() => setStatusDropdownOpen(!statusDropdownOpen)}>
                <DropdownToggle
                  caret
                  size="sm"
                  color={statusFilter !== "todos" ? "primary" : "secondary"}
                >
                  Status: {statusFilter === "todos"
                    ? "Todos"
                    : TASK_STATUS_LABELS[statusFilter] || statusFilter}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setStatusFilter("todos")}>
                    Todos
                  </DropdownItem>
                  {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
                    <DropdownItem key={value} onClick={() => setStatusFilter(value)}>
                      {label}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>

              <Dropdown isOpen={priorityDropdownOpen} toggle={() => setPriorityDropdownOpen(!priorityDropdownOpen)}>
                <DropdownToggle
                  caret
                  size="sm"
                  color={priorityFilter !== "todos" ? "primary" : "secondary"}
                >
                  Prioridade: {priorityFilter === "todos"
                    ? "Todas"
                    : TASK_PRIORITY_LABELS[priorityFilter] || priorityFilter}
                </DropdownToggle>
                <DropdownMenu>
                  <DropdownItem onClick={() => setPriorityFilter("todos")}>Todas</DropdownItem>
                  {Object.entries(TASK_PRIORITY_LABELS).map(([value, label]) => (
                    <DropdownItem key={value} onClick={() => setPriorityFilter(value)}>
                      {label}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            </div>

            <div className="d-flex flex-wrap gap-2 align-items-center">
              <Button color="primary" tag={Link} to="/tasks/novo">
                Nova tarefa
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {error ? (
        <Alert color="danger" fade={false}>
          Não foi possível carregar as tarefas. {error.message || "Tente novamente."}
        </Alert>
      ) : (
        Object.keys(groupedTasks).length === 0 ? (
          <Card>
            <CardBody className="text-center text-muted py-5">
              {loading ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Carregando tarefas...
                </>
              ) : (
                <>Nenhuma tarefa encontrada.</>
              )}
            </CardBody>
          </Card>
        ) : (
          Object.entries(groupedTasks).map(([group, tasksGroup]) => (
            <Card className="mb-4" key={group}>
              <CardBody>
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "5%" }}>#</th>
                        <th style={{ width: "35%" }}>Tarefa</th>
                        <th style={{ width: "12%" }}>Prioridade</th>
                        <th style={{ width: "18%" }}>Responsável</th>
                        <th style={{ width: "10%" }}>Status</th>
                        <th style={{ width: "10%" }}>Atualização</th>
                        <th style={{ width: "7%" }}>Anexos</th>
                        <th style={{ width: "3%" }} className="text-end">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasksGroup.map((task, index) => {
                        const taskAvatar = task.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(task.title || "Tarefa")}&background=random&color=fff&size=128`
                        const responsibleAvatar = task.responsibleAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(task.responsibleName || "Responsável")}&background=random&color=fff&size=64`
                        return (
                          <tr key={task.id}>
                            <td className="fw-semibold">#{index + 1}</td>
                            <td>
                              <div className="d-flex align-items-center gap-3">
                                <div className="avatar-sm flex-shrink-0">
                                  <img
                                    src={taskAvatar}
                                    alt={task.title || "Tarefa"}
                                    className="rounded-circle"
                                    style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }}
                                  />
                                </div>
                                <div className="d-flex flex-column">
                                  <span className="fw-semibold">{task.title || "Tarefa"}</span>
                                  {task.notes ? (
                                    <small className="text-muted">{task.notes}</small>
                                  ) : null}
                                </div>
                              </div>
                            </td>
                            <td>
                              <Badge color={TASK_PRIORITY_BADGES[task.priority] || "secondary"} className="px-3">
                                {TASK_PRIORITY_LABELS[task.priority] || task.priority}
                              </Badge>
                            </td>
                            <td>
                              {task.responsibleId ? (
                                <div className="d-flex align-items-center gap-2">
                                  <div className="avatar-xs flex-shrink-0">
                                    <img
                                      src={responsibleAvatar}
                                      alt={task.responsibleName || "Responsável"}
                                      className="rounded-circle"
                                      style={{ width: "32px", height: "32px", objectFit: "cover", borderRadius: "50%" }}
                                    />
                                  </div>
                                  <div className="d-flex flex-column">
                                    <span className="fw-semibold">{task.responsibleName || "Responsável"}</span>
                                    {task.responsibleRole ? (
                                      <small className="text-muted">{task.responsibleRole}</small>
                                    ) : null}
                                  </div>
                                </div>
                              ) : (
                                <small className="text-muted">Não atribuído</small>
                              )}
                            </td>
                            <td>
                              <Badge color={TASK_STATUS_BADGES[task.status] || "secondary"} className="px-3">
                                {TASK_STATUS_LABELS[task.status] || task.status}
                              </Badge>
                            </td>
                            <td>{task.updatedAt ? task.updatedAt.toLocaleDateString("pt-BR") : "—"}</td>
                            <td>
                              <div className="d-flex align-items-center gap-2 justify-content-center">
                                {task.imageUrl ? (
                                  <a
                                    href={task.imageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-decoration-none"
                                    title="Visualizar imagem"
                                  >
                                    <i className="mdi mdi-image text-primary" />
                                  </a>
                                ) : null}
                                {task.documentUrl ? (
                                  <a
                                    href={task.documentUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-decoration-none"
                                    title={task.documentName || "Abrir documento"}
                                  >
                                    <i className="mdi mdi-file-document text-secondary" />
                                  </a>
                                ) : null}
                                {!task.imageUrl && !task.documentUrl ? (
                                  <small className="text-muted">—</small>
                                ) : null}
                              </div>
                            </td>
                            <td className="text-end">
                              <UncontrolledDropdown>
                                <DropdownToggle tag="button" className="btn btn-link text-muted p-0">
                                  <i className="mdi mdi-dots-vertical" />
                                </DropdownToggle>
                                <DropdownMenu end>
                                  <DropdownItem tag={Link} to={`/tasks/novo/${task.id}`}>
                                    Editar tarefa
                                  </DropdownItem>
                                  <DropdownItem onClick={() => handleChangeStatus(task, "completed")} disabled={statusUpdating}>
                                    Marcar como concluída
                                  </DropdownItem>
                                  <DropdownItem onClick={() => handleChangeStatus(task, "open")} disabled={statusUpdating}>
                                    Reabrir tarefa
                                  </DropdownItem>
                                  <DropdownItem divider />
                                  <DropdownItem className="text-danger" onClick={() => handleAskDelete(task)}>
                                    Remover
                                  </DropdownItem>
                                </DropdownMenu>
                              </UncontrolledDropdown>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </Table>
                </div>
              </CardBody>
            </Card>
          ))
        )
      )}

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        title="Remover tarefa"
        description={`Deseja remover a tarefa "${selectedTask?.title}"? Esta ação não pode ser desfeita.`}
        toggle={handleCloseModal}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseModal}
        isLoading={deleting}
      />
    </React.Fragment>
  )
}

TasksList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(TasksList)
