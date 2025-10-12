# 📋 Changelog - Gestão Automática de Prazos

## 🎯 Objetivo
Gerenciar automaticamente os prazos de entrega baseado no estágio do lead:
- **Negociação**: Adiciona prazo de **5 dias**
- **Perdido ou Matriculado**: Remove o prazo

---

## ✅ Alterações Implementadas

### 1. **`/src/modules/leads/leads.context.js`**

#### **Função `changeLeadStage`** (Linhas 360-423)
- ✅ **NEGOCIAÇÃO**: Adiciona automaticamente prazo de 5 dias
  - Calcula data de entrega: **Data atual + 5 dias**
  - Define hora padrão: **18:00**
  - Atualiza Firebase com `deliveryDate` e `deliveryTime`
  - Exibe notificação com a data calculada

- ✅ **PERDIDO ou MATRICULADO**: Remove o prazo
  - Define `deliveryDate` e `deliveryTime` como `null`
  - Atualiza Firebase removendo os campos
  - Card não exibe mais alerta de prazo

**Comportamento:**
```javascript
// NEGOCIAÇÃO: Adiciona prazo
deliveryDate: "2025-10-16" // 5 dias a partir de hoje
deliveryTime: "18:00"       // Hora padrão

// PERDIDO/MATRICULADO: Remove prazo
deliveryDate: null
deliveryTime: null
```

#### **Função `markAsAttended`** (Linhas 541-609)
- ✅ **Compareceu**: Move para Negociação + adiciona prazo de 5 dias
- ✅ **Não compareceu**: Move para Perdidos + remove prazo
- ✅ Notificações atualizadas para ambos os casos

**Comportamento:**
```javascript
// Compareceu → Negociação + prazo 5 dias
// Não compareceu → Perdidos + sem prazo
```

#### **Função `markAsGhosted`** (Linhas 621-656)
- ✅ Move lead para Perdidos
- ✅ Remove prazo automaticamente
- ✅ Define motivo: "não respondeu"

#### **Função `enrollLead`** (Linhas 296-332)
- ✅ Marca lead como matriculado
- ✅ Remove prazo automaticamente
- ✅ Notificação de sucesso

#### **Função `lostLead`** (Linhas 334-371)
- ✅ Marca lead como perdido
- ✅ Remove prazo automaticamente
- ✅ Agenda reativação para 90 dias

---

## 🔄 Fluxos Afetados

### **Fluxo 1: Arrastar Lead para Negociação**
1. Usuário arrasta card de qualquer coluna para "Negociação"
2. ✅ Sistema adiciona automaticamente prazo de 5 dias
3. ✅ Card exibe alerta visual com data de entrega
4. ✅ Notificação: "Lead movido para Negociação. Prazo de 5 dias adicionado automaticamente (até DD/MM/AAAA)."

### **Fluxo 2: Marcar Comparecimento**
1. Usuário clica em "Compareceu" no menu do card (experimental)
2. ✅ Lead é movido para Negociação
3. ✅ Sistema adiciona automaticamente prazo de 5 dias
4. ✅ Notificação: "Comparecimento registrado! Lead movido para Negociação com prazo de 5 dias (até DD/MM/AAAA)."

### **Fluxo 3: Arrastar Lead para Perdido**
1. Usuário arrasta card para coluna "Perdidos"
2. ✅ Sistema remove automaticamente o prazo
3. ✅ Card não exibe mais alerta de entrega
4. ✅ Lead marcado como perdido

### **Fluxo 4: Arrastar Lead para Matriculado**
1. Usuário arrasta card para coluna "Matriculado"
2. ✅ Sistema remove automaticamente o prazo
3. ✅ Card não exibe mais alerta de entrega
4. ✅ Lead marcado como convertido

### **Fluxo 5: Marcar como "Não Compareceu"**
1. Usuário clica em "Não compareceu" no menu do card
2. ✅ Lead movido para Perdidos
3. ✅ Prazo removido automaticamente
4. ✅ Notificação: "No-show registrado. Lead movido para Perdidos."

### **Fluxo 6: Marcar como "Não Responde"**
1. Usuário clica em "Não responde" no menu do card
2. ✅ Lead movido para Perdidos
3. ✅ Prazo removido automaticamente
4. ✅ Motivo: "não respondeu"

---

## 📊 Visualização no Card

O prazo aparece no card como:

```
┌─────────────────────────────────┐
│ 🔥 Quente  📱 WhatsApp          │
│                                 │
│ José Felipe Macedo              │
│ 📞 (11) 99999-9999              │
│                                 │
│ ⚠️ ENTREGA                      │
│ Entrega: 16/10/2025 às 18:00   │
│ (ou ATRASADO se passou)         │
└─────────────────────────────────┘
```

---

## 🎨 Alertas Visuais

### **Prazo Normal** (ainda não venceu)
- 🟡 Fundo amarelo claro
- 📅 Ícone de calendário
- Texto: "Entrega: DD/MM/AAAA às HH:MM"

### **Prazo Vencido** (atrasado)
- 🔴 Fundo vermelho claro
- ⚠️ Ícone de alerta
- Texto: "ATRASADO: X dias/horas"
- Mostra quando era o prazo original

---

## 🔧 Configurações

### **Valores Padrão**
```javascript
PRAZO_DIAS: 5          // 5 dias úteis
HORA_PADRAO: "18:00"   // 18h (6 da tarde)
```

### **Como Alterar**
Para mudar o prazo padrão, edite em `/src/modules/leads/leads.context.js`:

```javascript
// Linha 359 e 537
deliveryDate.setDate(deliveryDate.getDate() + 5) // Altere o número aqui

// Linha 361 e 539
deliveryTime = "18:00" // Altere a hora aqui
```

---

## 📝 Notas Técnicas

1. **Formato de Data**: ISO 8601 (YYYY-MM-DD) para compatibilidade com Firebase
2. **Atualização Otimista**: UI atualiza imediatamente, Firebase em background
3. **Rollback Automático**: Se falhar, recarrega dados do Firebase
4. **Notificações**: Toast com data formatada em pt-BR (DD/MM/AAAA)

---

## ✅ Testes Recomendados

### **Adicionar Prazo (Negociação)**
- [ ] Arrastar lead de "Novos Leads" para "Negociação"
- [ ] Arrastar lead de "Experimental" para "Negociação"
- [ ] Marcar lead como "Compareceu" na experimental
- [ ] Verificar se prazo de 5 dias aparece no card
- [ ] Verificar notificação com data correta (DD/MM/AAAA)

### **Remover Prazo (Perdido/Matriculado)**
- [ ] Arrastar lead de "Negociação" para "Perdidos"
- [ ] Arrastar lead de "Negociação" para "Matriculado"
- [ ] Marcar lead como "Não compareceu"
- [ ] Marcar lead como "Não responde"
- [ ] Verificar se prazo desaparece do card
- [ ] Verificar se não há alerta de entrega

### **Alertas Visuais**
- [ ] Verificar alerta amarelo para prazo normal
- [ ] Verificar alerta vermelho para prazo vencido
- [ ] Verificar texto "ATRASADO: X dias"

---

## 🐛 Possíveis Problemas

### **Prazo não aparece no card**
- Verificar se `deliveryDate` e `deliveryTime` estão sendo salvos no Firebase
- Verificar console do navegador para erros

### **Data incorreta**
- Verificar timezone do servidor
- Verificar formato de data no Firebase

### **Notificação não aparece**
- Verificar se `useToast` está funcionando
- Verificar se `showSuccess` está sendo chamado

---

## 📅 Data de Implementação
**11 de Outubro de 2025**

## 👨‍💻 Desenvolvedor
Cascade AI Assistant
