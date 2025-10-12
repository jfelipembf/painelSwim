/**
 * CONTRACTS CONTEXT - Context para gerenciar estado de Contratos
 */

import React, { createContext, useContext, useState, useCallback } from 'react'
import {
  fetchContracts,
  fetchContractById,
  createContract,
  updateContract,
  deleteContract
} from './contracts.db'
import {
  validateContractData,
  formatContractData
} from './contracts.domain'

const ContractsContext = createContext()

export const ContractsProvider = ({ children }) => {
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Carrega todos os contratos
   */
  const loadContracts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchContracts()
      setContracts(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Carrega um contrato por ID
   */
  const loadContractById = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchContractById(id)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Cria um novo contrato
   */
  const addContract = useCallback(async (contractData) => {
    setLoading(true)
    setError(null)
    try {
      // Validar dados
      const errors = validateContractData(contractData)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      // Formatar dados
      const formattedData = formatContractData(contractData)

      // Criar contrato
      const id = await createContract(formattedData)

      // Recarregar lista
      await loadContracts()

      return id
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadContracts])

  /**
   * Atualiza um contrato
   */
  const editContract = useCallback(async (id, contractData) => {
    setLoading(true)
    setError(null)
    try {
      // Validar dados
      const errors = validateContractData(contractData)
      if (errors.length > 0) {
        throw new Error(errors.join(', '))
      }

      // Formatar dados
      const formattedData = formatContractData(contractData)

      // Atualizar contrato
      await updateContract(id, formattedData)

      // Recarregar lista
      await loadContracts()
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadContracts])

  /**
   * Remove um contrato
   */
  const removeContract = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      await deleteContract(id)

      // Recarregar lista
      await loadContracts()
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadContracts])

  const value = {
    contracts,
    loading,
    error,
    loadContracts,
    loadContractById,
    addContract,
    editContract,
    removeContract
  }

  return (
    <ContractsContext.Provider value={value}>
      {children}
    </ContractsContext.Provider>
  )
}

export const useContracts = () => {
  const context = useContext(ContractsContext)
  if (!context) {
    throw new Error('useContracts must be used within a ContractsProvider')
  }
  return context
}
