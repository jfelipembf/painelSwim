# 🎯 SETUP DO KANBAN BOARD

## 📋 **PASSO A PASSO**

### 1️⃣ **Criar Coleções no Firestore**

Acesse o Firebase Console e crie as seguintes coleções:

#### **Coleção: `kanban`** (Colunas do Kanban)
```javascript
// Documento 1
{
  id: "upcoming",
  name: "Upcoming",
  order: 1,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}

// Documento 2
{
  id: "progress",
  name: "In Progress",
  order: 2,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}

// Documento 3
{
  id: "completed",
  name: "Completed",
  order: 3,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}
```

#### **Coleção: `kanbanCards`** (Cards do Kanban)
Esta coleção será preenchida automaticamente quando você criar cards pela interface.

Estrutura de um card:
```javascript
{
  columnId: "upcoming",  // ID da coluna
  title: "Título do Card",
  taskdesc: "Descrição da tarefa",
  budget: "1000",
  status: "Waiting",  // Waiting, Approved, Pending, Complete
  userImages: [
    { id: "1", name: "John Doe", img: "/path/to/image.jpg" }
  ],
  order: 0,
  date: "11 October, 2025",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}
```

---

### 2️⃣ **Configurar Regras do Firestore**

Adicione estas regras em `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Kanban Collections
    match /kanban/{columnId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /kanbanCards/{cardId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

---

### 3️⃣ **Criar Índices Compostos**

Adicione ao `firestore.indexes.management.json`:

```json
{
  "indexes": [
    {
      "collectionGroup": "kanban",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "order", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "kanbanCards",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "columnId", "order": "ASCENDING" },
        { "fieldPath": "order", "order": "ASCENDING" }
      ]
    }
  ]
}
```

---

### 4️⃣ **Deploy das Regras e Índices**

```bash
# Deploy das regras
firebase deploy --only firestore:rules

# Deploy dos índices
firebase deploy --only firestore:indexes
```

---

## 🎨 **FUNCIONALIDADES IMPLEMENTADAS**

### ✅ **Drag & Drop**
- Arrastar cards entre colunas
- Reordenar cards dentro da mesma coluna
- Atualização automática no Firebase

### ✅ **CRUD Completo**
- ✅ Criar novos cards
- ✅ Editar cards existentes
- ✅ Deletar cards
- ✅ Validação de formulários com Yup

### ✅ **Recursos**
- ✅ Atribuir membros da equipe aos cards
- ✅ Definir orçamento
- ✅ Status com badges coloridos
- ✅ Data de criação automática
- ✅ Loading states

---

## 📊 **ESTRUTURA DO MÓDULO**

```
src/modules/kanban/
├── kanban.types.js      # Constantes e tipos
├── kanban.db.js         # Operações no Firebase
├── kanban.domain.js     # Regras de negócio
└── kanban.context.js    # Context Provider
```

---

## 🚀 **COMO USAR**

### No Dashboard:
```javascript
import { KanbanProvider, useKanban } from "../../modules/kanban/kanban.context"

const MyComponent = () => {
  const { kanbanData, addCard, updateCard, removeCard, handleDragEnd } = useKanban()
  
  // Usar as funções...
}

// Envolver com Provider
<KanbanProvider>
  <MyComponent />
</KanbanProvider>
```

---

## 🎯 **STATUS DISPONÍVEIS**

- **Waiting** (Aguardando) - Badge secundário
- **Approved** (Aprovado) - Badge primário
- **Pending** (Pendente) - Badge warning
- **Complete** (Completo) - Badge success

---

## 📝 **PRÓXIMOS PASSOS**

1. ✅ Criar as coleções no Firestore
2. ✅ Configurar as regras
3. ✅ Criar os índices
4. ✅ Fazer deploy
5. ✅ Testar a aplicação

**Seu Kanban Board está pronto para uso!** 🎉
