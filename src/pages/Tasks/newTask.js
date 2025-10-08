import React, { useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import {
  Card,
  CardBody,
  CardTitle,
  Form,
  FormGroup,
  Label,
  Input,
  Row,
  Col,
  Button,
  Alert,
  Spinner,
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import { useTasks } from "../../contexts"
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  TASK_STATUSES,
  TASK_PRIORITIES,
} from "../../modules/tasks"
import { useStaff } from "../../contexts"

const formatDateInput = (value) => {
  if (!value) return ""
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toISOString().slice(0, 10)
}

const NewTask = ({ setBreadcrumbItems }) => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = Boolean(id)

  document.title = isEditing ? "Editar tarefa | Painel Swim" : "Nova tarefa | Painel Swim"

  const {
    tasks,
    createTask,
    updateTask,
    academyId,
  } = useTasks()

  const { staff } = useStaff()

  const currentTask = useMemo(() => tasks.find((task) => task.id === id) || null, [tasks, id])
  const staffOptions = useMemo(() => staff.map((member) => ({
    value: member.id,
    label: member.firstName && member.lastName
      ? `${member.firstName} ${member.lastName}`.trim()
      : (member.firstName || member.lastName || member.email || "Funcionário"),
    avatar: member.photoUrl || "",
  })), [staff])

  const [formData, setFormData] = useState({
    title: "",
    notes: "",
    status: TASK_STATUSES.OPEN,
    priority: TASK_PRIORITIES.MEDIUM,
    startDate: "",
    dueDate: "",
    responsibleId: "",
    imageUrl: "",
    documentUrl: "",
    documentName: "",
  })
  const [imagePreview, setImagePreview] = useState("")
  const [documentPreview, setDocumentPreview] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Tarefas", link: "/tasks" },
      { title: isEditing ? "Editar" : "Nova", link: "#" },
    ]
    setBreadcrumbItems(isEditing ? "Editar tarefa" : "Nova tarefa", breadcrumbItems)
  }, [isEditing, setBreadcrumbItems])

  useEffect(() => {
    if (isEditing) {
      if (!currentTask) return
      setFormData({
        title: currentTask.title || "",
        notes: currentTask.notes || "",
        status: currentTask.status || TASK_STATUSES.OPEN,
        priority: currentTask.priority || TASK_PRIORITIES.MEDIUM,
        startDate: formatDateInput(currentTask.startDate),
        dueDate: formatDateInput(currentTask.dueDate),
        responsibleId: currentTask.responsibleId || "",
        imageUrl: currentTask.imageUrl || "",
        documentUrl: currentTask.documentUrl || "",
        documentName: currentTask.documentName || "",
      })
      setImagePreview(currentTask.imageUrl || "")
      setDocumentPreview(currentTask.documentName || currentTask.documentUrl || "")
    } else {
      setFormData({
        title: "",
        notes: "",
        status: TASK_STATUSES.OPEN,
        priority: TASK_PRIORITIES.MEDIUM,
        startDate: "",
        dueDate: "",
        responsibleId: "",
        imageUrl: "",
        documentUrl: "",
        documentName: "",
      })
      setImagePreview("")
      setDocumentPreview("")
    }
    setError("")
    setSuccess("")
  }, [isEditing, currentTask])

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (error) setError("")
    if (success) setSuccess("")
  }

  const resetForm = () => {
    setFormData({
      title: "",
      notes: "",
      status: TASK_STATUSES.OPEN,
      priority: TASK_PRIORITIES.MEDIUM,
      startDate: "",
      dueDate: "",
      responsibleId: "",
      imageUrl: "",
      documentUrl: "",
      documentName: "",
    })
    setError("")
    setSuccess("")
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImagePreview("")
    setDocumentPreview("")
  }

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError("Informe um título para a tarefa.")
      return
    }

    const responsible = staffOptions.find((option) => option.value === formData.responsibleId)

    const payload = {
      title: formData.title.trim(),
      notes: formData.notes.trim(),
      status: formData.status,
      priority: formData.priority,
      startDate: formData.startDate ? new Date(formData.startDate) : null,
      dueDate: formData.dueDate ? new Date(formData.dueDate) : null,
      academyId,
      responsibleId: formData.responsibleId || null,
      responsibleName: responsible?.label || "",
      responsibleAvatar: responsible?.avatar || "",
      imageUrl: formData.imageUrl,
      documentUrl: formData.documentUrl,
      documentName: formData.documentName,
      imageFile: formData.imageFile || null,
      documentFile: formData.documentFile || null,
    }

    try {
      setSaving(true)
      if (isEditing && currentTask) {
        await updateTask(currentTask.id, {
          ...currentTask,
          ...payload,
        })
        setSuccess("Tarefa atualizada com sucesso!")
      } else {
        const id = await createTask(payload)
        setSuccess("Tarefa criada com sucesso!")
        resetForm()
        navigate(`/tasks/novo/${id}`, { replace: true })
      }
    } catch (err) {
      console.error("saveTask", err)
      setError(err?.message || "Não foi possível salvar a tarefa.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              <CardTitle tag="h4" className="mb-1">
                {isEditing ? "Editar tarefa" : "Nova tarefa"}
              </CardTitle>
              <p className="text-muted mb-4">
                Registre atividades, defina prioridade e acompanhe prazos.
              </p>

              <Form onSubmit={(e) => e.preventDefault()}>
                <Row className="g-4">
                  <Col md={6}>
                    <FormGroup>
                      <Label for="title" className="form-label">Título *</Label>
                      <Input
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Informe o título da tarefa"
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="responsibleId" className="form-label">Responsável</Label>
                      <Input
                        type="select"
                        id="responsibleId"
                        name="responsibleId"
                        value={formData.responsibleId}
                        onChange={handleInputChange}
                      >
                        <option value="">Selecione um colaborador</option>
                        {staffOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </Input>
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <Label for="priority" className="form-label">Prioridade</Label>
                      <Input
                        type="select"
                        id="priority"
                        name="priority"
                        value={formData.priority}
                        onChange={handleInputChange}
                      >
                        {TASK_PRIORITY_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </Input>
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <Label for="status" className="form-label">Status</Label>
                      <Input
                        type="select"
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                      >
                        {TASK_STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </Input>
                    </FormGroup>
                  </Col>
                </Row>

                <FormGroup className="mb-4">
                  <Label for="notes" className="form-label">Notas</Label>
                  <Input
                    type="textarea"
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Adicione detalhes adicionais, links ou observações."
                  />
                </FormGroup>

                <Row className="g-4 mb-4">
                  <Col md={3}>
                    <FormGroup>
                      <Label for="startDate" className="form-label">Data de início</Label>
                      <Input
                        type="date"
                        id="startDate"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleInputChange}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <Label for="dueDate" className="form-label">Data de entrega</Label>
                      <Input
                        type="date"
                        id="dueDate"
                        name="dueDate"
                        value={formData.dueDate}
                        onChange={handleInputChange}
                      />
                    </FormGroup>
                  </Col>
                </Row>

                <Row className="g-4 mb-4">
                  <Col md={6}>
                    <FormGroup>
                      <Label className="form-label">Imagem</Label>
                      <div className="d-flex align-items-center gap-3">
                        <label className="btn btn-sm btn-outline-primary mb-0">
                          Selecionar imagem
                          <Input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            hidden
                            onChange={(event) => {
                              const file = event.target.files?.[0]
                              if (!file) return
                              if (imagePreview) URL.revokeObjectURL(imagePreview)
                              const objectUrl = URL.createObjectURL(file)
                              setImagePreview(objectUrl)
                              setFormData((prev) => ({
                                ...prev,
                                imageFile: file,
                              }))
                              setError("")
                              setSuccess("")
                            }}
                          />
                        </label>
                        {imagePreview ? (
                          <img src={imagePreview} alt="Pré-visualização" style={{ width: "64px", height: "64px", borderRadius: "8px", objectFit: "cover" }} />
                        ) : formData.imageUrl ? (
                          <img src={formData.imageUrl} alt="Imagem atual" style={{ width: "64px", height: "64px", borderRadius: "8px", objectFit: "cover" }} />
                        ) : (
                          <span className="text-muted small">Nenhuma imagem selecionada</span>
                        )}
                      </div>
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup>
                      <Label className="form-label">Documento</Label>
                      <div className="d-flex align-items-center gap-3">
                        <label className="btn btn-sm btn-outline-secondary mb-0">
                          Selecionar documento
                          <Input
                            type="file"
                            hidden
                            onChange={(event) => {
                              const file = event.target.files?.[0]
                              if (!file) return
                              setDocumentPreview(file.name)
                              setFormData((prev) => ({
                                ...prev,
                                documentFile: file,
                                documentName: file.name,
                              }))
                              setError("")
                              setSuccess("")
                            }}
                          />
                        </label>
                        {documentPreview || formData.documentName ? (
                          <span className="text-muted small">{documentPreview || formData.documentName}</span>
                        ) : formData.documentUrl ? (
                          <a href={formData.documentUrl} target="_blank" rel="noopener noreferrer" className="text-decoration-none small">
                            Abrir documento existente
                          </a>
                        ) : (
                          <span className="text-muted small">Nenhum documento anexado</span>
                        )}
                      </div>
                    </FormGroup>
                  </Col>
                </Row>

                {error ? (
                  <Alert color="danger" fade={false}>{error}</Alert>
                ) : null}
                {success ? (
                  <Alert color="success" fade={false}>{success}</Alert>
                ) : null}

                <div className="d-flex justify-content-end gap-2">
                  <Button color="light" onClick={() => navigate("/tasks")}>Cancelar</Button>
                  <Button color="primary" onClick={handleSubmit} disabled={saving}>
                    {saving ? <Spinner size="sm" className="me-2" /> : null}
                    Salvar
                  </Button>
                </div>
              </Form>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  )
}

NewTask.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(NewTask)
