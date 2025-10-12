/**
 * MEMBER SELECT - Componente de seleção de membro com busca
 */

import React, { useState, useEffect, useRef } from 'react'
import {
  Input,
  Label,
  FormFeedback,
  Spinner,
  ListGroup,
  ListGroupItem
} from 'reactstrap'
import { useMembers } from '../../modules/members/members.context'

const MemberSelect = ({
  value,
  onChange,
  onMemberSelect,
  invalid,
  error,
  label = "Cliente",
  required = false,
  placeholder = "Digite para buscar ou selecionar um cliente..."
}) => {
  const { members, loadMembers, listLoading } = useMembers()
  const [searchTerm, setSearchTerm] = useState(value || '')
  const [showDropdown, setShowDropdown] = useState(false)
  const [filteredMembers, setFilteredMembers] = useState([])
  const isSelectingRef = useRef(false)
  const memberSelectedRef = useRef(false)

  useEffect(() => {
    loadMembers()
  }, [loadMembers])

  // Sincronizar searchTerm com value externo
  useEffect(() => {
    if (value !== searchTerm) {
      setSearchTerm(value || '')
      // Se o valor mudou externamente, resetar flag de seleção
      memberSelectedRef.current = false
    }
  }, [value])

  useEffect(() => {
    // Se um membro foi selecionado, não filtrar
    if (memberSelectedRef.current) {
      setFilteredMembers([])
      setShowDropdown(false)
      return
    }

    if (searchTerm.trim() === '') {
      setFilteredMembers([])
      setShowDropdown(false)
      return
    }

    const term = searchTerm.toLowerCase()
    const filtered = members.filter(member => 
      member.fullName?.toLowerCase().includes(term) ||
      member.phone?.includes(term) ||
      member.email?.toLowerCase().includes(term)
    ).slice(0, 10) // Limitar a 10 resultados

    setFilteredMembers(filtered)
    setShowDropdown(filtered.length > 0)
  }, [searchTerm, members])

  const handleInputChange = (e) => {
    const newValue = e.target.value
    // Resetar flag quando usuário digita
    memberSelectedRef.current = false
    setSearchTerm(newValue)
    onChange(newValue)
  }

  const handleSelectMember = (member) => {
    console.log('Selecionando membro:', member)
    
    // Marcar que está selecionando e que um membro foi selecionado
    isSelectingRef.current = true
    memberSelectedRef.current = true
    
    // Fechar dropdown imediatamente
    setShowDropdown(false)
    setFilteredMembers([])
    
    // Atualizar valores
    setSearchTerm(member.fullName)
    onChange(member.fullName)
    
    // Chamar callback com dados do membro
    if (onMemberSelect) {
      const memberData = {
        name: member.fullName,
        phone: member.phone || '',
        email: member.email || '',
        memberId: member.id,
        memberPhoto: member.photoUrl || ''
      }
      console.log('Enviando dados do membro:', memberData)
      onMemberSelect(memberData)
    }
    
    // Resetar flag após um momento
    setTimeout(() => {
      isSelectingRef.current = false
    }, 100)
  }

  const handleBlur = () => {
    // Não fechar se estiver selecionando
    if (isSelectingRef.current) {
      return
    }
    
    // Fechar dropdown
    setTimeout(() => {
      setShowDropdown(false)
    }, 150)
  }

  return (
    <div className="mb-3">
      <Label>
        {label}
        {required && <span className="text-danger">*</span>}
      </Label>
      <div className="position-relative">
        <Input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => {
            if (searchTerm && filteredMembers.length > 0) {
              setShowDropdown(true)
            }
          }}
          onBlur={handleBlur}
          invalid={invalid}
          placeholder={placeholder}
        />
        {listLoading && (
          <div className="position-absolute end-0 top-50 translate-middle-y me-2">
            <Spinner size="sm" />
          </div>
        )}
        {error && <FormFeedback>{error}</FormFeedback>}
        
        {showDropdown && (
          <ListGroup 
            className="position-absolute w-100 mt-1 shadow-sm" 
            style={{ 
              maxHeight: '300px', 
              overflowY: 'auto',
              zIndex: 1000 
            }}
          >
            {filteredMembers.map(member => (
              <ListGroupItem
                key={member.id}
                action
                onMouseDown={(e) => {
                  e.preventDefault()
                  handleSelectMember(member)
                }}
                className="d-flex align-items-center"
                style={{ cursor: 'pointer' }}
              >
                {member.photoUrl && (
                  <img
                    src={member.photoUrl}
                    alt={member.fullName}
                    className="rounded-circle me-2"
                    style={{ width: '32px', height: '32px', objectFit: 'cover' }}
                  />
                )}
                <div className="flex-grow-1">
                  <div className="fw-medium">{member.fullName}</div>
                  <small className="text-muted">
                    {member.phone && <span className="me-2">{member.phone}</span>}
                    {member.email && <span>{member.email}</span>}
                  </small>
                </div>
              </ListGroupItem>
            ))}
          </ListGroup>
        )}
      </div>
    </div>
  )
}

export default MemberSelect
