import React, { useMemo, useState } from "react"
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Form,
  FormFeedback,
  FormGroup,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
} from "reactstrap"

const STATUS_DETAILS = {
  novo: { label: "Novo", color: "info" },
  concluido: { label: "Concluído", color: "success" },
  atrasado: { label: "Atrasado", color: "danger" },
  importante: { label: "Importante", color: "warning" },
}

const TaskStatusBadge = ({ status }) => {
  const { label, color } = STATUS_DETAILS[status] || {
    label: status,
    color: "secondary",
  }

  return <Badge className={`badge-soft-${color} text-uppercase`}>{label}</Badge>
}

const buildAvatar = (assignee, image) => {
  if (image) return image
  const encoded = encodeURIComponent(assignee || "Task")
  return `https://ui-avatars.com/api/?name=${encoded}&background=0D8ABC&color=fff`
}

const formatDate = (value) => {
  if (!value) return "--"
  try {
    return new Intl.DateTimeFormat("pt-BR").format(new Date(value))
  } catch (error) {
    return value
  }
}

const Tasks = () => {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Atualizar grade de aulas",
      assignee: "Ana Souza",
      status: "novo",
      image: "",
      completed: false,
      createdAt: "2025-09-25",
      completedAt: "",
    },
    {
      id: 2,
      title: "Revisar pedidos de matrícula",
      assignee: "Felipe Macedo",
      status: "importante",
      image: "",
      completed: false,
      createdAt: "2025-09-28",
      completedAt: "",
    },
    {
      id: 3,
      title: "Enviar relatório mensal",
      assignee: "Laura Martins",
      status: "atrasado",
      image: "",
      completed: false,
      createdAt: "2025-09-15",
      completedAt: "",
    },
  ])

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    assignee: "",
    image: "",
    status: "novo",
    createdAt: new Date().toISOString().slice(0, 10),
    completedAt: "",
  })
  const [formErrors, setFormErrors] = useState({})

  const statusOptions = useMemo(
    () =>
      Object.entries(STATUS_DETAILS).map(([value, detail]) => ({
        value,
        label: detail.label,
      })),
    []
  )

  const toggleModal = () => {
    setIsModalOpen((prev) => !prev)
    setFormErrors({})
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const errors = {}
    if (!formData.title.trim()) errors.title = "Informe a tarefa"
    if (!formData.assignee.trim()) errors.assignee = "Informe o responsável"
    if (!formData.createdAt) errors.createdAt = "Informe a data de criação"

    const isCompleted = formData.status === "concluido"
    if (isCompleted && !formData.completedAt)
      errors.completedAt = "Informe a data de conclusão"

    setFormErrors(errors)
    if (Object.keys(errors).length) return

    const isCompletedStatus = formData.status === "concluido"

    const newTask = {
      id: Date.now(),
      title: formData.title.trim(),
      assignee: formData.assignee.trim(),
      image: formData.image.trim(),
      status: formData.status,
      completed: isCompletedStatus,
      createdAt: formData.createdAt,
      completedAt: isCompletedStatus ? formData.completedAt : "",
    }

    setTasks((prev) => [newTask, ...prev])
    setFormData({
      title: "",
      assignee: "",
      image: "",
      status: "novo",
      createdAt: new Date().toISOString().slice(0, 10),
      completedAt: "",
    })
    toggleModal()
  }

  const toggleTaskCompletion = (taskId) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
              status: task.completed ? "novo" : "concluido",
              completedAt: task.completed ? "" : new Date().toISOString().slice(0, 10),
            }
          : task
      )
    )
  }

  return (
    <Card className="h-100">
      <CardHeader className="d-flex align-items-center justify-content-between">
        <h4 className="card-title mb-0">Tarefas</h4>
        <Button color="primary" size="sm" onClick={toggleModal}>
          Nova tarefa
        </Button>
      </CardHeader>
      <CardBody className="p-0">
        <Table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th style={{ width: "50px" }}></th>
              <th>Tarefa</th>
              <th>Responsável</th>
              <th>Status</th>
              <th>Criação</th>
              <th>Conclusão</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const displayStatus = task.completed ? "concluido" : task.status

              return (
                <tr key={task.id} className={task.completed ? "table-success" : ""}>
                  <td className="text-center">
                    <Input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTaskCompletion(task.id)}
                      aria-label={`Marcar ${task.title} como concluída`}
                    />
                  </td>
                  <td className="d-flex align-items-center gap-3">
                    <span className="avatar-sm">
                      <img
                        src={buildAvatar(task.assignee, task.image)}
                        alt={task.assignee}
                        className="rounded-circle avatar-sm"
                        width="40"
                        height="40"
                      />
                    </span>
                    <span className={task.completed ? "text-decoration-line-through text-muted" : "fw-semibold"}>
                      {task.title}
                    </span>
                  </td>
                  <td className={task.completed ? "text-decoration-line-through text-muted" : ""}>{task.assignee}</td>
                  <td>
                    <TaskStatusBadge status={displayStatus} />
                  </td>
                  <td>{formatDate(task.createdAt)}</td>
                  <td>{formatDate(task.completedAt)}</td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      </CardBody>

      <Modal isOpen={isModalOpen} toggle={toggleModal} centered>
        <ModalHeader toggle={toggleModal}>Nova tarefa</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <Row className="g-3">
              <Col md={12}>
                <FormGroup>
                  <Label for="task-title">Tarefa</Label>
                  <Input
                    id="task-title"
                    name="title"
                    placeholder="Descrição da tarefa"
                    value={formData.title}
                    onChange={handleChange}
                    invalid={Boolean(formErrors.title)}
                  />
                  {formErrors.title && <FormFeedback>{formErrors.title}</FormFeedback>}
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <Label for="task-assignee">Responsável</Label>
                  <Input
                    id="task-assignee"
                    name="assignee"
                    placeholder="Nome do responsável"
                    value={formData.assignee}
                    onChange={handleChange}
                    invalid={Boolean(formErrors.assignee)}
                  />
                  {formErrors.assignee && <FormFeedback>{formErrors.assignee}</FormFeedback>}
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <Label for="task-image">Imagem (URL)</Label>
                  <Input
                    id="task-image"
                    name="image"
                    type="url"
                    placeholder="https://"
                    value={formData.image}
                    onChange={handleChange}
                  />
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="task-status">Status</Label>
                  <Input
                    id="task-status"
                    name="status"
                    type="select"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Input>
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="task-created-at">Data de criação</Label>
                  <Input
                    id="task-created-at"
                    name="createdAt"
                    type="date"
                    value={formData.createdAt}
                    onChange={handleChange}
                    invalid={Boolean(formErrors.createdAt)}
                  />
                  {formErrors.createdAt && <FormFeedback>{formErrors.createdAt}</FormFeedback>}
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="task-completed-at">Data de conclusão</Label>
                  <Input
                    id="task-completed-at"
                    name="completedAt"
                    type="date"
                    value={formData.completedAt}
                    onChange={handleChange}
                    invalid={Boolean(formErrors.completedAt)}
                  />
                  {formErrors.completedAt && <FormFeedback>{formErrors.completedAt}</FormFeedback>}
                </FormGroup>
              </Col>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="link" onClick={toggleModal}>
              Cancelar
            </Button>
            <Button color="primary" type="submit">
              Adicionar tarefa
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </Card>
  )
}

export default Tasks
