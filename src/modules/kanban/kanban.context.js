import React, { createContext, useContext, useState, useCallback, useEffect } from "react"
import { useToast } from "../../hooks/ui/useToast"
import {
  fetchKanbanColumns,
  fetchKanbanCards,
  createKanbanColumn,
  updateKanbanColumn,
  deleteKanbanColumn,
  createKanbanCard,
  updateKanbanCard,
  deleteKanbanCard,
  reorderCards,
} from "./kanban.db"
import moment from "moment"

const KanbanContext = createContext()

export const KanbanProvider = ({ children }) => {
  const { showSuccess, showError } = useToast()
  
  const [columns, setColumns] = useState([])
  const [cards, setCards] = useState([])
  const [kanbanData, setKanbanData] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadKanbanData = useCallback(async () => {
    try {
      setLoading(true)
      
      const [columnsData, cardsData] = await Promise.all([
        fetchKanbanColumns(),
        fetchKanbanCards()
      ])
      
      setColumns(columnsData)
      setCards(cardsData)
      
      // Mapear colunas com seus cards
      const mapped = columnsData.map(column => ({
        ...column,
        cards: cardsData.filter(card => card.columnId === column.id)
      }))
      
      setKanbanData(mapped)
      
    } catch (error) {
      console.error("Erro ao carregar kanban:", error)
      showError(error?.message || "Não foi possível carregar o kanban.")
    } finally {
      setLoading(false)
    }
  }, [showError])

  useEffect(() => {
    loadKanbanData()
  }, [loadKanbanData])

  const addColumn = useCallback(async (columnName) => {
    try {
      setSaving(true)
      
      const maxOrder = columns.length > 0 ? Math.max(...columns.map(c => c.order || 0)) : 0
      
      const newColumn = {
        name: columnName,
        order: maxOrder + 1
      }

      await createKanbanColumn(newColumn)
      await loadKanbanData()
      showSuccess("Coluna criada com sucesso!")
    } catch (error) {
      console.error("Erro ao criar coluna:", error)
      showError(error?.message || "Não foi possível criar a coluna.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [columns, loadKanbanData, showSuccess, showError])

  const updateColumn = useCallback(async (columnId, columnName) => {
    try {
      setSaving(true)
      await updateKanbanColumn(columnId, { name: columnName })
      await loadKanbanData()
      showSuccess("Coluna atualizada com sucesso!")
    } catch (error) {
      console.error("Erro ao atualizar coluna:", error)
      showError(error?.message || "Não foi possível atualizar a coluna.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadKanbanData, showSuccess, showError])

  const removeColumn = useCallback(async (columnId) => {
    try {
      setSaving(true)
      await deleteKanbanColumn(columnId)
      await loadKanbanData()
      showSuccess("Coluna removida com sucesso!")
    } catch (error) {
      console.error("Erro ao remover coluna:", error)
      showError(error?.message || "Não foi possível remover a coluna.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadKanbanData, showSuccess, showError])

  const addCard = useCallback(async (cardData) => {
    try {
      setSaving(true)

      const columnCards = cards.filter(card => card.columnId === cardData.columnId)
      const maxOrder = columnCards.length > 0 ? Math.max(...columnCards.map(c => c.order || 0)) : 0

      const newCard = {
        ...cardData,
        order: maxOrder + 1,
        date: moment().format("DD MMMM, YYYY"),
      }

      const cardId = await createKanbanCard(newCard)
      
      await loadKanbanData()
      showSuccess("Card criado com sucesso!")
      
      return cardId
    } catch (error) {
      console.error("Erro ao criar card:", error)
      showError(error?.message || "Não foi possível criar o card.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [cards, loadKanbanData, showSuccess, showError])

  const updateCard = useCallback(async (cardId, cardData) => {
    try {
      setSaving(true)
      
      await updateKanbanCard(cardId, cardData)
      await loadKanbanData()
      
      showSuccess("Card atualizado com sucesso!")
    } catch (error) {
      console.error("Erro ao atualizar card:", error)
      showError(error?.message || "Não foi possível atualizar o card.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadKanbanData, showSuccess, showError])

  const removeCard = useCallback(async (cardId) => {
    try {
      setSaving(true)
      
      await deleteKanbanCard(cardId)
      await loadKanbanData()
      
      showSuccess("Card removido com sucesso!")
    } catch (error) {
      console.error("Erro ao remover card:", error)
      showError(error?.message || "Não foi possível remover o card.")
      throw error
    } finally {
      setSaving(false)
    }
  }, [loadKanbanData, showSuccess, showError])

  const handleDragEnd = useCallback(async (result) => {
    if (!result.destination) return

    const { source, destination } = result

    try {
      // Criar cópia local para atualização otimista
      const newKanbanData = [...kanbanData]
      
      if (source.droppableId === destination.droppableId) {
        // Reordenar dentro da mesma coluna
        const columnIndex = newKanbanData.findIndex(col => col.id === source.droppableId)
        const column = newKanbanData[columnIndex]
        const newCards = Array.from(column.cards)
        const [movedCard] = newCards.splice(source.index, 1)
        newCards.splice(destination.index, 0, movedCard)
        
        newKanbanData[columnIndex] = { ...column, cards: newCards }
        setKanbanData(newKanbanData)
        
        // Atualizar ordem no Firebase
        const updates = newCards.map((card, index) => ({
          cardId: card.id,
          order: index,
        }))
        
        await reorderCards(updates)
        
      } else {
        // Mover entre colunas
        const sourceColumnIndex = newKanbanData.findIndex(col => col.id === source.droppableId)
        const destColumnIndex = newKanbanData.findIndex(col => col.id === destination.droppableId)
        
        const sourceColumn = newKanbanData[sourceColumnIndex]
        const destColumn = newKanbanData[destColumnIndex]
        
        const sourceCards = Array.from(sourceColumn.cards)
        const destCards = Array.from(destColumn.cards)
        
        const [movedCard] = sourceCards.splice(source.index, 1)
        destCards.splice(destination.index, 0, movedCard)
        
        newKanbanData[sourceColumnIndex] = { ...sourceColumn, cards: sourceCards }
        newKanbanData[destColumnIndex] = { ...destColumn, cards: destCards }
        
        setKanbanData(newKanbanData)
        
        // Atualizar no Firebase
        const updates = [
          ...sourceCards.map((card, index) => ({
            cardId: card.id,
            order: index,
          })),
          ...destCards.map((card, index) => ({
            cardId: card.id,
            order: index,
            columnId: destination.droppableId,
          })),
        ]
        
        await reorderCards(updates)
      }
      
    } catch (error) {
      console.error("Erro ao mover card:", error)
      showError("Não foi possível mover o card.")
      // Recarregar dados em caso de erro
      await loadKanbanData()
    }
  }, [kanbanData, loadKanbanData, showError])

  const value = {
    columns,
    cards,
    kanbanData,
    loading,
    saving,
    loadKanbanData,
    addColumn,
    updateColumn,
    removeColumn,
    addCard,
    updateCard,
    removeCard,
    handleDragEnd,
  }

  return <KanbanContext.Provider value={value}>{children}</KanbanContext.Provider>
}

export const useKanban = () => {
  const context = useContext(KanbanContext)
  if (!context) {
    throw new Error("useKanban deve ser usado dentro de um KanbanProvider")
  }
  return context
}
