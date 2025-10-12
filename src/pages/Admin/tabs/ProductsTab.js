import React, { useEffect, useMemo, useState } from "react"
import {
  Badge,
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
  Table,
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"

import ConfirmDeleteModal from "../../../components/Common/ConfirmDeleteModal"
import { useAdmin } from "../../../modules/admin/admin.context"
import {
  ADMIN_PRODUCT_DEFAULT,
  ADMIN_PRODUCT_TABLE_COLUMNS,
} from "../../../modules/admin/admin.types"

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const formatCurrency = value => {
  const number = Number(value)
  if (Number.isNaN(number)) return "—"
  return number.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

const ProductsTab = () => {
  const {
    products,
    productsLoading,
    currentProduct,
    currentProductLoading,
    loadProducts,
    loadProduct,
    saveProduct,
    deactivateProduct,
    deleteProduct,
    clearProduct,
    saving,
  } = useAdmin()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" })

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    if (editingId) {
      loadProduct(editingId)
    } else {
      clearProduct()
    }
  }, [editingId, loadProduct, clearProduct])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string().required("Informe o nome do produto"),
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      ...currentProduct,
      tags: (currentProduct.tags || []).join(", "),
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          ...values,
          price: Number(values.price) || 0,
          stockQuantity: Number(values.stockQuantity) || 0,
          active: Boolean(values.active),
          tags: values.tags
            ? values.tags.split(",").map(tag => tag.trim()).filter(Boolean)
            : [],
        }
        await saveProduct(payload)
        await loadProducts()
        setEditingId(null)
        clearProduct()
        resetForm({ values: { ...ADMIN_PRODUCT_DEFAULT, tags: "" } })
      } catch (error) {}
    },
  })

  const handleDeactivate = async id => {
    await deactivateProduct(id)
    await loadProducts()
  }

  const handleOpenDelete = product => {
    setDeleteModal({ isOpen: true, id: product.id, name: product.name })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await deleteProduct(deleteModal.id)
    await loadProducts()
    handleCloseDelete()
  }

  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <h5 className="mb-3">Produtos cadastrados</h5>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    {ADMIN_PRODUCT_TABLE_COLUMNS.map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {productsLoading ? (
                    <tr>
                      <td colSpan={ADMIN_PRODUCT_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={ADMIN_PRODUCT_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Nenhum produto cadastrado.
                      </td>
                    </tr>
                  ) : (
                    products.map(product => (
                      <tr key={product.id}>
                        <td>{product.name || "—"}</td>
                        <td>{formatCurrency(product.price)}</td>
                        <td>{product.stockQuantity ?? 0}</td>
                        <td>
                          <StatusBadge active={product.active} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <Button size="sm" color="primary" onClick={() => setEditingId(product.id)}>
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              outline
                              onClick={() => handleDeactivate(product.id)}
                            >
                              Inativar
                            </Button>
                            <Button size="sm" color="danger" onClick={() => handleOpenDelete(product)}>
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
              <h5 className="mb-0">{editingId ? "Editar produto" : "Novo produto"}</h5>
              {currentProductLoading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="product-name">Nome *</Label>
                <Input
                  id="product-name"
                  name="name"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.name && Boolean(formik.errors.name)}
                />
                <FormFeedback>{formik.errors.name}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="product-description">Descrição</Label>
                <Input
                  id="product-description"
                  name="description"
                  type="textarea"
                  rows={3}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>

              <Row className="g-3">
                <Col md={6}>
                  <Label for="product-price">Preço</Label>
                  <Input
                    id="product-price"
                    name="price"
                    type="number"
                    min={0}
                    step="0.01"
                    value={formik.values.price}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </Col>
                <Col md={6}>
                  <Label for="product-stock">Estoque</Label>
                  <Input
                    id="product-stock"
                    name="stockQuantity"
                    type="number"
                    min={0}
                    value={formik.values.stockQuantity}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </Col>
              </Row>

              <div className="mb-3 mt-3">
                <Label for="product-sku">SKU</Label>
                <Input
                  id="product-sku"
                  name="sku"
                  value={formik.values.sku}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </div>

              <div className="mb-3">
                <Label for="product-tags">Tags (separadas por vírgula)</Label>
                <Input
                  id="product-tags"
                  name="tags"
                  value={formik.values.tags}
                  onChange={formik.handleChange}
                />
              </div>

              <div className="form-check form-switch mb-4">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="product-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="product-active">
                  Ativo
                </Label>
              </div>

              <div className="d-flex gap-2">
                <Button type="submit" color="primary" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
                {editingId && (
                  <Button
                    type="button"
                    color="light"
                    onClick={() => {
                      setEditingId(null)
                      clearProduct()
                      formik.resetForm({ values: { ...ADMIN_PRODUCT_DEFAULT, tags: "" } })
                    }}
                  >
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
        title="Excluir produto"
        message={`Tem certeza que deseja excluir "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />
    </Row>
  )
}

export default ProductsTab
