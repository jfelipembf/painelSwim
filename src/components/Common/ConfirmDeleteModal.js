import React from "react"
import PropTypes from "prop-types"
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "reactstrap"

const ConfirmDeleteModal = ({
  isOpen,
  title,
  message,
  confirmText = "Excluir",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  loading = false,
}) => (
  <Modal isOpen={isOpen} toggle={onCancel} centered>
    <ModalHeader toggle={onCancel}>{title}</ModalHeader>
    <ModalBody>
      <p className="mb-0">{message}</p>
    </ModalBody>
    <ModalFooter>
      <Button color="secondary" onClick={onCancel} disabled={loading}>
        {cancelText}
      </Button>
      <Button color="danger" onClick={onConfirm} disabled={loading}>
        {loading ? "Excluindo..." : confirmText}
      </Button>
    </ModalFooter>
  </Modal>
)

ConfirmDeleteModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  title: PropTypes.node,
  message: PropTypes.node,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  loading: PropTypes.bool,
}

export default ConfirmDeleteModal
