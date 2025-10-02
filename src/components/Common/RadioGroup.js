import React from "react"
import { FormGroup, Label, Input } from "reactstrap"

const RadioGroup = ({ label, name, value, onChange, options, disabled = false, className = "" }) => {
  return (
    <FormGroup className={`mb-3 ${className}`}>
      <Label className="form-label d-block">{label}</Label>
      <div className="d-flex gap-4">
        {options.map((option) => (
          <div key={option.value} className="form-check">
            <Input
              className="form-check-input"
              type="radio"
              name={name}
              id={`${name}_${option.value}`}
              value={option.value}
              checked={value === option.value}
              disabled={disabled}
              onChange={(e) => {
                console.log(`${name} change:`, e.target.value)
                onChange(e.target.value)
              }}
            />
            <Label className="form-check-label" htmlFor={`${name}_${option.value}`}>
              {option.label}
            </Label>
          </div>
        ))}
      </div>
    </FormGroup>
  )
}

export default RadioGroup
