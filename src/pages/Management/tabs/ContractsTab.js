/**
 * CONTRACTS TAB - Aba de Contratos no Gerencial
 */

import React, { useEffect, useState, useMemo } from 'react'
import {
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Form,
  Label,
  Input,
  FormFeedback,
  Badge,
  Table,
  Spinner
} from 'reactstrap'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import ConfirmDeleteModal from '../../../components/Common/ConfirmDeleteModal'
import { useContracts } from '../../../modules/contracts/contracts.context'
import { CONTRACT_DEFAULT } from '../../../modules/contracts/contracts.types'
import { formatDuration, formatCurrency } from '../../../modules/contracts/contracts.domain'

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const ContractsTab = () => {
  const {
    contracts,
    loading,
    loadContracts,
    addContract,
    editContract,
    removeContract
  } = useContracts()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    id: null,
    name: ''
  })

  useEffect(() => {
    loadContracts()
  }, [loadContracts])

  const showLoadingState = loading && contracts.length === 0
  const showEmptyState = !loading && contracts.length === 0

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string().required("Informe o nome do contrato"),
        duration: Yup.number()
          .required("Informe a duração")
          .positive("Duração deve ser maior que zero")
          .integer("Duração deve ser um número inteiro"),
        value: Yup.number()
          .required("Informe o valor")
          .positive("Valor deve ser maior que zero")
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: editingId
      ? contracts.find(c => c.id === editingId) || CONTRACT_DEFAULT
      : CONTRACT_DEFAULT,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (editingId) {
          await editContract(editingId, values)
        } else {
          await addContract(values)
        }
        setEditingId(null)
        resetForm({ values: CONTRACT_DEFAULT })
      } catch (error) {
        console.error('Erro ao salvar contrato:', error)
      }
    },
  })

  const handleEdit = (contract) => {
    setEditingId(contract.id)
  }

  const handleOpenDelete = (contract) => {
    setDeleteModal({ isOpen: true, id: contract.id, name: contract.name })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: '' })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await removeContract(deleteModal.id)
    handleCloseDelete()
  }

  const handleCancel = () => {
    setEditingId(null)
    formik.resetForm({ values: CONTRACT_DEFAULT })
  }

  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Contratos</h5>
            </div>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    <th>Nome do Contrato</th>
                    <th>Duração</th>
                    <th>Valor</th>
                    <th>Status</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {showLoadingState ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : showEmptyState ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4">
                        Nenhum contrato cadastrado.
                      </td>
                    </tr>
                  ) : (
                    contracts.map(contract => (
                      <tr key={contract.id}>
                        <td>{contract.name}</td>
                        <td>{formatDuration(contract.duration, contract.durationUnit)}</td>
                        <td>{formatCurrency(contract.value)}</td>
                        <td>
                          <StatusBadge active={contract.active} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <Button
                              size="sm"
                              color="primary"
                              onClick={() => handleEdit(contract)}
                            >
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              onClick={() => handleOpenDelete(contract)}
                            >
                              Excluir
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </CardBody>
        </Card>
      </Col>

      <Col lg={5}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">
                {editingId ? 'Editar contrato' : 'Novo contrato'}
              </h5>
              {loading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="contract-name">Nome do Contrato *</Label>
                <Input
                  id="contract-name"
                  name="name"
                  type="text"
                  value={formik.values.name ?? ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.name && Boolean(formik.errors.name)}
                  placeholder="Ex: Plano Mensal"
                />
                <FormFeedback>{formik.errors.name}</FormFeedback>
              </div>

              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <Label for="contract-duration">Duração *</Label>
                    <Input
                      id="contract-duration"
                      name="duration"
                      type="number"
                      value={formik.values.duration ?? ''}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.duration && Boolean(formik.errors.duration)}
                      placeholder="Ex: 1, 3, 6, 12"
                    />
                    <FormFeedback>{formik.errors.duration}</FormFeedback>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <Label for="contract-duration-unit">Unidade</Label>
                    <Input
                      id="contract-duration-unit"
                      name="durationUnit"
                      type="select"
                      value={formik.values.durationUnit ?? ''}
                      onChange={formik.handleChange}
                    >
                      <option value="days">Dias</option>
                      <option value="months">Meses</option>
                      <option value="years">Anos</option>
                    </Input>
                  </div>
                </Col>
              </Row>

              <div className="mb-3">
                <Label for="contract-value">Valor (R$) *</Label>
                <Input
                  id="contract-value"
                  name="value"
                  type="number"
                  step="0.01"
                  value={formik.values.value ?? ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.value && Boolean(formik.errors.value)}
                  placeholder="Ex: 150.00"
                />
                <FormFeedback>{formik.errors.value}</FormFeedback>
              </div>

              <div className="form-check form-switch mb-4">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="contract-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="contract-active">
                  Ativo
                </Label>
              </div>

              <div className="d-flex gap-2">
                <Button type="submit" color="primary" disabled={loading}>
                  {loading ? "Salvando..." : "Salvar"}
                </Button>
                {editingId && (
                  <Button type="button" color="light" onClick={handleCancel}>
                    Cancelar
                  </Button>
                )}
              </div>
            </Form>
          </CardBody>
        </Card>
      </Col>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        title="Excluir contrato"
        message={`Tem certeza que deseja excluir o contrato "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={loading}
      />
    </Row>
  )
}

export default ContractsTab
