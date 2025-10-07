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
  title = "Confirmar exclusão",
  description = "Tem certeza que deseja excluir este item?",
  confirmText = "Excluir",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  isLoading = false,
}) => (
  <Modal isOpen={isOpen} toggle={onCancel} centered>
    <ModalHeader toggle={onCancel}>{title || "Confirmar exclusão"}</ModalHeader>
    <ModalBody>
      {description || "Tem certeza que deseja excluir este item?"}
    </ModalBody>
    <ModalFooter>
      <Button color="secondary" onClick={onCancel} disabled={isLoading}>
        {cancelText || "Cancelar"}
      </Button>
      <Button color="danger" onClick={onConfirm} disabled={isLoading}>
        {isLoading ? "Excluindo..." : (confirmText || "Excluir")}
      </Button>
    </ModalFooter>
  </Modal>
)

ConfirmDeleteModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  title: PropTypes.string,
  description: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
}

export default ConfirmDeleteModal
