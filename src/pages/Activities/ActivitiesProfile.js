import React, { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button, Card, CardBody, Col, Row, Spinner, Badge } from "reactstrap"

import { ActivitiesProvider, useActivities } from "../../modules/activities/activities.context"

const ActivitiesProfileContent = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const { currentActivity, currentLoading, loadActivity, clearCurrentActivity } = useActivities()

  useEffect(() => {
    if (id) {
      loadActivity(id)
    }

    return () => {
      clearCurrentActivity()
    }
  }, [id, loadActivity, clearCurrentActivity])

  if (currentLoading) {
    return (
      <div className="text-center py-5">
        <Spinner color="primary" />
        <p className="mt-3">Carregando atividade...</p>
      </div>
    )
  }

  if (!currentActivity?.id) {
    return (
      <Card>
        <CardBody>
          <div className="text-center py-5">
            <i className="mdi mdi-alert-circle-outline display-4 text-muted" />
            <p className="mt-3">Atividade não encontrada</p>
            <Button color="primary" onClick={() => navigate("/activities")}>
              Voltar para lista
            </Button>
          </div>
        </CardBody>
      </Card>
    )
  }

  return (
    <Row>
      <Col lg={12}>
        {/* Header Card */}
        <Card>
          <CardBody>
            <Row className="align-items-center">
              <Col md="auto">
                {currentActivity.photo ? (
                  <img
                    src={currentActivity.photo}
                    alt={currentActivity.name}
                    className="rounded avatar-lg"
                  />
                ) : (
                  <div
                    className="avatar-lg rounded d-flex align-items-center justify-content-center"
                    style={{ backgroundColor: currentActivity.color || "#6c757d" }}
                  >
                    <i className="mdi mdi-run display-4 text-white" />
                  </div>
                )}
              </Col>
              <Col md>
                <h4 className="mb-1">{currentActivity.name}</h4>
                <div className="d-flex gap-2 flex-wrap mt-2">
                  {currentActivity.inactive ? (
                    <Badge color="danger" className="px-3 py-2">
                      Inativa
                    </Badge>
                  ) : (
                    <Badge color="success" className="px-3 py-2">
                      Ativa
                    </Badge>
                  )}
                </div>
              </Col>
              <Col md="auto">
                <div className="d-flex gap-2">
                  <Button
                    color="primary"
                    onClick={() => navigate(`/activities/editar/${id}`)}
                  >
                    <i className="mdi mdi-pencil me-1" />
                    Editar
                  </Button>
                  <Button color="light" onClick={() => navigate("/activities")}>
                    Voltar
                  </Button>
                </div>
              </Col>
            </Row>
          </CardBody>
        </Card>

        {/* Detalhes */}
        <Card>
          <CardBody>
            <h5 className="mb-4">Informações da Atividade</h5>
            <Row className="g-3">
              <Col md={6}>
                <div className="mb-3">
                  <label className="form-label text-muted">Nome</label>
                  <p className="mb-0 fw-medium">{currentActivity.name || "—"}</p>
                </div>
              </Col>
              <Col md={6}>
                <div className="mb-3">
                  <label className="form-label text-muted">Grupo</label>
                  <p className="mb-0 fw-medium">{currentActivity.activityGroup || "—"}</p>
                </div>
              </Col>
              <Col md={3}>
                <div className="mb-3">
                  <label className="form-label text-muted">Cor</label>
                  <div className="d-flex align-items-center gap-2">
                    <div
                      style={{
                        width: "30px",
                        height: "30px",
                        backgroundColor: currentActivity.color || "#6c757d",
                        borderRadius: "4px",
                        border: "1px solid #dee2e6",
                      }}
                    />
                    <span>{currentActivity.color || "—"}</span>
                  </div>
                </div>
              </Col>
              <Col md={3}>
                <div className="mb-3">
                  <label className="form-label text-muted">Total de Registros</label>
                  <p className="mb-0 fw-medium">{currentActivity.totalRecords || 0}</p>
                </div>
              </Col>
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label text-muted">Descrição</label>
                  <p className="mb-0 fw-medium">{currentActivity.description || "—"}</p>
                </div>
              </Col>
            </Row>

            {/* Público */}
            {currentActivity.audience && currentActivity.audience.length > 0 && (
              <>
                <h5 className="mb-3 mt-4 pt-3 border-top">Público-Alvo</h5>
                <div className="d-flex gap-2 flex-wrap">
                  {currentActivity.audience.map((aud, index) => (
                    <Badge key={index} color="info" className="px-3 py-2">
                      {aud.nome}
                    </Badge>
                  ))}
                </div>
              </>
            )}

            {/* Objetivos */}
            {currentActivity.objectives && currentActivity.objectives.length > 0 && (
              <>
                <h5 className="mb-3 mt-4 pt-3 border-top">Objetivos</h5>
                <Row className="g-3">
                  {currentActivity.objectives.map((objective, objIndex) => (
                    <Col lg={12} key={objIndex}>
                      <Card className="border">
                        <CardBody>
                          <h6 className="mb-3">
                            {objIndex + 1}. {objective.name}
                          </h6>
                          {objective.description && (
                            <p className="text-muted mb-3">{objective.description}</p>
                          )}

                          {/* Tópicos */}
                          {objective.topics && objective.topics.length > 0 && (
                            <>
                              <strong className="d-block mb-2">Tópicos:</strong>
                              <ul className="mb-0">
                                {objective.topics.map((topic, topicIndex) => (
                                  <li key={topicIndex} className="mb-2">
                                    <strong>{topic.name}</strong>
                                    {topic.description && (
                                      <span className="text-muted"> - {topic.description}</span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}
                        </CardBody>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </>
            )}
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

const ActivitiesProfile = () => (
  <ActivitiesProvider>
    <ActivitiesProfileContent />
  </ActivitiesProvider>
)

export default ActivitiesProfile
