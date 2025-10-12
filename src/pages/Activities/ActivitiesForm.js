import React, { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  Button,
  Card,
  CardBody,
  Col,
  Form,
  FormFeedback,
  Input,
  Label,
  Row,
  Spinner,
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"

import { ActivitiesProvider, useActivities } from "../../modules/activities/activities.context"
import { ACTIVITY_DEFAULT } from "../../modules/activities/activities.types"

const ActivitiesFormContent = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const {
    currentLoading,
    saving,
    loadActivity,
    clearCurrentActivity,
    createActivity,
    updateActivity,
  } = useActivities()

  const [initialValues, setInitialValues] = useState(ACTIVITY_DEFAULT)
  const [objectives, setObjectives] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      if (!isEdit) {
        setInitialValues(ACTIVITY_DEFAULT)
        setObjectives([])
        return
      }

      try {
        const activity = await loadActivity(id)
        if (activity) {
          setInitialValues(activity)
          setObjectives(activity.objectives || [])
        }
      } catch (error) {
        console.error("Erro ao carregar atividade", error)
      }
    }

    fetchData()

    return () => {
      clearCurrentActivity()
    }
  }, [id, isEdit, loadActivity, clearCurrentActivity])

  const validationSchema = Yup.object({
    name: Yup.string().required("Informe o nome da atividade"),
  })

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: async values => {
      try {
        const payload = {
          ...values,
          objectives,
        }

        if (isEdit) {
          await updateActivity(id, payload)
        } else {
          await createActivity(payload)
        }
        navigate("/activities")
      } catch (error) {
        console.error("Erro ao salvar atividade", error)
      }
    },
  })

  const handleAddObjective = () => {
    setObjectives([
      ...objectives,
      { id: null, name: "", description: "", order: objectives.length, topics: [] },
    ])
  }

  const handleRemoveObjective = index => {
    setObjectives(objectives.filter((_, i) => i !== index))
  }

  const handleObjectiveChange = (index, field, value) => {
    const updated = [...objectives]
    updated[index] = { ...updated[index], [field]: value }
    setObjectives(updated)
  }

  const handleAddTopic = objectiveIndex => {
    const updated = [...objectives]
    const objective = updated[objectiveIndex]
    objective.topics = [
      ...(objective.topics || []),
      {
        id: null,
        name: "",
        description: "",
        order: (objective.topics || []).length,
        idObjective: objective.id,
      },
    ]
    setObjectives(updated)
  }

  const handleRemoveTopic = (objectiveIndex, topicIndex) => {
    const updated = [...objectives]
    updated[objectiveIndex].topics = updated[objectiveIndex].topics.filter(
      (_, i) => i !== topicIndex
    )
    setObjectives(updated)
  }

  const handleTopicChange = (objectiveIndex, topicIndex, field, value) => {
    const updated = [...objectives]
    updated[objectiveIndex].topics[topicIndex] = {
      ...updated[objectiveIndex].topics[topicIndex],
      [field]: value,
    }
    setObjectives(updated)
  }

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="card-title mb-0">
                {isEdit ? "Editar Atividade" : "Nova Atividade"}
              </h4>
              <Button color="light" onClick={() => navigate("/activities")}>
                Voltar
              </Button>
            </div>

            {currentLoading ? (
              <div className="text-center py-5">
                <Spinner color="primary" />
              </div>
            ) : (
              <Form
                onSubmit={e => {
                  e.preventDefault()
                  formik.handleSubmit()
                }}
                noValidate
              >
                {/* Dados Básicos */}
                <Row className="g-3">
                  <Col lg={6} md={6} sm={12}>
                    <Label for="name">Nome da Atividade *</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formik.values.name}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.name && Boolean(formik.errors.name)}
                    />
                    <FormFeedback>{formik.errors.name}</FormFeedback>
                  </Col>
                  <Col lg={3} md={6} sm={12}>
                    <Label for="color">Cor</Label>
                    <Input
                      id="color"
                      name="color"
                      type="color"
                      value={formik.values.color || "#c6e1e6"}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />
                  </Col>
                  <Col lg={3} md={6} sm={12}>
                    <Label for="inactive">Status</Label>
                    <Input
                      type="select"
                      id="inactive"
                      name="inactive"
                      value={formik.values.inactive}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    >
                      <option value={false}>Ativa</option>
                      <option value={true}>Inativa</option>
                    </Input>
                  </Col>
                  <Col lg={12}>
                    <Label for="description">Descrição</Label>
                    <Input
                      id="description"
                      name="description"
                      type="textarea"
                      rows={3}
                      value={formik.values.description}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />
                  </Col>
                </Row>

                {/* Objetivos */}
                <Row className="g-3 mt-4 pt-3 border-top">
                  <Col xs={12}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Objetivos</h5>
                      <Button
                        color="success"
                        size="sm"
                        onClick={handleAddObjective}
                        disabled={saving}
                        type="button"
                      >
                        + Adicionar Objetivo
                      </Button>
                    </div>
                  </Col>
                  {objectives.length === 0 ? (
                    <Col xs={12}>
                      <div className="text-muted text-center py-3">
                        Nenhum objetivo cadastrado
                      </div>
                    </Col>
                  ) : (
                    objectives.map((objective, objIndex) => (
                      <Col xs={12} key={objIndex}>
                        <Card className="border">
                          <CardBody>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                              <h6 className="mb-0">Objetivo {objIndex + 1}</h6>
                              <Button
                                color="danger"
                                size="sm"
                                onClick={() => handleRemoveObjective(objIndex)}
                                disabled={saving}
                                type="button"
                              >
                                Remover
                              </Button>
                            </div>
                            <Row className="g-3">
                              <Col lg={12}>
                                <Label>Nome do Objetivo</Label>
                                <Input
                                  value={objective.name}
                                  onChange={e =>
                                    handleObjectiveChange(objIndex, "name", e.target.value)
                                  }
                                  disabled={saving}
                                />
                              </Col>
                              <Col lg={12}>
                                <Label>Descrição</Label>
                                <Input
                                  type="textarea"
                                  rows={2}
                                  value={objective.description}
                                  onChange={e =>
                                    handleObjectiveChange(objIndex, "description", e.target.value)
                                  }
                                  disabled={saving}
                                />
                              </Col>

                              {/* Tópicos */}
                              <Col xs={12}>
                                <div className="d-flex justify-content-between align-items-center mb-2 mt-2">
                                  <strong>Tópicos</strong>
                                  <Button
                                    color="info"
                                    size="sm"
                                    onClick={() => handleAddTopic(objIndex)}
                                    disabled={saving}
                                    type="button"
                                  >
                                    + Adicionar Tópico
                                  </Button>
                                </div>
                              </Col>
                              {objective.topics && objective.topics.length > 0 ? (
                                objective.topics.map((topic, topicIndex) => (
                                  <Col lg={12} key={topicIndex}>
                                    <Card className="border-start border-info">
                                      <CardBody className="p-3">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                          <small className="text-muted">
                                            Tópico {topicIndex + 1}
                                          </small>
                                          <Button
                                            color="danger"
                                            size="sm"
                                            onClick={() =>
                                              handleRemoveTopic(objIndex, topicIndex)
                                            }
                                            disabled={saving}
                                            type="button"
                                          >
                                            <i className="mdi mdi-close" />
                                          </Button>
                                        </div>
                                        <Row className="g-2">
                                          <Col lg={6}>
                                            <Input
                                              placeholder="Nome do tópico"
                                              value={topic.name}
                                              onChange={e =>
                                                handleTopicChange(
                                                  objIndex,
                                                  topicIndex,
                                                  "name",
                                                  e.target.value
                                                )
                                              }
                                              disabled={saving}
                                            />
                                          </Col>
                                          <Col lg={6}>
                                            <Input
                                              placeholder="Descrição"
                                              value={topic.description}
                                              onChange={e =>
                                                handleTopicChange(
                                                  objIndex,
                                                  topicIndex,
                                                  "description",
                                                  e.target.value
                                                )
                                              }
                                              disabled={saving}
                                            />
                                          </Col>
                                        </Row>
                                      </CardBody>
                                    </Card>
                                  </Col>
                                ))
                              ) : (
                                <Col xs={12}>
                                  <small className="text-muted">Nenhum tópico adicionado</small>
                                </Col>
                              )}
                            </Row>
                          </CardBody>
                        </Card>
                      </Col>
                    ))
                  )}
                </Row>

                <div className="d-flex justify-content-end mt-4">
                  <Button color="primary" type="submit" disabled={saving}>
                    {saving ? "Salvando..." : "Salvar"}
                  </Button>
                </div>
              </Form>
            )}
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

const ActivitiesForm = () => (
  <ActivitiesProvider>
    <ActivitiesFormContent />
  </ActivitiesProvider>
)

export default ActivitiesForm
