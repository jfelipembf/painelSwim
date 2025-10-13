# 🔐 Sistema de Permissões - Guia Completo

## 📋 **Visão Geral**

Sistema de permissões **granular baseado em RBAC** (Role-Based Access Control) que permite controle fino sobre o que cada cargo pode fazer no sistema.

### **Arquitetura:**
```
RECURSO + AÇÃO = PERMISSÃO
```

**Exemplo:**
- Recurso: `members` (Alunos)
- Ação: `create` (Criar)
- Permissão: `members.create`

---

## 🎯 **Vantagens desta Abordagem**

### ✅ **Granularidade:**
Não apenas "pode acessar Alunos", mas:
- ✅ Pode **visualizar** alunos
- ✅ Pode **criar** alunos
- ✅ Pode **editar** alunos
- ✅ Pode **excluir** alunos

### ✅ **Flexibilidade:**
- Cargo "Recepcionista": pode visualizar e criar alunos, mas não editar/excluir
- Cargo "Coordenador": pode tudo com alunos
- Cargo "Professor": pode apenas visualizar alunos

### ✅ **Escalável:**
- Fácil adicionar novos recursos
- Fácil adicionar novas ações
- Não precisa modificar código existente

### ✅ **Manutenível:**
- Código centralizado em `/src/constants/permissions.js`
- Fácil de entender e documentar
- Padrão da indústria (RBAC)

---

## 📁 **Estrutura de Arquivos**

```
src/
├── constants/
│   └── permissions.js          # ✅ Definição de todas as permissões
├── hooks/
│   └── usePermissions.js       # ✅ Hook para verificar permissões
└── modules/
    └── roles/
        ├── roles.types.js      # ✅ Adicionar campo permissions
        └── RolesForm.js        # ✅ Formulário com seleção de permissões
```

---

## 🔧 **Como Usar**

### **1. No Formulário de Cargos:**

```javascript
import { PERMISSION_STRUCTURE, PERMISSION_LABELS } from '../../constants/permissions'

// No formulário, renderizar checkboxes agrupados por módulo
{PERMISSION_STRUCTURE.map(module => (
  <div key={module.module}>
    <h5>{module.module}</h5>
    {module.permissions?.map(permission => (
      <Checkbox
        key={permission}
        label={PERMISSION_LABELS[permission]}
        checked={formData.permissions.includes(permission)}
        onChange={() => togglePermission(permission)}
      />
    ))}
  </div>
))}
```

### **2. Verificar Permissões no Código:**

```javascript
import { usePermissions } from '../../hooks/usePermissions'
import { PERMISSIONS } from '../../constants/permissions'

const MyComponent = () => {
  const { hasPermission, canPerformAction } = usePermissions()
  
  // Verificar permissão específica
  if (hasPermission(PERMISSIONS.MEMBERS_CREATE)) {
    return <Button>Criar Aluno</Button>
  }
  
  // Verificar ação em recurso
  if (canPerformAction('members', 'edit')) {
    return <Button>Editar</Button>
  }
  
  return null
}
```

### **3. Componente de Proteção:**

```javascript
import { PermissionGuard } from '../../hooks/usePermissions'
import { PERMISSIONS } from '../../constants/permissions'

<PermissionGuard permission={PERMISSIONS.MEMBERS_CREATE}>
  <Button>Criar Aluno</Button>
</PermissionGuard>

// Com múltiplas permissões (qualquer uma)
<PermissionGuard permissions={[PERMISSIONS.MEMBERS_EDIT, PERMISSIONS.MEMBERS_DELETE]}>
  <Button>Ações</Button>
</PermissionGuard>

// Com múltiplas permissões (todas obrigatórias)
<PermissionGuard 
  permissions={[PERMISSIONS.MEMBERS_EDIT, PERMISSIONS.MEMBERS_DELETE]}
  requireAll={true}
>
  <Button>Ações Avançadas</Button>
</PermissionGuard>
```

### **4. Proteger Rotas:**

```javascript
import { Navigate } from 'react-router-dom'
import { usePermissions } from '../hooks/usePermissions'
import { PERMISSIONS } from '../constants/permissions'

const ProtectedRoute = ({ permission, children }) => {
  const { hasPermission } = usePermissions()
  
  if (!hasPermission(permission)) {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

// Uso nas rotas
{
  path: "/members",
  component: (
    <ProtectedRoute permission={PERMISSIONS.MEMBERS_VIEW}>
      <MembersList />
    </ProtectedRoute>
  )
}
```

### **5. Ocultar Abas/Menus:**

```javascript
import { usePermissions } from '../../hooks/usePermissions'
import { PERMISSIONS } from '../../constants/permissions'

const AdminManagement = () => {
  const { hasPermission } = usePermissions()
  
  return (
    <Nav tabs>
      {hasPermission(PERMISSIONS.ADMIN_AREAS_VIEW) && (
        <NavItem>
          <NavLink onClick={() => setTab('areas')}>Áreas</NavLink>
        </NavItem>
      )}
      
      {hasPermission(PERMISSIONS.ADMIN_ROLES_VIEW) && (
        <NavItem>
          <NavLink onClick={() => setTab('roles')}>Cargos</NavLink>
        </NavItem>
      )}
    </Nav>
  )
}
```

---

## 📊 **Estrutura de Dados no Firestore**

### **Coleção `roles` (Cargos):**

```javascript
{
  id: "cargo123",
  name: "Recepcionista",
  description: "Atendimento e cadastro de alunos",
  permissions: [
    "dashboard.view",
    "members.view",
    "members.create",
    "members.edit",
    // ... outras permissões
  ],
  isSuperAdmin: false,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### **Coleção `employees` (Colaboradores):**

```javascript
{
  id: "emp123",
  name: "João Silva",
  email: "joao@a2aquatica.com",
  role: {
    id: "cargo123",
    name: "Recepcionista",
    permissions: [
      "dashboard.view",
      "members.view",
      "members.create",
      "members.edit",
    ]
  },
  // ... outros campos
}
```

---

## 🎨 **Interface do Formulário de Cargos**

### **Layout Sugerido:**

```
┌─────────────────────────────────────────┐
│ Nome do Cargo: [___________________]    │
│ Descrição: [________________________]   │
│                                          │
│ ┌─ Permissões ────────────────────────┐ │
│ │                                      │ │
│ │ 📊 Dashboard                         │ │
│ │ ☑ Visualizar Dashboard               │ │
│ │                                      │ │
│ │ 👥 Alunos                            │ │
│ │ ☑ Visualizar Alunos                  │ │
│ │ ☑ Criar Alunos                       │ │
│ │ ☑ Editar Alunos                      │ │
│ │ ☐ Excluir Alunos                     │ │
│ │ ☐ Exportar Alunos                    │ │
│ │                                      │ │
│ │ 👔 Colaboradores                     │ │
│ │ ☑ Visualizar Colaboradores           │ │
│ │ ☐ Criar Colaboradores                │ │
│ │ ☐ Editar Colaboradores               │ │
│ │ ☐ Excluir Colaboradores              │ │
│ │                                      │ │
│ │ ⚙️ Administrativo                    │ │
│ │   ├─ Áreas                           │ │
│ │   │  ☑ Visualizar                    │ │
│ │   │  ☐ Criar/Editar/Excluir          │ │
│ │   ├─ Cargos                          │ │
│ │   │  ☑ Visualizar                    │ │
│ │   │  ☐ Criar/Editar/Excluir          │ │
│ │   └─ ...                             │ │
│ └──────────────────────────────────────┘ │
│                                          │
│ [Cancelar]  [Salvar Cargo]              │
└─────────────────────────────────────────┘
```

---

## 🚀 **Próximos Passos**

### **1. Atualizar `roles.types.js`:**
```javascript
export const ROLE_INITIAL_DATA = {
  name: '',
  description: '',
  permissions: [],  // ✅ Adicionar este campo
  isSuperAdmin: false
}
```

### **2. Criar `RolesForm.js` com seleção de permissões**

### **3. Atualizar `roles.db.js` para salvar permissões**

### **4. Atualizar Redux/Context para incluir permissões do usuário**

### **5. Proteger rotas e componentes**

---

## ❓ **FAQ**

### **P: E se eu quiser adicionar uma nova permissão?**
R: Basta adicionar em `/src/constants/permissions.js`:
```javascript
export const PERMISSIONS = {
  // ... existentes
  MEMBERS_ARCHIVE: makePermission(RESOURCES.MEMBERS, 'archive'),
}
```

### **P: Como criar um cargo "Super Admin"?**
R: Adicione o campo `isSuperAdmin: true` no cargo. Ele terá todas as permissões automaticamente.

### **P: Posso ter permissões customizadas por usuário?**
R: Sim! Basta adicionar um campo `customPermissions` no employee e mesclar com as permissões do cargo.

### **P: Como funciona a hierarquia de permissões?**
R: Não há hierarquia. Cada permissão é independente. Se precisar de hierarquia, implemente lógica customizada no hook.

---

## 📚 **Referências**

- [RBAC - Wikipedia](https://en.wikipedia.org/wiki/Role-based_access_control)
- [Best Practices for RBAC](https://www.okta.com/identity-101/role-based-access-control-rbac/)
