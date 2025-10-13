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
import { GENDER_OPTIONS } from "../../constants/gender"
import { STATUS_OPTIONS } from "../../constants/status"
import { maskCPF, maskRG, maskCEP, maskPhone } from "../../utils/masks"

const MemberFormFields = ({
  formik,
  photoPreview,
  currentMember,
  saving = false,
  cepLoading = false,
  cepError = "",
  handlePhotoSelect,
  handlePhotoRemove,
  handleCepBlur,
  formatDateForInput,
}) => {
  return (
    <Row className="g-3 align-items-start">
      {/* Foto */}
      <Col xl={3} lg={4} md={5} sm={12}>
        <PhotoUpload
          label="Foto"
          previewUrl={photoPreview || currentMember?.photoUrl || ""}
          onFileSelect={handlePhotoSelect}
          onRemove={handlePhotoRemove}
          disabled={saving}
        />
      </Col>

      {/* Campos do Formulário */}
      <Col xl={9} lg={8} md={7} sm={12}>
        <Row className="g-3">
          {/* Primeiro Nome */}
          <Col lg={6} md={6} sm={12}>
            <Label for="firstName">Primeiro nome *</Label>
            <Input
              id="firstName"
              name="firstName"
              value={formik.values.firstName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              invalid={formik.touched.firstName && Boolean(formik.errors.firstName)}
              disabled={saving}
            />
            <FormFeedback>{formik.errors.firstName}</FormFeedback>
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

          {/* Telefone */}
          <Col lg={6} md={6} sm={12}>
            <Label for="phone">Telefone (WhatsApp) *</Label>
            <Input
              id="phone"
              name="phone"
              type="text"
              placeholder="79 99999 9999"
              value={formik.values.phone}
              onChange={e => {
                // Remove tudo que não é número
                const value = e.target.value.replace(/\D/g, '')
                formik.setFieldValue('phone', value)
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.phone && Boolean(formik.errors.phone)}
              disabled={saving}
              maxLength="11"
            />
            <FormFeedback>{formik.errors.phone}</FormFeedback>
            <small className="text-muted">Apenas números (DDD + número)</small>
          </Col>

          {/* Status */}
          <Col lg={6} md={6} sm={12}>
            <Label for="member-status">Status *</Label>
            <Input
              type="select"
              id="member-status"
              name="status"
              value={formik.values.status}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              invalid={formik.touched.status && Boolean(formik.errors.status)}
              disabled={saving}
            >
              <option value="">Selecione</option>
              {STATUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Input>
            <FormFeedback>{formik.errors.status}</FormFeedback>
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
              invalid={formik.touched.gender && Boolean(formik.errors.gender)}
              disabled={saving}
            >
              <option value="">Selecione</option>
              {GENDER_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Input>
            <FormFeedback>{formik.errors.gender}</FormFeedback>
          </Col>

          {/* Data de Nascimento */}
          <Col lg={6} md={6} sm={12}>
            <Label for="birthDate">Data de nascimento</Label>
            <Input
              id="birthDate"
              name="birthDate"
              type="date"
              value={formatDateForInput(formik.values.birthDate)}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              invalid={formik.touched.birthDate && Boolean(formik.errors.birthDate)}
              disabled={saving}
            />
            <FormFeedback>{formik.errors.birthDate}</FormFeedback>
          </Col>

          {/* CPF */}
          <Col lg={6} md={6} sm={12}>
            <Label for="cpf">CPF *</Label>
            <Input
              id="cpf"
              name="cpf"
              value={formik.values.cpf}
              onChange={e => {
                formik.setFieldValue("cpf", maskCPF(e.target.value))
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.cpf && Boolean(formik.errors.cpf)}
              disabled={saving}
              placeholder="000.000.000-00"
              maxLength={14}
            />
            <FormFeedback>{formik.errors.cpf}</FormFeedback>
          </Col>

          {/* RG */}
          <Col lg={6} md={6} sm={12}>
            <Label for="rg">RG</Label>
            <Input
              id="rg"
              name="rg"
              value={formik.values.rg}
              onChange={e => {
                formik.setFieldValue("rg", maskRG(e.target.value))
              }}
              onBlur={formik.handleBlur}
              invalid={formik.touched.rg && Boolean(formik.errors.rg)}
              disabled={saving}
              placeholder="00.000.000-0"
              maxLength={12}
            />
            <FormFeedback>{formik.errors.rg}</FormFeedback>
          </Col>
        </Row>
      </Col>
    </Row>
  )
}

export default MemberFormFields

