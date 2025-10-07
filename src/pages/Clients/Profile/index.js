// src/pages/Clients/Profile/index.js
import React, { useMemo, useState, useEffect, useRef } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { useParams } from "react-router-dom"
import {
  Row,
  Col,
  Card,
  CardBody,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Nav,
  NavItem,
  NavLink,
  TabContent,
  TabPane,
  Spinner,
  Alert,
} from "reactstrap"
import classnames from "classnames"
import { toast } from "react-toastify"

import { setBreadcrumbItems } from "../../../store/Breadcrumb/actions"
import { useClients } from "../../../contexts"

import MatriculasTab from "./MatriculasTab"
import AvaliacoesTab from "./AvaliacoesTab"

const Profile = ({ setBreadcrumbItems }) => {
  document.title = "Perfil | Painel Swim"

  const { id } = useParams()
  const { clients, loading, error, removeEnrollment } = useClients()
  const [activeTab, setActiveTab] = useState("profile")
  const [isEditing, setIsEditing] = useState(false)
  const [removingScheduleId, setRemovingScheduleId] = useState(null)

  const clienteAtual = useMemo(
    () => clients.find(client => String(client.id) === String(id)),
    [clients, id]
  )

  // fonte única do form
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    dataNascimento: "",
    dataCadastro: "",
    ultimoAcesso: "",
    sexo: "masculino",
    status: "ativo",
    cep: "01234-567",
    estado: "SP",
    cidade: "São Paulo",
    bairro: "Centro",
    endereco: "Rua das Flores",
    numero: "123",
    responsavel: "Maria Silva",
    telefoneResponsavel: "(11) 8888-8888",
    informacoesSaude: "Cliente apresenta boa condição física geral. Não há restrições médicas conhecidas.",
    foto: "",
  })

  const hydratedRef = useRef(false) // <- evita rehidratar e sobrescrever escolhas do usuário

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Clientes", link: "/clients" },
      { title: "Perfil", link: "#" },
    ]
    setBreadcrumbItems("Perfil", breadcrumbItems)
  }, [setBreadcrumbItems])

  // Inicializa formData a partir do cliente atual (apenas uma vez)
  useEffect(() => {
    if (!clienteAtual || hydratedRef.current) return
    hydratedRef.current = true

    const formatDate = (value) => {
      if (!value) return ""
      const date = value instanceof Date ? value : new Date(value)
      if (Number.isNaN(date.getTime())) return ""
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const day = String(date.getDate()).padStart(2, "0")
      return `${year}-${month}-${day}`
    }

    const metaAddress = clienteAtual.meta?.endereco || clienteAtual.address || {}
    const metaResponsavel = clienteAtual.meta?.responsavel || {}

    setFormData(prev => ({
      ...prev,
      nome: clienteAtual.fullName || `${clienteAtual.firstName || ""} ${clienteAtual.lastName || ""}`.trim(),
      email: clienteAtual.email || "",
      telefone: clienteAtual.phone || clienteAtual.meta?.telefone || "",
      dataNascimento: formatDate(clienteAtual.birthDate || clienteAtual.meta?.dataNascimento),
      dataCadastro: formatDate(clienteAtual.createdAt || clienteAtual.meta?.dataCadastro),
      ultimoAcesso: formatDate(clienteAtual.meta?.ultimoAcesso),
      sexo: clienteAtual.meta?.sexo || "",
      status: clienteAtual.status || "ativo",
      cep: metaAddress.cep || "",
      estado: metaAddress.estado || "",
      cidade: metaAddress.cidade || "",
      bairro: metaAddress.bairro || "",
      endereco: metaAddress.rua || "",
      numero: metaAddress.numero || "",
      responsavel: metaResponsavel.nome || "",
      telefoneResponsavel: metaResponsavel.telefone || "",
      informacoesSaude: clienteAtual.meta?.informacoesSaude || "",
      foto: clienteAtual.photoUrl || prev.foto,
    }))
  }, [clienteAtual])

  const toggleEdit = () => setIsEditing(v => !v)


  const handleSave = () => {
    console.log("Salvando dados:", formData)
    setIsEditing(false)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleRadioChange = (field) => (e) => {
    const { value } = e.target
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const toggleTab = (tab) => {
    if (activeTab !== tab) setActiveTab(tab)
  }

  const handleRemoveEnrollment = (matricula) => {
    if (!clienteAtual) return
    const scheduleId = matricula?.scheduleId || matricula?.id
    if (!scheduleId) {
      toast.error("Não foi possível identificar a turma para remover a matrícula.")
      return
    }

    setRemovingScheduleId(scheduleId)
    removeEnrollment({ clientId: clienteAtual.id, scheduleId })
      .catch((err) => {
        const message = err?.message || "Não foi possível remover a matrícula."
        toast.error(message)
      })
      .finally(() => {
        setRemovingScheduleId(null)
      })
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              {loading ? (
                <div className="text-center py-5">
                  <Spinner size="sm" className="me-2" /> Carregando cliente...
                </div>
              ) : error ? (
                <Alert color="danger" fade={false}>
                  Não foi possível carregar os dados do cliente. {error.message || "Tente novamente."}
                </Alert>
              ) : !clienteAtual ? (
                <Alert color="warning" fade={false}>
                  Cliente não encontrado ou removido.
                </Alert>
              ) : (
              <div className="profile-tabs">
                <Nav tabs className="nav-tabs-custom">
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === "profile" })}
                      onClick={() => toggleTab("profile")}
                    >
                      <span className="d-none d-sm-block">Perfil</span>
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === "matriculas" })}
                      onClick={() => toggleTab("matriculas")}
                    >
                      <span className="d-none d-sm-block">Matrículas</span>
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      className={classnames({ active: activeTab === "avaliacoes" })}
                      onClick={() => toggleTab("avaliacoes")}
                    >
                      <span className="d-none d-sm-block">Avaliações</span>
                    </NavLink>
                  </NavItem>
                </Nav>

                <TabContent activeTab={activeTab} className="p-3">
                  <TabPane tabId="profile">
                    {/* Evita submit acidental que resetaria o estado */}
                    <Form onSubmit={(e) => e.preventDefault()}>
                      <Row className="gy-4">
                        <Col xl={2} lg={3}>
                          <Card style={{ height: "auto", minHeight: "200px" }}>
                            <CardBody className="text-center p-2">
                              <div className="mb-3" style={{ height: "180px", width: "100%" }}>
                                {formData.foto ? (
                                  <img
                                    src={formData.foto}
                                    alt="Cliente"
                                    className="w-100 h-100"
                                    style={{ objectFit: "cover", borderRadius: "8px" }}
                                  />
                                ) : (
                                  <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-light rounded text-muted">
                                    Sem foto cadastrada
                                  </div>
                                )}
                              </div>
                              <h5 className="mb-2">{formData.nome || "Cliente sem nome"}</h5>
                              <Button size="sm" color="primary" tag="label" className="mb-2" disabled={!isEditing} type="button">
                                Escolher imagem
                                <Input type="file" hidden accept="image/png,image/jpeg,image/webp" />
                              </Button>
                              <div>
                                <small className="text-muted d-block">Máx. 5MB</small>
                                <small className="text-muted d-block">JPG ou PNG</small>
                              </div>
                            </CardBody>
                          </Card>
                        </Col>

                        <Col xl={10} lg={9}>
                          <div className="d-flex justify-content-end mb-3">
                            {!isEditing ? (
                              <Button color="primary" size="sm" onClick={toggleEdit} type="button">
                                <i className="mdi mdi-pencil me-1" />
                                Editar
                              </Button>
                            ) : (
                              <div className="d-flex gap-2">
                                <Button color="success" size="sm" onClick={handleSave} type="button">
                                  <i className="mdi mdi-check me-1" />
                                  Salvar
                                </Button>
                                <Button color="secondary" size="sm" onClick={toggleEdit} type="button">
                                  <i className="mdi mdi-close me-1" />
                                  Cancelar
                                </Button>
                              </div>
                            )}
                          </div>

                          <div className="mb-4">
                            <h5 className="mb-3">Dados pessoais</h5>
                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="nome" className="form-label">Nome *</Label>
                                  <Input
                                    type="text"
                                    name="nome"
                                    id="nome"
                                    value={formData.nome}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="email" className="form-label">Email *</Label>
                                  <Input
                                    type="email"
                                    name="email"
                                    id="email"
                                    value={formData.email}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="telefone" className="form-label">Telefone *</Label>
                                  <Input
                                    type="tel"
                                    name="telefone"
                                    id="telefone"
                                    value={formData.telefone}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>

                              {/* SEXO - rádios controlados */}
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="form-label d-block">Sexo</Label>
                                  <div className="d-flex gap-4">
                                    <div className="form-check">
                                      <Input
                                        className="form-check-input"
                                        type="radio"
                                        name="sexo"
                                        id="sexo_masculino"
                                        value="masculino"
                                        checked={formData.sexo === "masculino"}
                                        disabled={!isEditing}
                                        onChange={handleRadioChange("sexo")}
                                      />
                                      <Label className="form-check-label" htmlFor="sexo_masculino">
                                        Masculino
                                      </Label>
                                    </div>
                                    <div className="form-check">
                                      <Input
                                        className="form-check-input"
                                        type="radio"
                                        name="sexo"
                                        id="sexo_feminino"
                                        value="feminino"
                                        checked={formData.sexo === "feminino"}
                                        disabled={!isEditing}
                                        onChange={handleRadioChange("sexo")}
                                      />
                                      <Label className="form-check-label" htmlFor="sexo_feminino">
                                        Feminino
                                      </Label>
                                    </div>
                                    <div className="form-check">
                                      <Input
                                        className="form-check-input"
                                        type="radio"
                                        name="sexo"
                                        id="sexo_outro"
                                        value="outro"
                                        checked={formData.sexo === "outro"}
                                        disabled={!isEditing}
                                        onChange={handleRadioChange("sexo")}
                                      />
                                      <Label className="form-check-label" htmlFor="sexo_outro">
                                        Outro
                                      </Label>
                                    </div>
                                  </div>
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="dataNascimento" className="form-label">Data de Nascimento *</Label>
                                  <Input
                                    type="date"
                                    name="dataNascimento"
                                    id="dataNascimento"
                                    value={formData.dataNascimento}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="dataCadastro" className="form-label">Data de Cadastro</Label>
                                  <Input
                                    type="date"
                                    name="dataCadastro"
                                    id="dataCadastro"
                                    value={formData.dataCadastro}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                            </Row>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="ultimoAcesso" className="form-label">Último Acesso</Label>
                                  <Input
                                    type="text"
                                    name="ultimoAcesso"
                                    id="ultimoAcesso"
                                    value={formData.ultimoAcesso}
                                    readOnly
                                  />
                                </FormGroup>
                              </Col>

                              {/* STATUS - rádios controlados */}
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="form-label d-block">Status</Label>
                                  <div className="d-flex gap-4">
                                    <div className="form-check">
                                      <Input
                                        className="form-check-input"
                                        type="radio"
                                        name="status"
                                        id="status_ativo"
                                        value="ativo"
                                        checked={formData.status === "ativo"}
                                        disabled={!isEditing}
                                        onChange={handleRadioChange("status")}
                                      />
                                      <Label className="form-check-label" htmlFor="status_ativo">
                                        Ativo
                                      </Label>
                                    </div>
                                    <div className="form-check">
                                      <Input
                                        className="form-check-input"
                                        type="radio"
                                        name="status"
                                        id="status_inativo"
                                        value="inativo"
                                        checked={formData.status === "inativo"}
                                        disabled={!isEditing}
                                        onChange={handleRadioChange("status")}
                                      />
                                      <Label className="form-check-label" htmlFor="status_inativo">
                                        Inativo
                                      </Label>
                                    </div>
                                  </div>
                                </FormGroup>
                              </Col>
                            </Row>
                          </div>

                          <div className="mb-4">
                            <h5 className="mb-3">Endereço</h5>
                            <FormGroup className="mb-3">
                              <Label htmlFor="cep" className="form-label">CEP</Label>
                              <Input
                                type="text"
                                name="cep"
                                id="cep"
                                value={formData.cep}
                                readOnly={!isEditing}
                                onChange={handleInputChange}
                              />
                            </FormGroup>

                            <Row>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="estado" className="form-label">Estado</Label>
                                  <Input
                                    type="text"
                                    name="estado"
                                    id="estado"
                                    value={formData.estado}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="cidade" className="form-label">Cidade</Label>
                                  <Input
                                    type="text"
                                    name="cidade"
                                    id="cidade"
                                    value={formData.cidade}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                            </Row>

                            <FormGroup className="mb-3">
                              <Label htmlFor="bairro" className="form-label">Bairro</Label>
                              <Input
                                type="text"
                                name="bairro"
                                id="bairro"
                                value={formData.bairro}
                                readOnly={!isEditing}
                                onChange={handleInputChange}
                              />
                            </FormGroup>

                            <Row>
                              <Col md={8}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="endereco" className="form-label">Endereço</Label>
                                  <Input
                                    type="text"
                                    name="endereco"
                                    id="endereco"
                                    value={formData.endereco}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={4}>
                                <FormGroup className="mb-3">
                                  <Label htmlFor="numero" className="form-label">Número</Label>
                                  <Input
                                    type="text"
                                    name="numero"
                                    id="numero"
                                    value={formData.numero}
                                    readOnly={!isEditing}
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>
                            </Row>
                          </div>

                          <div className="mb-4">
                            <h5 className="mb-3">Responsável</h5>
                            <FormGroup className="mb-3">
                              <Label htmlFor="responsavel" className="form-label">Nome do Responsável</Label>
                              <Input
                                type="text"
                                name="responsavel"
                                id="responsavel"
                                value={formData.responsavel}
                                readOnly={!isEditing}
                                onChange={handleInputChange}
                              />
                            </FormGroup>

                            <FormGroup className="mb-3">
                              <Label htmlFor="telefoneResponsavel" className="form-label">Telefone do Responsável</Label>
                              <Input
                                type="tel"
                                name="telefoneResponsavel"
                                id="telefoneResponsavel"
                                value={formData.telefoneResponsavel}
                                readOnly={!isEditing}
                                onChange={handleInputChange}
                              />
                            </FormGroup>
                          </div>

                          <div className="mb-4">
                            <h5 className="mb-3">Informações de Saúde</h5>
                            <FormGroup className="mb-3">
                              <Label htmlFor="informacoesSaude" className="form-label">Observações de Saúde</Label>
                              <Input
                                type="textarea"
                                name="informacoesSaude"
                                id="informacoesSaude"
                                value={formData.informacoesSaude}
                                rows="4"
                                readOnly={!isEditing}
                                onChange={handleInputChange}
                              />
                            </FormGroup>
                          </div>
                        </Col>
                      </Row>
                    </Form>
                  </TabPane>

                  <TabPane tabId="matriculas">
                    <MatriculasTab
                      clienteId={id}
                      client={clienteAtual}
                      onRemoveEnrollment={handleRemoveEnrollment}
                      removingScheduleId={removingScheduleId}
                    />
                  </TabPane>

                  <TabPane tabId="avaliacoes">
                    <AvaliacoesTab clienteId={id} client={clienteAtual} />
                  </TabPane>
                </TabContent>
              </div>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>

    </React.Fragment>
  )
}

Profile.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(Profile)
