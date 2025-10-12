import React from "react"
import PropTypes from "prop-types"
import { Button, Card, CardBody, Input } from "reactstrap"

const PhotoUpload = ({
  label = "Foto",
  previewUrl,
  onFileSelect,
  onRemove,
  disabled = false,
  accept = "image/png,image/jpeg,image/webp",
  helperText = "Máx. 5MB | JPG, PNG ou WEBP",
}) => {
  const handleChange = event => {
    const file = event.target.files?.[0]
    if (file && onFileSelect) {
      onFileSelect(file)
    }
    event.target.value = ""
  }

  return (
    <Card className="border shadow-sm h-100">
      <CardBody className="p-3 d-flex flex-column">
        <div className="mb-2">
          <label className="form-label mb-0 fw-semibold text-muted text-uppercase" style={{ fontSize: 12 }}>
            {label}
          </label>
        </div>

        <div
          className="flex-grow-1 d-flex align-items-center justify-content-center mb-3"
          style={{ minHeight: 180, borderRadius: 8, overflow: "hidden", background: previewUrl ? "transparent" : "var(--bs-light)" }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Pré-visualização"
              className="w-100 h-100"
              style={{ objectFit: "cover" }}
            />
          ) : (
            <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted">
              Pré-visualização
            </div>
          )}
        </div>

        <div className="d-grid gap-2">
          <Button size="sm" color="primary" tag="label" disabled={disabled} className="w-100">
            Escolher imagem
            <Input type="file" hidden accept={accept} onChange={handleChange} disabled={disabled} />
          </Button>
          {onRemove ? (
            <Button
              size="sm"
              color="link"
              className="text-danger p-0"
              type="button"
              onClick={onRemove}
              disabled={disabled}
            >
              Remover foto
            </Button>
          ) : null}
          <small className="text-muted text-center">{helperText}</small>
        </div>
      </CardBody>
    </Card>
  )
}

PhotoUpload.propTypes = {
  label: PropTypes.string,
  previewUrl: PropTypes.string,
  onFileSelect: PropTypes.func,
  onRemove: PropTypes.func,
  disabled: PropTypes.bool,
  accept: PropTypes.string,
  helperText: PropTypes.string,
}

export default PhotoUpload
