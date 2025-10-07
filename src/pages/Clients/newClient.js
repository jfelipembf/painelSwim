import React, { useEffect, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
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
  Spinner,
  Alert,
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import { useClients } from "../../contexts"

const NewClient = ({ setBreadcrumbItems }) => {
  document.title = "Novo Cliente | Painel Swim"

  const { createClient, loading: clientsLoading } = useClients()
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [submitSuccess, setSubmitSuccess] = useState("")

  const [formData, setFormData] = useState({
    foto: "",
    fotoPreview: "",
    fotoFile: null,
    nome: "",
    sobrenome: "",
    dataNascimento: "",
    sexo: "",
    email: "",
    telefone: "",
    cep: "",
    estado: "",
    cidade: "",
    bairro: "",
    endereco: "",
    numero: "",
    responsavel: "",
    telefoneResponsavel: "",
    informacoesSaude: ""
  })

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Clientes", link: "/clients" },
      { title: "Novo", link: "#" },
    ]
    setBreadcrumbItems("Novo Cliente", breadcrumbItems)
  }, [setBreadcrumbItems])

  useEffect(() => () => {
    if (formData.fotoPreview) {
      URL.revokeObjectURL(formData.fotoPreview)
    }
  }, [formData.fotoPreview])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (submitError) setSubmitError("")
    if (submitSuccess) setSubmitSuccess("")
  }

  const disableSubmit = saving || clientsLoading

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              <CardTitle tag="h4">Novo Cliente</CardTitle>
              <p className="text-muted mb-4">
                Preencha os dados pessoais, endereço e informações do cliente.
              </p>

              <Form onSubmit={(e) => e.preventDefault()}>
                <Row className="gy-4">
                  {/* Seção lateral para foto */}
                  <Col xl={2} lg={3}>
                    <Card style={{ height: "auto", minHeight: "200px" }}>
                      <CardBody className="text-center p-2">
                        <div className="mb-3" style={{ height: "180px", width: "100%" }}>
                          {formData.fotoPreview ? (
                            <img
                              src={formData.fotoPreview}
                              alt="Pré-visualização do cliente"
                              className="w-100 h-100"
                              style={{ objectFit: "cover", borderRadius: "8px" }}
                            />
                          ) : (
                            <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-light text-muted" style={{ borderRadius: "8px" }}>
                              Pré-visualização
                            </div>
                          )}
                        </div>
                        <Button size="sm" color="primary" tag="label" className="mb-2" disabled={disableSubmit}>
                          Escolher imagem
                          <Input
                            type="file"
                            hidden
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(event) => {
                              const file = event.target.files?.[0]
                              if (!file) return
                              if (formData.fotoFile && formData.fotoPreview) {
                                URL.revokeObjectURL(formData.fotoPreview)
                              }
                              const preview = URL.createObjectURL(file)
                              setFormData(prev => ({
                                ...prev,
                                fotoFile: file,
                                fotoPreview: preview,
                              }))
                              if (submitError) setSubmitError("")
                              if (submitSuccess) setSubmitSuccess("")
                            }}
                          />
                        </Button>
                        <div>
                          <small className="text-muted d-block">Máx. 5MB</small>
                          <small className="text-muted d-block">JPG ou PNG</small>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>

                  {/* Formulário principal */}
                  <Col xl={10} lg={9}>
                    <div className="mb-4">
                      <h5 className="mb-3">Dados pessoais</h5>
                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="nome">Nome</Label>
                            <Input
                              id="nome"
                              name="nome"
                              placeholder="Nome"
                              value={formData.nome}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="sobrenome">Sobrenome</Label>
                            <Input
                              id="sobrenome"
                              name="sobrenome"
                              placeholder="Sobrenome"
                              value={formData.sobrenome}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="sexo">Sexo</Label>
                            <Input
                              id="sexo"
                              name="sexo"
                              type="select"
                              value={formData.sexo}
                              onChange={handleInputChange}
                            >
                              <option value="">Selecione</option>
                              <option value="masculino">Masculino</option>
                              <option value="feminino">Feminino</option>
                              <option value="outro">Outro</option>
                            </Input>
                          </FormGroup>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="dataNascimento">Data de nascimento</Label>
                            <Input
                              id="dataNascimento"
                              name="dataNascimento"
                              type="date"
                              value={formData.dataNascimento}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="email">Email</Label>
                            <Input
                              id="email"
                              name="email"
                              type="email"
                              placeholder="cliente@email.com"
                              value={formData.email}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="telefone">Telefone</Label>
                            <Input
                              id="telefone"
                              name="telefone"
                              placeholder="(11) 99999-9999"
                              value={formData.telefone}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    </div>

                    <div className="mb-4">
                      <h5 className="mb-3">Endereço</h5>
                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="cep">CEP</Label>
                            <Input
                              id="cep"
                              name="cep"
                              placeholder="00000-000"
                              value={formData.cep}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="estado">Estado</Label>
                            <Input
                              id="estado"
                              name="estado"
                              placeholder="SP"
                              value={formData.estado}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="cidade">Cidade</Label>
                            <Input
                              id="cidade"
                              name="cidade"
                              placeholder="São Paulo"
                              value={formData.cidade}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="bairro">Bairro</Label>
                            <Input
                              id="bairro"
                              name="bairro"
                              placeholder="Centro"
                              value={formData.bairro}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="endereco">Endereço</Label>
                            <Input
                              id="endereco"
                              name="endereco"
                              placeholder="Rua das Flores"
                              value={formData.endereco}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={2}>
                          <FormGroup className="mb-3">
                            <Label for="numero">Número</Label>
                            <Input
                              id="numero"
                              name="numero"
                              placeholder="123"
                              value={formData.numero}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    </div>

                    <div className="mb-4">
                      <h5 className="mb-3">Responsável</h5>
                      <Row>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="responsavel">Nome do Responsável</Label>
                            <Input
                              id="responsavel"
                              name="responsavel"
                              placeholder="Nome completo do responsável"
                              value={formData.responsavel}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="telefoneResponsavel">Telefone do Responsável</Label>
                            <Input
                              id="telefoneResponsavel"
                              name="telefoneResponsavel"
                              placeholder="(11) 99999-9999"
                              value={formData.telefoneResponsavel}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    </div>

                    <div className="mb-4">
                      <h5 className="mb-3">Informações de Saúde</h5>
                      <FormGroup className="mb-3">
                        <Label for="informacoesSaude">Observações de Saúde</Label>
                        <Input
                          id="informacoesSaude"
                          name="informacoesSaude"
                          type="textarea"
                          rows="4"
                          placeholder="Alergias, medicamentos, condições médicas, etc."
                          value={formData.informacoesSaude}
                          onChange={handleInputChange}
                        />
                      </FormGroup>
                    </div>
                  </Col>
                </Row>

                {submitError ? (
                  <Alert color="danger" fade={false} className="mt-3">
                    {submitError}
                  </Alert>
                ) : null}

                {submitSuccess ? (
                  <Alert color="success" fade={false} className="mt-3">
                    {submitSuccess}
                  </Alert>
                ) : null}

                <div className="d-flex justify-content-end gap-2 mt-4">
                  <Button color="secondary" type="button" disabled={disableSubmit} onClick={() => {
                    if (formData.fotoPreview) {
                      URL.revokeObjectURL(formData.fotoPreview)
                    }
                    setFormData({
                      foto: "",
                      fotoPreview: "",
                      fotoFile: null,
                      nome: "",
                      sobrenome: "",
                      dataNascimento: "",
                      sexo: "",
                      email: "",
                      telefone: "",
                      cep: "",
                      estado: "",
                      cidade: "",
                      bairro: "",
                      endereco: "",
                      numero: "",
                      responsavel: "",
                      telefoneResponsavel: "",
                      informacoesSaude: "",
                    })
                    setSubmitError("")
                    setSubmitSuccess("")
                  }}>
                    Limpar
                  </Button>
                  <Button color="primary" type="button" disabled={disableSubmit} onClick={async () => {
                    setSubmitError("")
                    setSubmitSuccess("")

                    if (!formData.nome.trim()) {
                      setSubmitError("Informe o nome do cliente.")
                      return
                    }

                    if (!formData.email.trim()) {
                      setSubmitError("Informe o e-mail do cliente.")
                      return
                    }

                    try {
                      setSaving(true)

                      await createClient({
                        firstName: formData.nome.trim(),
                        lastName: formData.sobrenome.trim(),
                        email: formData.email.trim(),
                        phone: formData.telefone.trim(),
                        birthDate: formData.dataNascimento ? new Date(formData.dataNascimento) : null,
                        status: "ativo",
                        gender: formData.sexo,
                        address: {
                          cep: formData.cep,
                          estado: formData.estado,
                          cidade: formData.cidade,
                          bairro: formData.bairro,
                          rua: formData.endereco,
                          numero: formData.numero,
                        },
                        responsavel: {
                          nome: formData.responsavel,
                          telefone: formData.telefoneResponsavel,
                        },
                        informacoesSaude: formData.informacoesSaude,
                        photoFile: formData.fotoFile,
                        photoUrl: formData.foto,
                      })

                      setSubmitSuccess("Cliente criado com sucesso!")
                      if (formData.fotoPreview) {
                        URL.revokeObjectURL(formData.fotoPreview)
                      }
                      setFormData({
                        foto: "",
                        fotoPreview: "",
                        fotoFile: null,
                        nome: "",
                        sobrenome: "",
                        dataNascimento: "",
                        sexo: "",
                        email: "",
                        telefone: "",
                        cep: "",
                        estado: "",
                        cidade: "",
                        bairro: "",
                        endereco: "",
                        numero: "",
                        responsavel: "",
                        telefoneResponsavel: "",
                        informacoesSaude: "",
                      })
                    } catch (error) {
                      const message = error?.message || "Não foi possível salvar o cliente."
                      setSubmitError(message)
                    } finally {
                      setSaving(false)
                    }
                  }}>
                    {saving ? <Spinner size="sm" className="me-2" /> : null}
                    Salvar Cliente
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

NewClient.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(NewClient)
