import React, { useState, useMemo } from "react"
import { Input, Label } from "reactstrap"

const SearchableSelect = ({ 
  label, 
  options = [], 
  value = [], 
  onChange, 
  placeholder = "Buscar...",
  multiple = true,
  required = false 
}) => {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options
    
    return options.filter(option => {
      const displayName = option.fullName || option.name || option.title || ""
      return displayName.toLowerCase().includes(searchTerm.toLowerCase())
    })
  }, [options, searchTerm])

  const getDisplayName = (option) => {
    return option.fullName || option.name || option.title || "Sem nome"
  }

  const handleSelect = (optionId) => {
    if (multiple) {
      const newValue = value.includes(optionId)
        ? value.filter(id => id !== optionId)
        : [...value, optionId]
      onChange(newValue)
    } else {
      onChange([optionId])
    }
  }

  const isSelected = (optionId) => value.includes(optionId)

  return (
    <div className="form-group mb-3">
      <Label>
        {label}
        {required && <span className="text-danger">*</span>}
      </Label>
      
      <Input
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="mb-2"
      />
      
      <div 
        className="border rounded p-2" 
        style={{ 
          maxHeight: "200px", 
          overflowY: "auto",
          backgroundColor: "#ffffff"
        }}
      >
        {filteredOptions.length === 0 ? (
          <p className="text-muted text-center mb-0 py-2">
            Nenhum resultado encontrado
          </p>
        ) : (
          filteredOptions.map((option) => (
            <div
              key={option.id}
              className={`form-check p-2 rounded mb-1 ${
                isSelected(option.id) ? "bg-primary text-white" : "bg-light"
              }`}
              style={{ 
                cursor: "pointer",
                transition: "all 0.2s"
              }}
              onClick={() => handleSelect(option.id)}
              onMouseEnter={(e) => {
                if (!isSelected(option.id)) {
                  e.currentTarget.style.backgroundColor = "#e9ecef"
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected(option.id)) {
                  e.currentTarget.style.backgroundColor = "#f8f9fa"
                }
              }}
            >
              <input
                className="form-check-input"
                type="checkbox"
                checked={isSelected(option.id)}
                onChange={() => {}}
                id={`option-${option.id}`}
                style={{ cursor: "pointer" }}
              />
              <label
                className={`form-check-label ms-2 fw-medium ${
                  isSelected(option.id) ? "text-white" : "text-dark"
                }`}
                htmlFor={`option-${option.id}`}
                style={{ 
                  cursor: "pointer",
                  fontSize: "14px"
                }}
              >
                {getDisplayName(option)}
              </label>
            </div>
          ))
        )}
      </div>
      
      {value.length > 0 && (
        <small className="text-muted d-block mt-1">
          {value.length} selecionado{value.length > 1 ? "s" : ""}
        </small>
      )}
    </div>
  )
}

export default SearchableSelect
