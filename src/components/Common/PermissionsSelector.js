/**
 * PERMISSIONS SELECTOR - Componente para seleção de permissões
 * Usado no formulário de cargos para definir permissões
 */

import React, { useState } from 'react'
import PropTypes from 'prop-types'
import {
  Card,
  CardBody,
  FormGroup,
  Label,
  Input,
  Row,
  Col,
  Badge,
  Collapse,
  Button
} from 'reactstrap'
import { PERMISSION_STRUCTURE, PERMISSION_LABELS } from '../../constants/permissions'

const PermissionsSelector = ({ 
  selectedPermissions = [], 
  onChange,
  disabled = false 
}) => {
  const [expandedModules, setExpandedModules] = useState({})

  /**
   * Toggle expansão de módulo
   */
  const toggleModule = (moduleName) => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleName]: !prev[moduleName]
    }))
  }

  /**
   * Verifica se permissão está selecionada
   */
  const isPermissionSelected = (permission) => {
    return selectedPermissions.includes(permission)
  }

  /**
   * Toggle permissão individual
   */
  const togglePermission = (permission) => {
    if (disabled) return

    const newPermissions = isPermissionSelected(permission)
      ? selectedPermissions.filter(p => p !== permission)
      : [...selectedPermissions, permission]

    onChange(newPermissions)
  }

  /**
   * Seleciona todas as permissões de um módulo
   */
  const selectAllModulePermissions = (permissions) => {
    if (disabled) return

    const allSelected = permissions.every(p => isPermissionSelected(p))
    
    if (allSelected) {
      // Desmarcar todas
      const newPermissions = selectedPermissions.filter(p => !permissions.includes(p))
      onChange(newPermissions)
    } else {
      // Marcar todas
      const newPermissions = [...new Set([...selectedPermissions, ...permissions])]
      onChange(newPermissions)
    }
  }

  /**
   * Verifica se todas as permissões do módulo estão selecionadas
   */
  const areAllModulePermissionsSelected = (permissions) => {
    return permissions.every(p => isPermissionSelected(p))
  }

  /**
   * Verifica se alguma permissão do módulo está selecionada
   */
  const areSomeModulePermissionsSelected = (permissions) => {
    return permissions.some(p => isPermissionSelected(p)) && 
           !areAllModulePermissionsSelected(permissions)
  }

  /**
   * Renderiza checkbox de permissão
   */
  const renderPermissionCheckbox = (permission) => {
    const isSelected = isPermissionSelected(permission)
    const label = PERMISSION_LABELS[permission] || permission

    return (
      <FormGroup check key={permission} className="mb-1">
        <Label check className="d-flex align-items-center small">
          <Input
            type="checkbox"
            checked={isSelected}
            onChange={() => togglePermission(permission)}
            disabled={disabled}
            className="me-2"
            style={{ transform: 'scale(0.9)' }}
          />
          <span className={disabled ? 'text-muted' : ''}>
            {label}
          </span>
        </Label>
      </FormGroup>
    )
  }

  /**
   * Renderiza submódulo (ex: Áreas, Cargos dentro de Administrativo)
   */
  const renderSubmodule = (submodule, parentModule) => {
    const allSelected = areAllModulePermissionsSelected(submodule.permissions)
    const someSelected = areSomeModulePermissionsSelected(submodule.permissions)

    return (
      <div key={submodule.name} className="mb-2 ms-2">
        <div className="d-flex align-items-center mb-1">
          <FormGroup check className="mb-0 me-2">
            <Input
              type="checkbox"
              checked={allSelected}
              onChange={() => selectAllModulePermissions(submodule.permissions)}
              disabled={disabled}
              ref={input => {
                if (input) input.indeterminate = someSelected
              }}
              style={{ transform: 'scale(0.9)' }}
            />
          </FormGroup>
          <span className="mb-0 fw-semibold small">
            {submodule.name}
            {someSelected && !allSelected && (
              <Badge color="info" className="ms-2" pill style={{ fontSize: '0.65rem' }}>
                Parcial
              </Badge>
            )}
          </span>
        </div>
        <div className="ms-4">
          {submodule.permissions.map(permission => 
            renderPermissionCheckbox(permission)
          )}
        </div>
      </div>
    )
  }

  /**
   * Renderiza módulo principal
   */
  const renderModule = (module) => {
    const moduleKey = module.module
    const isExpanded = expandedModules[moduleKey] !== false // Expandido por padrão

    // Coleta todas as permissões do módulo (incluindo submódulos)
    let allModulePermissions = []
    if (module.permissions) {
      allModulePermissions = [...module.permissions]
    }
    if (module.submodules) {
      module.submodules.forEach(sub => {
        allModulePermissions = [...allModulePermissions, ...sub.permissions]
      })
    }

    const allSelected = areAllModulePermissionsSelected(allModulePermissions)
    const someSelected = areSomeModulePermissionsSelected(allModulePermissions)
    const selectedCount = allModulePermissions.filter(p => isPermissionSelected(p)).length

    return (
      <Card key={moduleKey} className="mb-2 border">
        <CardBody className="p-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center">
              <FormGroup check className="mb-0 me-2">
                <Input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => selectAllModulePermissions(allModulePermissions)}
                  disabled={disabled}
                  ref={input => {
                    if (input) input.indeterminate = someSelected
                  }}
                />
              </FormGroup>
              <div>
                <h6 className="mb-0 d-flex align-items-center">
                  {module.icon && <i className={`mdi ${module.icon} me-2`} />}
                  {module.module}
                  {selectedCount > 0 && (
                    <Badge color="primary" className="ms-2" pill style={{ fontSize: '0.7rem' }}>
                      {selectedCount}/{allModulePermissions.length}
                    </Badge>
                  )}
                </h6>
              </div>
            </div>
            <Button
              color="link"
              size="sm"
              onClick={() => toggleModule(moduleKey)}
              className="text-decoration-none p-0"
            >
              <i className={`mdi mdi-chevron-${isExpanded ? 'up' : 'down'}`} />
            </Button>
          </div>

          <Collapse isOpen={isExpanded}>
            {/* Permissões diretas do módulo */}
            {module.permissions && module.permissions.length > 0 && (
              <div className="mb-2 ms-2">
                {module.permissions.map(permission => 
                  renderPermissionCheckbox(permission)
                )}
              </div>
            )}

            {/* Submódulos */}
            {module.submodules && module.submodules.length > 0 && (
              <div className="ms-1">
                {module.submodules.map(submodule => 
                  renderSubmodule(submodule, module)
                )}
              </div>
            )}
          </Collapse>
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="permissions-selector">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h6 className="mb-1">Permissões do Cargo</h6>
          <p className="text-muted small mb-0">
            Selecione as permissões
          </p>
        </div>
        <Badge color="secondary" pill>
          {selectedPermissions.length}
        </Badge>
      </div>

      <div style={{ maxHeight: '500px', overflowY: 'auto', overflowX: 'hidden' }}>
        {PERMISSION_STRUCTURE.map(module => renderModule(module))}
      </div>
    </div>
  )
}

PermissionsSelector.propTypes = {
  selectedPermissions: PropTypes.arrayOf(PropTypes.string),
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool
}

export default PermissionsSelector
