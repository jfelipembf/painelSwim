import React, { useState, useEffect } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import {
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Alert,
  Spinner
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import { mockActivities } from "../../data/activitiesData"

// Opções de status
const statusOptions = [
  { value: "ativo", label: "Ativo" },
  { value: "inativo", label: "Inativo" },
  { value: "pendente", label: "Pendente" }
]

const CreateActivity = ({ setBreadcrumbItems }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id) // Se tem ID, está editando

  document.title = isEditing ? "Editar Atividade | Painel Swim" : "Nova Atividade | Painel Swim"

  // Estados do formulário
  const [formValues, setFormValues] = useState({
    name: "",
    description: "",
    status: "ativo",
    color: "#007bff",
    imageUrl: "",
    imageFile: null
  })

  // Estados de objetivos e tópicos
  const [objectives, setObjectives] = useState([
    {
      id: 1,
      name: "",
      description: "",
      topics: [""]
    }
  ])

  // Estados de validação e feedback
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(null)

  // Gerar ID único para objetivos
  const generateId = () => Date.now() + Math.random()

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Atividades", link: "/activities" },
      { title: isEditing ? "Editar Atividade" : "Nova Atividade", link: "#" },
    ]
    setBreadcrumbItems(isEditing ? "Editar Atividade" : "Nova Atividade", breadcrumbItems)
  }, [setBreadcrumbItems, isEditing])

  // Carregar dados da atividade se estiver editando
  useEffect(() => {
    if (isEditing && id) {
      const activity = mockActivities.find(a => a.id === parseInt(id))
      if (activity) {
        setFormValues({
          name: activity.nome,
          description: activity.descricao,
          status: activity.status,
          color: activity.cor,
          imageUrl: activity.imagem,
          imageFile: null
        })

        // Se a atividade tiver objetivos, carregar também
        // Por enquanto, manter os objetivos padrão
      }
    }
  }, [isEditing, id])

  // Handlers para campos gerais
  const handleGeneralFieldChange = (e) => {
    const { name, value } = e.target
    setFormValues(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handler para mudança de imagem
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormValues(prev => ({
        ...prev,
        imageFile: file
      }))
    }
  }

  // Handlers para objetivos
  const handleAddObjective = () => {
    const newObjective = {
      id: generateId(),
      name: "",
      description: "",
      topics: [""]
    }
    setObjectives(prev => [...prev, newObjective])
  }

  const handleRemoveObjective = (id) => {
    if (objectives.length > 1) {
      setObjectives(prev => prev.filter(obj => obj.id !== id))
    }
  }

  const updateObjectiveField = (id, field, value) => {
    setObjectives(prev => prev.map(obj =>
      obj.id === id ? { ...obj, [field]: value } : obj
    ))
  }

  // Handlers para tópicos
  const handleAddTopic = (objectiveId) => {
    setObjectives(prev => prev.map(obj =>
      obj.id === objectiveId
        ? { ...obj, topics: [...obj.topics, ""] }
        : obj
    ))
  }

  const handleRemoveTopic = (objectiveId, topicIndex) => {
    setObjectives(prev => prev.map(obj =>
      obj.id === objectiveId
        ? {
            ...obj,
            topics: obj.topics.filter((_, index) => index !== topicIndex)
          }
        : obj
    ))
  }

  const handleUpdateTopic = (objectiveId, topicIndex, value) => {
    setObjectives(prev => prev.map(obj =>
      obj.id === objectiveId
        ? {
            ...obj,
            topics: obj.topics.map((topic, index) =>
              index === topicIndex ? value : topic
            )
          }
        : obj
    ))
  }

  // Handler de submit
  const handleSubmit = async (e) => {
    e.preventDefault()

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Simular API call
      await new Promise(resolve => setTimeout(resolve, 2000))

      setSubmitSuccess(isEditing ? "Atividade atualizada com sucesso!" : "Atividade criada com sucesso!")
      setTimeout(() => {
        navigate("/activities")
      }, 1500)

    } catch (error) {
      setSubmitError("Erro ao salvar atividade. Tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              <CardTitle tag="h4">{isEditing ? "Editar Atividade" : "Cadastro de atividade"}</CardTitle>
              <p className="text-muted mb-4">
                {isEditing
                  ? "Edite as informações, objetivos e tópicos desta atividade."
                  : "Defina os objetivos, tópicos e metadados que serão utilizados nas turmas vinculadas a esta atividade."
                }
              </p>


              {submitError ? <Alert color="danger">{submitError}</Alert> : null}
              {submitSuccess ? <Alert color="success">{submitSuccess}</Alert> : null}


              <Form onSubmit={handleSubmit}>
                <Row className="gy-4">
                  <Col xl={2} lg={3}>
                    <Card style={{ height: "auto", minHeight: "200px" }}>
                      <CardBody className="text-center p-2">
                        <div className="mb-3" style={{ height: "180px", width: "100%" }}>
                          <img
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face"
                            alt="Atividade"
                            className="w-100 h-100"
                            style={{ objectFit: "cover", borderRadius: "8px" }}
                          />
                        </div>
                        <Button size="sm" color="primary" tag="label" className="mb-2">
                          Escolher imagem
                          <Input
                            id="activityImage"
                            type="file"
                            hidden
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleImageChange}
                          />
                        </Button>
                        <div>
                          <small className="text-muted d-block">Máx. 5MB</small>
                          <small className="text-muted d-block">JPG ou PNG</small>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                  <Col xl={10} lg={9}>
                    <div className="mb-4">
                      <h5 className="mb-3">Informações gerais</h5>
                      <Row>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="activityName">Nome da atividade</Label>
                            <Input
                              id="activityName"
                              name="name"
                              placeholder="Ex: Natação Infantil"
                              value={formValues.name}
                              onChange={handleGeneralFieldChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={3}>
                          <FormGroup className="mb-3">
                            <Label for="activityStatus">Status</Label>
                            <Input
                              id="activityStatus"
                              name="status"
                              type="select"
                              value={formValues.status}
                              onChange={handleGeneralFieldChange}
                            >
                              {statusOptions.map(option => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                              ))}
                            </Input>
                          </FormGroup>
                        </Col>
                        <Col md={3}>
                          <FormGroup className="mb-3">
                            <Label for="activityColor">Cor</Label>
                            <Input
                              id="activityColor"
                              name="color"
                              type="color"
                              value={formValues.color}
                              onChange={handleGeneralFieldChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={12}>
                          <FormGroup className="mb-3">
                            <Label for="activityDescription">Descrição</Label>
                            <Input
                              id="activityDescription"
                              name="description"
                              type="textarea"
                              rows="3"
                              placeholder="Resumo da metodologia e foco da atividade."
                              value={formValues.description}
                              onChange={handleGeneralFieldChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    </div>


                    <div className="mb-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">Objetivos</h5>
                        <Button color="secondary" outline size="sm" type="button" onClick={handleAddObjective}>
                          <i className="mdi mdi-plus" /> Adicionar objetivo
                        </Button>
                      </div>
                      <p className="text-muted">Organize objetivos e tópicos que os professores deverão trabalhar com os alunos.</p>


                      {objectives.map((objective, index) => (
                        <Card className="border mb-3" key={objective.id}>
                          <CardBody>
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <h6 className="mb-0">Objetivo {index + 1}</h6>
                              <Button
                                type="button"
                                color="link"
                                className="text-decoration-none p-0 text-danger"
                                onClick={() => handleRemoveObjective(objective.id)}
                                disabled={objectives.length === 1}
                                aria-label="Remover objetivo"
                                title="Remover objetivo"
                              >
                                <i className="mdi mdi-delete-outline mdi-18px" />
                              </Button>
                            </div>
                            <Row className="align-items-end">
                              <Col md={5}>
                                <FormGroup className="mb-3">
                                  <Label for={`objective-name-${objective.id}` }>Nome do objetivo</Label>
                                  <Input
                                    id={`objective-name-${objective.id}` }
                                    value={objective.name}
                                    placeholder="Ex: Pernada de crawl"
                                    onChange={event => updateObjectiveField(objective.id, "name", event.target.value)}
                                  />
                                </FormGroup>
                              </Col>
                            </Row>


                            <FormGroup className="mb-3">
                              <Label for={`objective-description-${objective.id}` }>Descrição do objetivo</Label>
                              <Input
                                id={`objective-description-${objective.id}` }
                                type="textarea"
                                rows="2"
                                placeholder="Detalhe os resultados esperados para este objetivo."
                                value={objective.description}
                                onChange={event => updateObjectiveField(objective.id, "description", event.target.value)}
                              />
                            </FormGroup>


                            <Label className="form-label">Tópicos deste objetivo</Label>
                            {objective.topics.map((topic, topicIndex) => (
                              <Row className="g-3 align-items-center mb-2" key={`${objective.id}-topic-${topicIndex}` }>
                                <Col>
                                  <Input
                                    value={topic}
                                    placeholder={`Tópico ${topicIndex + 1}`}
                                    onChange={event => handleUpdateTopic(objective.id, topicIndex, event.target.value)}
                                  />
                                </Col>
                                <Col md="auto">
                                  <Button
                                    type="button"
                                    color="link"
                                    className="text-decoration-none text-danger p-0"
                                    onClick={() => handleRemoveTopic(objective.id, topicIndex)}
                                    disabled={objective.topics.length === 1}
                                    aria-label="Remover tópico"
                                    title="Remover tópico"
                                  >
                                    <i className="mdi mdi-close-circle-outline mdi-18px" />
                                  </Button>
                                </Col>
                              </Row>
                            ))}
                            <Button
                              type="button"
                              color="link"
                              className="p-0"
                              onClick={() => handleAddTopic(objective.id)}
                            >
                              <i className="mdi mdi-plus-circle-outline me-1" />Adicionar tópico
                            </Button>
                          </CardBody>
                        </Card>
                      ))}
                    </div>


                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <Button type="button" color="link" className="text-decoration-none" onClick={() => navigate(-1)}>
                        Cancelar
                      </Button>
                      <Button color="primary" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Spinner size="sm" className="me-2" /> {isEditing ? "Salvando..." : "Criando..."}
                          </>
                        ) : (
                          isEditing ? "Salvar alterações" : "Salvar atividade"
                        )}
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Form>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  )
}


CreateActivity.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}


export default connect(null, { setBreadcrumbItems })(CreateActivity)
