// src/pages/Staff/staffProfile/index.js
import React, { useState, useEffect } from "react"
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
} from "reactstrap"

import { setBreadcrumbItems } from "../../../store/Breadcrumb/actions"

const StaffProfile = ({ setBreadcrumbItems }) => {
  document.title = "Perfil do Funcionário | Painel Swim"

  const { id } = useParams()
  const [isEditing, setIsEditing] = useState(false)

  // fonte única do form
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    dataNascimento: "",
    dataAdmissao: "",
    ultimoAcesso: "",
    sexo: "masculino",
    status: "ativo",
    cargo: "",
    salario: "",
    especialidades: "",
    cep: "01234-567",
    estado: "SP",
    cidade: "São Paulo",
    bairro: "Centro",
    endereco: "Rua das Flores",
    numero: "123",
    informacoesProfissionais: "",
    foto: "",
  })

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Funcionários", link: "/staff" },
      { title: "Perfil", link: "#" },
    ]
    setBreadcrumbItems("Perfil do Funcionário", breadcrumbItems)
  }, [setBreadcrumbItems])

 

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

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              {/* Evita submit acidental que resetaria o estado */}
              <Form onSubmit={(e) => e.preventDefault()}>
                <Row className="gy-4">
                  <Col xl={2} lg={3}>
                    <Card style={{ height: "auto", minHeight: "200px" }}>
                      <CardBody className="text-center p-2">
                        <div className="mb-3" style={{ height: "180px", width: "100%" }}>
                          <img
                            src={`${formData.foto}?random=${id}`}
                            alt="Funcionário"
                            className="w-100 h-100"
                            style={{ objectFit: "cover", borderRadius: "8px" }}
                          />
                        </div>
                        <h5 className="mb-2">{formData.nome}</h5>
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
                        <Col md={4}>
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
                        <Col md={4}>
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
                        <Col md={4}>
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
                      </Row>

                      <Row>
                        <Col md={4}>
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
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label htmlFor="dataAdmissao" className="form-label">Data de Admissão</Label>
                            <Input
                              type="date"
                              name="dataAdmissao"
                              id="dataAdmissao"
                              value={formData.dataAdmissao}
                              readOnly={!isEditing}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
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
                      </Row>

                      {/* SEXO - rádios controlados */}
                      <Row>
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
                      <h5 className="mb-3">Informações profissionais</h5>
                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label htmlFor="cargo" className="form-label">Cargo</Label>
                            <Input
                              type="select"
                              name="cargo"
                              id="cargo"
                              value={formData.cargo}
                              disabled={!isEditing}
                              onChange={handleInputChange}
                            >
                              <option value="">Selecione</option>
                              <option value="Professor">Professor</option>
                              <option value="Coordenador">Coordenador</option>
                              <option value="Recepcionista">Recepcionista</option>
                              <option value="Administrador">Administrador</option>
                              <option value="Estagiario">Estagiário</option>
                            </Input>
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label htmlFor="salario" className="form-label">Salário</Label>
                            <Input
                              type="text"
                              name="salario"
                              id="salario"
                              placeholder="R$ 0,00"
                              value={formData.salario}
                              readOnly={!isEditing}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label htmlFor="especialidades" className="form-label">Especialidades</Label>
                            <Input
                              type="text"
                              name="especialidades"
                              id="especialidades"
                              placeholder="Separe por vírgulas"
                              value={formData.especialidades}
                              readOnly={!isEditing}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>

                      <FormGroup className="mb-3">
                        <Label htmlFor="informacoesProfissionais" className="form-label">Informações profissionais</Label>
                        <Input
                          type="textarea"
                          name="informacoesProfissionais"
                          id="informacoesProfissionais"
                          value={formData.informacoesProfissionais}
                          rows="3"
                          readOnly={!isEditing}
                          onChange={handleInputChange}
                        />
                      </FormGroup>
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

StaffProfile.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(StaffProfile)
