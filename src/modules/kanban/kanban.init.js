import { collection, doc, setDoc, getDocs } from "firebase/firestore"
import { getFirebaseBackend } from "../../helpers/firebase_helper"
import { KANBAN_COLLECTION, DEFAULT_KANBAN_COLUMNS } from "./kanban.types"

/**
 * Inicializa as colunas padrão do Kanban se não existirem
 */
export const initializeKanbanColumns = async () => {
  try {
    const backend = getFirebaseBackend()
    if (!backend || !backend.firestore) {
      throw new Error("Firebase não foi inicializado")
    }

    const { firestore } = backend
    const columnsCol = collection(firestore, KANBAN_COLLECTION)
    
    // Verificar se já existem colunas
    const snapshot = await getDocs(columnsCol)
    
    if (snapshot.empty) {
      console.log("🔧 Criando colunas padrão do Kanban...")
      
      // Criar colunas padrão
      for (const column of DEFAULT_KANBAN_COLUMNS) {
        const docRef = doc(columnsCol, column.id)
        await setDoc(docRef, {
          name: column.name,
          order: column.order,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      }
      
      console.log("✅ Colunas criadas com sucesso!")
      return true
    } else {
      console.log("✅ Colunas já existem")
      return false
    }
  } catch (error) {
    console.error("❌ Erro ao inicializar colunas:", error)
    throw error
  }
}
