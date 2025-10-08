// src/pages/Clients/Profile/index.js
import React, { useCallback, useMemo, useState, useEffect } from "react"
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
import { useClients, useEnrollments } from "../../../contexts"
import { useImagePreview } from "../../../hooks"
import MatriculasTab from "./MatriculasTab"
import AvaliacoesTab from "./AvaliacoesTab"
import { GENDER_OPTIONS, GENDERS } from "../../../constants/gender"
import { STATUS_OPTIONS, STATUS } from "../../../constants/status"

const INITIAL_FORM_STATE = {
  nome: "",
  email: "",
  telefone: "",
  dataNascimento: "",
  dataCadastro: "",
  ultimoAcesso: "",
  sexo: GENDERS.MALE,
  status: STATUS.ACTIVE,
  cep: "",
  estado: "",
  cidade: "",
  bairro: "",
  endereco: "",
  numero: "",
  responsavel: "",
  telefoneResponsavel: "",
  informacoesSaude: "",
  foto: "",
}

const Profile = ({ setBreadcrumbItems }) => {
  document.title = "Perfil | Painel Swim"

  const { id } = useParams()
  const { clients, loading, error: clientsError, updateClient } = useClients()
  const { withdrawEnrollment } = useEnrollments()
  const {
    previewUrl,
    file: photoFile,
    setFromUrl: setPreviewFromUrl,
    handleInputChange: handlePreviewChange,
    clear: clearPreview,
  } = useImagePreview()
  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [activeTab, setActiveTab] = useState("profile")
  const [removingEnrollmentId, setRemovingEnrollmentId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const clienteAtual = useMemo(
    () => clients.find(client => String(client.id) === String(id)),
    [clients, id]
  )

  const hydrateForm = useCallback(() => {
    if (!clienteAtual) return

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

    setFormData({
      nome: clienteAtual.fullName || `${clienteAtual.firstName || ""} ${clienteAtual.lastName || ""}`.trim(),
      email: clienteAtual.email || "",
      telefone: clienteAtual.phone || clienteAtual.meta?.telefone || "",
      dataNascimento: formatDate(clienteAtual.birthDate || clienteAtual.meta?.dataNascimento),
      dataCadastro: formatDate(clienteAtual.createdAt || clienteAtual.meta?.dataCadastro),
      ultimoAcesso: formatDate(clienteAtual.meta?.ultimoAcesso),
      sexo: clienteAtual.meta?.sexo || clienteAtual.gender || GENDERS.MALE,
      status: clienteAtual.status || STATUS.ACTIVE,
      cep: metaAddress.cep || "",
      estado: metaAddress.estado || "",
      cidade: metaAddress.cidade || "",
      bairro: metaAddress.bairro || "",
      endereco: metaAddress.rua || "",
      numero: metaAddress.numero || "",
      responsavel: metaResponsavel.nome || "",
      telefoneResponsavel: metaResponsavel.telefone || "",
      informacoesSaude: clienteAtual.meta?.informacoesSaude || "",
      foto: clienteAtual.photoUrl || "",
    })

    setPreviewFromUrl(clienteAtual.photoUrl || "")
  }, [clienteAtual, setPreviewFromUrl])

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Clientes", link: "/clients" },
      { title: "Perfil", link: "#" },
    ]
    setBreadcrumbItems("Perfil", breadcrumbItems)
  }, [setBreadcrumbItems])

  useEffect(() => {
    hydrateForm()
  }, [hydrateForm])

  const handlePhotoChange = (event) => {
    handlePreviewChange(event)
  }

  const handleCancel = () => {
    if (!clienteAtual) return
    clearPreview()
    hydrateForm()
  }

  const handleSave = async () => {
    if (!clienteAtual) return

    setIsSaving(true)

    try {
      if (!formData.nome.trim()) {
        throw new Error("Informe o nome do cliente.")
      }
      if (!formData.email.trim()) {
        throw new Error("Informe o e-mail do cliente.")
      }

      const payload = {
        id: clienteAtual.id,
        photoFile,
        photoUrl: previewUrl || formData.foto,
        fullName: formData.nome.trim(),
        firstName: formData.nome.trim().split(" ")[0] || "",
        lastName: formData.nome.trim().split(" ").slice(1).join(" "),
        email: formData.email.trim(),
        phone: formData.telefone.trim(),
        status: formData.status,
        birthDate: formData.dataNascimento || null,
        gender: formData.sexo,
        address: {
          cep: formData.cep,
          estado: formData.estado,
          cidade: formData.cidade,
          bairro: formData.bairro,
          rua: formData.endereco,
          numero: formData.numero,
        },
        meta: {
          dataCadastro: formData.dataCadastro || null,
          ultimoAcesso: formData.ultimoAcesso || null,
          informacoesSaude: formData.informacoesSaude,
          responsavel: {
            nome: formData.responsavel,
            telefone: formData.telefoneResponsavel,
          },
        },
      }

      await updateClient(clienteAtual.id, payload)

      clearPreview()
      hydrateForm()
      toast.success("Perfil atualizado com sucesso!")
    } catch (err) {
      const message = err?.message || "Não foi possível atualizar o cliente."
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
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

  const handleRemoveEnrollment = ({ enrollmentId }) => {
    if (!enrollmentId) {
      toast.error("Não foi possível identificar a matrícula para remover.")
      return
    }

    setRemovingEnrollmentId(enrollmentId)
    withdrawEnrollment({ enrollmentId })
      .then(() => {
        toast.success("Matrícula removida com sucesso!")
      })
      .catch((err) => {
        const message = err?.message || "Não foi possível remover a matrícula."
        toast.error(message)
      })
      .finally(() => {
        setRemovingEnrollmentId(null)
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
              ) : clientsError ? (
                <Alert color="danger" fade={false}>
                  Não foi possível carregar os dados do cliente. {clientsError.message || "Tente novamente."}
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
                                {previewUrl || formData.foto ? (
                                  <img
                                    src={previewUrl || formData.foto}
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
                              <Button size="sm" color="primary" tag="label" className="mb-2" type="button">
                                Escolher imagem
                                <Input
                                  type="file"
                                  hidden
                                  accept="image/png,image/jpeg,image/webp"
                                  onChange={handlePhotoChange}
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
                          <div className="d-flex justify-content-end gap-2 mb-3">
                            <Button color="success" size="sm" onClick={handleSave} type="button" disabled={isSaving}>
                              {isSaving ? (
                                <Spinner size="sm" className="me-2" />
                              ) : (
                                <i className="mdi mdi-check me-1" />
                              )}
                              Salvar
                            </Button>
                            <Button color="secondary" size="sm" onClick={handleCancel} type="button" disabled={isSaving}>
                              <i className="mdi mdi-refresh me-1" />
                              Cancelar
                            </Button>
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
                                    onChange={handleInputChange}
                                  />
                                </FormGroup>
                              </Col>

                              {/* SEXO - rádios controlados */}
                              <Col md={6}>
                                <FormGroup className="mb-3">
                                  <Label className="form-label d-block">Sexo</Label>
                                  <div className="d-flex gap-4">
                                    {GENDER_OPTIONS.map(({ value, label }) => (
                                      <div className="form-check" key={value}>
                                        <Input
                                          className="form-check-input"
                                          type="radio"
                                          name="sexo"
                                          id={`sexo_${value}`}
                                          value={value}
                                          checked={formData.sexo === value}
                                          onChange={handleRadioChange("sexo")}
                                        />
                                        <Label className="form-check-label" htmlFor={`sexo_${value}`}>
                                          {label}
                                        </Label>
                                      </div>
                                    ))}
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
                                    {STATUS_OPTIONS.map(({ value, label }) => (
                                      <div className="form-check" key={value}>
                                        <Input
                                          className="form-check-input"
                                          type="radio"
                                          name="status"
                                          id={`status_${value}`}
                                          value={value}
                                          checked={formData.status === value}
                                          onChange={handleRadioChange("status")}
                                        />
                                        <Label className="form-check-label" htmlFor={`status_${value}`}>
                                          {label}
                                        </Label>
                                      </div>
                                    ))}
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
                      removingEnrollmentId={removingEnrollmentId}
                    />
                  </TabPane>

                  <TabPane tabId="avaliacoes">
                    <AvaliacoesTab clienteId={id} />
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
