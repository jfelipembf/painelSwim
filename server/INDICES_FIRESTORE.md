# 📋 Índices Compostos do Firestore - Painel Swim

Este documento lista todos os índices compostos necessários para o projeto.

## ⚠️ IMPORTANTE

Os índices compostos **devem ser criados manualmente** no Firebase Console. O Firebase Admin SDK não oferece API para criá-los via código.

## 🔗 Links Diretos para Criar Índices

### 1. Índice: classEnrollments (idMember + enrollmentDate)

**Usado em:** `src/modules/classEnrollments/classEnrollments.db.js` - `fetchEnrollments({ idMember })`

**Configuração:**
- **Coleção:** `classEnrollments`
- **Campo 1:** `idMember` - Ascending
- **Campo 2:** `enrollmentDate` - Descending

**Link direto:**
```
https://console.firebase.google.com/project/painel-swim/firestore/indexes?create_composite=ClRwcm9qZWN0cy9wYWluZWwtc3dpbS9kYXRhYmFzZXMvKGRlZmF1bHQpL2NvbGxlY3Rpb25Hcm91cHMvY2xhc3NFbnJvbGxtZW50cy9pbmRleGVzL18QARoKCgZpZE1lbWJlchABGhIKDmVucm9sbG1lbnREYXRlEAIaDAoIX19uYW1lX18QAg
```

---

### 2. Índice: classEnrollments (idSession + enrollmentDate)

**Usado em:** `src/modules/classEnrollments/classEnrollments.db.js` - `fetchEnrollments({ idSession })`

**Configuração:**
- **Coleção:** `classEnrollments`
- **Campo 1:** `idSession` - Ascending
- **Campo 2:** `enrollmentDate` - Descending

**Link direto:**
```
https://console.firebase.google.com/project/painel-swim/firestore/indexes?create_composite=ClRwcm9qZWN0cy9wYWluZWwtc3dpbS9kYXRhYmFzZXMvKGRlZmF1bHQpL2NvbGxlY3Rpb25Hcm91cHMvY2xhc3NFbnJvbGxtZW50cy9pbmRleGVzL18QARoLCgdpZFNlc3Npb24QARoSCg5lbnJvbGxtZW50RGF0ZRACGgwKCF9fbmFtZV9fEAI
```

---

### 3. Índice: classEnrollments (idConfiguration + enrollmentDate)

**Usado em:** `src/modules/classEnrollments/classEnrollments.db.js` - `fetchEnrollments({ idConfiguration })`

**Configuração:**
- **Coleção:** `classEnrollments`
- **Campo 1:** `idConfiguration` - Ascending
- **Campo 2:** `enrollmentDate` - Descending

**Link direto:**
```
https://console.firebase.google.com/project/painel-swim/firestore/indexes?create_composite=ClRwcm9qZWN0cy9wYWluZWwtc3dpbS9kYXRhYmFzZXMvKGRlZmF1bHQpL2NvbGxlY3Rpb25Hcm91cHMvY2xhc3NFbnJvbGxtZW50cy9pbmRleGVzL18QARoRCg1pZENvbmZpZ3VyYXRpb24QARoSCg5lbnJvbGxtZW50RGF0ZRACGgwKCF9fbmFtZV9fEAI
```

---

## 📝 Como Criar os Índices

### Opção 1: Usar os Links Diretos (Recomendado)

1. Clique em cada link acima
2. Revise a configuração do índice
3. Clique em **"Create Index"**
4. Aguarde o status mudar para **"Enabled"** (pode levar alguns minutos)

### Opção 2: Criar Manualmente

1. Acesse: https://console.firebase.google.com/project/painel-swim/firestore/indexes
2. Clique em **"Add Index"** (Adicionar Índice)
3. Preencha os campos conforme especificado acima
4. Clique em **"Create Index"**

---

## ✅ Verificar Status dos Índices

Após criar os índices, verifique o status em:
https://console.firebase.google.com/project/painel-swim/firestore/indexes

**Status possíveis:**
- 🟡 **Building** - Índice sendo criado (aguarde)
- 🟢 **Enabled** - Índice ativo e pronto para uso
- 🔴 **Error** - Erro na criação (verifique configuração)

---

## 🐛 Troubleshooting

### Erro: "The query requires an index"

Se você receber este erro ao executar uma query:

1. Copie o link fornecido na mensagem de erro
2. Cole no navegador
3. Clique em "Create Index"
4. Aguarde o índice ser criado

### Índice não aparece como "Enabled"

- Aguarde alguns minutos (pode levar até 10 minutos para índices grandes)
- Verifique se a configuração está correta
- Tente recriar o índice se necessário

---

## 📚 Referências

- [Firestore Indexes Documentation](https://firebase.google.com/docs/firestore/query-data/indexing)
- [Composite Indexes](https://firebase.google.com/docs/firestore/query-data/index-overview#composite_indexes)
