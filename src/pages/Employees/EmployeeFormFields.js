import React from "react"
import {
  Col,
  FormFeedback,
  Input,
  Label,
  Row,
  Spinner,
} from "reactstrap"
import PhotoUpload from "../../components/Common/PhotoUpload"
import ToggleSwitch from "../../components/Common/ToggleSwitch"
import { GENDER_OPTIONS } from "../../constants/gender"
import { maskCPF, maskRG, maskCREF, maskCEP, maskPhone } from "../../utils/masks"

const EmployeeFormFields = ({
  formik,
  isProfileView = false,
  photoPreview,
  currentEmployee,
  roles = [],
  saving = false,
  cepLoading = false,
  cepError = "",
  handlePhotoSelect,
  handlePhotoRemove,
  handleCepBlur,
}) => {
  return (
    <Row className="g-3 align-items-start">
      {/* Foto */}
      <Col xl={3} lg={4} md={5} sm={12}>
        <PhotoUpload
          label="Foto"
          previewUrl={photoPreview || currentEmployee?.photoUrl || ""}
          onFileSelect={handlePhotoSelect}
          onRemove={handlePhotoRemove}
          disabled={saving}
        />

        <div className="mt-3">
          <Label className="form-label d-block" htmlFor="employee-status-toggle">Status</Label>
          <ToggleSwitch
            id="employee-status-toggle"
            checked={!!formik.values.active}
            onChange={(next) => {
              formik.setFieldValue("active", next)
              formik.setFieldTouched("active", true, false)
            }}
            disabled={saving}
            labelRight={formik.values.active ? "Ativo" : "Inativo"}
          />
          <small className="text-muted d-block mt-1">
            Desligue para impedir acessos e ocultar o colaborador das listagens.
          </small>
        </div>
      </Col>

      {/* Campos do Formulário */}
      <Col xl={9} lg={8} md={7} sm={12}>
        <Row className="g-3">
          {/* Nome */}
          <Col lg={6} md={6} sm={12}>
            <Label for="name">Nome *</Label>
            <Input
              id="name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              invalid={formik.touched.name && Boolean(formik.errors.name)}
              disabled={saving}
            />
            <FormFeedback>{formik.errors.name}</FormFeedback>
          </Col>

          {/* Sobrenome */}
          <Col lg={6} md={6} sm={12}>
            <Label for="lastName">Sobrenome *</Label>
            <Input
              id="lastName"
              name="lastName"
              value={formik.values.lastName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              invalid={formik.touched.lastName && Boolean(formik.errors.lastName)}
              disabled={saving}
            />
            <FormFeedback>{formik.errors.lastName}</FormFeedback>
          </Col>

          {/* Telefone */}
          <Col lg={6} md={6} sm={12}>
            <Label for="cellphone">Telefone</Label>
            <Input
              id="cellphone"
              name="cellphone"
              value={formik.values.cellphone}
              onChange={e => {
                const masked = maskPhone(e.target.value)
                formik.setFieldValue("cellphone", masked)
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.cellphone && Boolean(formik.errors.cellphone)}
              disabled={saving}
              placeholder="(00) 00000-0000"
            />
            <FormFeedback>{formik.errors.cellphone}</FormFeedback>
          </Col>

          {/* Cargo */}
          <Col lg={6} md={6} sm={12}>
            <Label for="roleId">Cargo *</Label>
            <Input
              type="select"
              id="roleId"
              name="roleId"
              value={formik.values.roleId || ""}
              onChange={e => {
                const selectedRoleId = e.target.value
                const selectedRole = roles.find(role => role.id === selectedRoleId)

                formik.setFieldValue("roleId", selectedRoleId)
                if (selectedRole) {
                  formik.setFieldValue("role", {
                    id: selectedRole.id,
                    name: selectedRole.name,
                    permissions: selectedRole.permissions || [],
                    isSuperAdmin: selectedRole.isSuperAdmin || false,
                  })
                } else {
                  formik.setFieldValue("role", null)
                }
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.roleId && Boolean(formik.errors.roleId)}
              disabled={isProfileView || saving}
            >
              <option value="">Selecione um cargo</option>
              {roles
                .filter(role => role.active)
                .map(role => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
            </Input>
            <FormFeedback>{formik.errors.roleId}</FormFeedback>
          </Col>

          {/* CPF */}
          <Col lg={4} md={6} sm={12}>
            <Label for="cpf">CPF</Label>
            <Input
              id="cpf"
              name="cpf"
              value={formik.values.cpf}
              onChange={e => {
                const masked = maskCPF(e.target.value)
                formik.setFieldValue("cpf", masked)
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.cpf && Boolean(formik.errors.cpf)}
              disabled={saving}
              placeholder="000.000.000-00"
            />
            <FormFeedback>{formik.errors.cpf}</FormFeedback>
          </Col>

          {/* RG */}
          <Col lg={4} md={6} sm={12}>
            <Label for="rg">RG</Label>
            <Input
              id="rg"
              name="rg"
              value={formik.values.rg}
              onChange={e => {
                const masked = maskRG(e.target.value)
                formik.setFieldValue("rg", masked)
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.rg && Boolean(formik.errors.rg)}
              disabled={saving}
              placeholder="00.000.000-0"
            />
            <FormFeedback>{formik.errors.rg}</FormFeedback>
          </Col>

          {/* CREF */}
          <Col lg={4} md={6} sm={12}>
            <Label for="cref">CREF</Label>
            <Input
              id="cref"
              name="cref"
              value={formik.values.cref}
              onChange={e => {
                const masked = maskCREF(e.target.value)
                formik.setFieldValue("cref", masked)
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.cref && Boolean(formik.errors.cref)}
              disabled={saving}
              placeholder="123456-G/SP"
            />
            <FormFeedback>{formik.errors.cref}</FormFeedback>
          </Col>

          {/* Data de Nascimento */}
          <Col lg={6} md={6} sm={12}>
            <Label for="birthday">Data de nascimento</Label>
            <Input
              id="birthday"
              name="birthday"
              type="date"
              value={formik.values.birthday}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>

          {/* Gênero */}
          <Col lg={6} md={6} sm={12}>
            <Label for="gender">Gênero</Label>
            <Input
              type="select"
              id="gender"
              name="gender"
              value={formik.values.gender}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            >
              <option value="">Selecione</option>
              {GENDER_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Input>
          </Col>

          {/* Email */}
          <Col lg={6} md={6} sm={12}>
            <Label for="email">E-mail *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              invalid={formik.touched.email && Boolean(formik.errors.email)}
              disabled={saving}
            />
            <FormFeedback>{formik.errors.email}</FormFeedback>
          </Col>

          {/* Senha */}
          <Col lg={6} md={6} sm={12}>
            <Label for="password">Senha{!isProfileView && " *"}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              invalid={formik.touched.password && Boolean(formik.errors.password)}
              disabled={saving}
              placeholder={isProfileView ? "Deixe em branco para manter a atual" : "Mínimo 6 caracteres"}
            />
            <FormFeedback>{formik.errors.password}</FormFeedback>
          </Col>

          {/* CEP */}
          <Col lg={4} md={6} sm={12}>
            <Label for="zipCode">CEP</Label>
            <div className="position-relative">
              <Input
                id="zipCode"
                name="zipCode"
                value={formik.values.zipCode}
                onChange={e => {
                  const masked = maskCEP(e.target.value)
                  formik.setFieldValue("zipCode", masked)
                }}
                onBlur={handleCepBlur}
                invalid={Boolean(cepError)}
                disabled={saving || cepLoading}
                placeholder="00000-000"
              />
              {cepLoading && (
                <Spinner
                  size="sm"
                  className="position-absolute top-50 end-0 translate-middle-y me-2"
                />
              )}
              {cepError && <FormFeedback>{cepError}</FormFeedback>}
            </div>
          </Col>

          {/* Endereço */}
          <Col lg={8} md={6} sm={12}>
            <Label for="address">Endereço</Label>
            <Input
              id="address"
              name="address"
              value={formik.values.address}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>

          {/* Número */}
          <Col lg={4} md={6} sm={12}>
            <Label for="number">Número</Label>
            <Input
              id="number"
              name="number"
              value={formik.values.number}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>

          {/* Bairro */}
          <Col lg={4} md={6} sm={12}>
            <Label for="neighborhood">Bairro</Label>
            <Input
              id="neighborhood"
              name="neighborhood"
              value={formik.values.neighborhood}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>

          {/* Complemento */}
          <Col lg={4} md={6} sm={12}>
            <Label for="complement">Complemento</Label>
            <Input
              id="complement"
              name="complement"
              value={formik.values.complement}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>

          {/* Cidade */}
          <Col lg={6} md={6} sm={12}>
            <Label for="city">Cidade</Label>
            <Input
              id="city"
              name="city"
              value={formik.values.city}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>

          {/* Estado */}
          <Col lg={6} md={6} sm={12}>
            <Label for="state">Estado</Label>
            <Input
              id="state"
              name="state"
              value={formik.values.state}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
              placeholder="UF"
              maxLength={2}
            />
          </Col>

          {/* País */}
          <Col lg={6} md={6} sm={12}>
            <Label for="country">País</Label>
            <Input
              id="country"
              name="country"
              value={formik.values.country}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>

          {/* Passaporte */}
          <Col lg={6} md={6} sm={12}>
            <Label for="passport">Passaporte</Label>
            <Input
              id="passport"
              name="passport"
              value={formik.values.passport}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={saving}
            />
          </Col>
        </Row>
      </Col>
    </Row>
  )
}

export default EmployeeFormFields
