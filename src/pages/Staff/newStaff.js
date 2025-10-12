import React, { useState } from "react"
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
  Button
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"

const NewStaff = ({ setBreadcrumbItems }) => {
  document.title = "Novo Funcionário | Painel Swim"

  const [formData, setFormData] = useState({
    foto: "",
    nome: "",
    sobrenome: "",
    dataNascimento: "",
    sexo: "",
    email: "",
    telefone: "",
    cargo: "",
    dataAdmissao: "",
    salario: "",
    cep: "",
    estado: "",
    cidade: "",
    bairro: "",
    endereco: "",
    numero: "",
    especialidades: "",
    informacoesProfissionais: ""
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              <CardTitle tag="h4">Novo Funcionário</CardTitle>
              <p className="text-muted mb-4">
                Preencha os dados pessoais, profissionais e endereço do funcionário.
              </p>

              <Form>
                <Row className="gy-4">
                  {/* Seção lateral para foto */}
                  <Col xl={2} lg={3}>
                    <Card style={{ height: "auto", minHeight: "200px" }}>
                      <CardBody className="text-center p-2">
                        <div className="mb-3" style={{ height: "180px", width: "100%" }}>
                          <img
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face"
                            alt="Funcionário"
                            className="w-100 h-100"
                            style={{ objectFit: "cover", borderRadius: "8px" }}
                          />
                        </div>
                        <Button size="sm" color="primary" tag="label" className="mb-2">
                          Escolher imagem
                          <Input
                            type="file"
                            hidden
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleInputChange}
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
                              placeholder="funcionario@email.com"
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
                      <h5 className="mb-3">Informações profissionais</h5>
                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="cargo">Cargo</Label>
                            <Input
                              id="cargo"
                              name="cargo"
                              type="select"
                              value={formData.cargo}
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
                            <Label for="dataAdmissao">Data de admissão</Label>
                            <Input
                              id="dataAdmissao"
                              name="dataAdmissao"
                              type="date"
                              value={formData.dataAdmissao}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="salario">Salário</Label>
                            <Input
                              id="salario"
                              name="salario"
                              placeholder="R$ 0,00"
                              value={formData.salario}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="especialidades">Especialidades</Label>
                            <Input
                              id="especialidades"
                              name="especialidades"
                              placeholder="Separe por vírgulas (ex: Natação infantil, Treinamento avançado)"
                              value={formData.especialidades}
                              onChange={handleInputChange}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="informacoesProfissionais">Informações profissionais</Label>
                            <Input
                              id="informacoesProfissionais"
                              name="informacoesProfissionais"
                              type="textarea"
                              rows="3"
                              placeholder="Experiência, certificações, observações profissionais"
                              value={formData.informacoesProfissionais}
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

                    <div className="d-flex justify-content-end gap-2">
                      <Button color="secondary" outline>
                        Cancelar
                      </Button>
                      <Button color="primary">
                        Salvar funcionário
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

NewStaff.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(NewStaff)
