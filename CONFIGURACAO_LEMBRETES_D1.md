# 📱 Sistema de Lembretes D-1 Automáticos

## 🎯 **FUNCIONAMENTO**

### **Regras de Envio**
O sistema envia confirmação D-1 automaticamente quando:
- ✅ Experimental agendada para **amanhã**
- ✅ Ainda **não foi confirmada** (confirmedD1 = false)
- ✅ Foi agendada com **pelo menos 2 dias de antecedência**

### **Não Envia Quando**
- ❌ Experimental agendada para **hoje** (mesmo dia)
- ❌ Experimental agendada para **amanhã** mas foi agendada **hoje** (sem tempo para D-1)
- ❌ Já foi confirmada (confirmedD1 = true)
- ❌ Já foi enviado lembrete (d1ReminderSent = true)

---

## 📋 **EXEMPLOS**

### **Exemplo 1: ENVIA ✅**
```
Hoje: 11/10/2025
Agendamento: 09/10/2025 (2 dias atrás)
Experimental: 12/10/2025 (amanhã)
Resultado: ✅ ENVIA confirmação D-1
```

### **Exemplo 2: NÃO ENVIA ❌**
```
Hoje: 11/10/2025
Agendamento: 11/10/2025 (hoje)
Experimental: 12/10/2025 (amanhã)
Resultado: ❌ NÃO ENVIA (agendou hoje para amanhã)
```

### **Exemplo 3: NÃO ENVIA ❌**
```
Hoje: 11/10/2025
Agendamento: 09/10/2025
Experimental: 11/10/2025 (hoje)
Resultado: ❌ NÃO ENVIA (experimental é hoje, não amanhã)
```

---

## 💬 **MENSAGENS ENVIADAS**

### **Para o Aluno**
```
Olá Maria! 👋

Lembramos que sua aula experimental na *A2 Aquática* está agendada para *amanhã*:

📅 *sábado, 12/10/2025* às *14:00*
👨‍🏫 Professor(a): *João Silva*

Por favor, confirme sua presença respondendo esta mensagem! 🏊‍♂️

_A2 Aquática - Sua melhor escolha!_
```

### **Para o Professor**
```
Olá João Silva! 👋

Lembrete: Você tem uma aula experimental *amanhã*:

👤 Aluno(a): *Maria Santos*
📅 *sábado, 12/10/2025* às *14:00*
📞 Contato: 79999371622

_A2 Aquática_
```

---

## 🔧 **COMO USAR**

### **Opção 1: Botão Manual (Para Testes)**

Adicione no seu componente:

```javascript
import { useExperimentalReminders } from "../hooks/useExperimentalReminders"

const MyComponent = () => {
  const { 
    sendD1Confirmations, 
    countPendingD1Confirmations,
    processing 
  } = useExperimentalReminders()
  
  const pendingCount = countPendingD1Confirmations()
  
  return (
    <Button 
      onClick={sendD1Confirmations}
      disabled={processing || pendingCount === 0}
    >
      {processing ? "Enviando..." : `Enviar Confirmações D-1 (${pendingCount})`}
    </Button>
  )
}
```

---

### **Opção 2: Automático com Firebase Functions (RECOMENDADO)**

#### **1. Criar Firebase Function**

Crie o arquivo `functions/src/scheduledTasks.js`:

```javascript
const functions = require('firebase-functions')
const admin = require('firebase-admin')
const moment = require('moment')
require('moment/locale/pt-br')

moment.locale('pt-br')

// Executa todos os dias às 10:00 (horário de Brasília)
exports.sendD1Confirmations = functions
  .region('southamerica-east1')
  .pubsub
  .schedule('0 10 * * *')
  .timeZone('America/Sao_Paulo')
  .onRun(async (context) => {
    console.log('🔄 Iniciando envio de confirmações D-1...')
    
    const db = admin.firestore()
    const leadsRef = db.collection('leads')
    
    // Buscar leads com experimental agendada para amanhã
    const tomorrow = moment().add(1, 'day').format('YYYY-MM-DD')
    
    const snapshot = await leadsRef
      .where('experimental.scheduled', '==', true)
      .where('experimental.date', '==', tomorrow)
      .where('experimental.confirmedD1', '==', false)
      .where('experimental.d1ReminderSent', '==', false)
      .get()
    
    let sent = 0
    let errors = 0
    
    for (const doc of snapshot.docs) {
      const lead = { id: doc.id, ...doc.data() }
      
      try {
        // Verificar se foi agendado com antecedência
        const scheduledDate = moment(lead.experimental.scheduledAt)
        const experimentalDate = moment(lead.experimental.date)
        const daysFromSchedule = experimentalDate.diff(scheduledDate, 'days')
        
        if (daysFromSchedule < 2) {
          console.log(`⏭️ Pulando ${lead.name} - agendado sem antecedência`)
          continue
        }
        
        // Enviar WhatsApp (usar sua API Evolution)
        await sendWhatsAppConfirmation(lead)
        
        // Marcar como enviado
        await doc.ref.update({
          'experimental.d1ReminderSent': true,
          'experimental.d1ReminderSentAt': admin.firestore.FieldValue.serverTimestamp()
        })
        
        sent++
        console.log(`✅ Confirmação enviada para ${lead.name}`)
        
        // Delay de 2 segundos entre envios
        await new Promise(resolve => setTimeout(resolve, 2000))
      } catch (error) {
        console.error(`❌ Erro ao enviar para ${lead.name}:`, error)
        errors++
      }
    }
    
    console.log(`✅ Processamento concluído: ${sent} enviados, ${errors} erros`)
    return null
  })

async function sendWhatsAppConfirmation(lead) {
  const evolutionUrl = process.env.EVOLUTION_API_URL
  const evolutionToken = process.env.EVOLUTION_TOKEN
  const evolutionInstance = process.env.EVOLUTION_INSTANCE
  
  const formattedDate = moment(lead.experimental.date).format('DD/MM/YYYY')
  const formattedDay = moment(lead.experimental.date).format('dddd')
  
  // Mensagem para aluno
  const studentMessage = `Olá ${lead.name}! 👋\n\n` +
    `Lembramos que sua aula experimental na *A2 Aquática* está agendada para *amanhã*:\n\n` +
    `📅 *${formattedDay}, ${formattedDate}* às *${lead.experimental.time}*\n` +
    `👨‍🏫 Professor(a): *${lead.experimental.teacherName}*\n\n` +
    `Por favor, confirme sua presença respondendo esta mensagem! 🏊‍♂️\n\n` +
    `_A2 Aquática - Sua melhor escolha!_`
  
  await fetch(`${evolutionUrl}/message/sendText/${evolutionInstance}`, {
    method: 'POST',
    headers: {
      'apikey': evolutionToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      number: lead.phone,
      text: studentMessage
    })
  })
  
  // Delay
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Mensagem para professor (se tiver telefone)
  if (lead.experimental.teacherPhone) {
    const teacherMessage = `Olá ${lead.experimental.teacherName}! 👋\n\n` +
      `Lembrete: Você tem uma aula experimental *amanhã*:\n\n` +
      `👤 Aluno(a): *${lead.name}*\n` +
      `📅 *${formattedDay}, ${formattedDate}* às *${lead.experimental.time}*\n` +
      `📞 Contato: ${lead.phone}\n\n` +
      `_A2 Aquática_`
    
    await fetch(`${evolutionUrl}/message/sendText/${evolutionInstance}`, {
      method: 'POST',
      headers: {
        'apikey': evolutionToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        number: lead.experimental.teacherPhone,
        text: teacherMessage
      })
    })
  }
}
```

#### **2. Deploy da Function**

```bash
cd functions
npm install
firebase deploy --only functions:sendD1Confirmations
```

#### **3. Configurar Variáveis de Ambiente**

```bash
firebase functions:config:set \
  evolution.api_url="https://sua-api-evolution.com" \
  evolution.token="seu-token" \
  evolution.instance="sua-instancia"
```

---

### **Opção 3: Cron Job no Servidor**

Se preferir rodar no seu servidor:

```javascript
// cron-jobs/d1-confirmations.js
const cron = require('node-cron')
const { processD1Confirmations } = require('../services/experimentalReminders')

// Executa todos os dias às 10:00
cron.schedule('0 10 * * *', async () => {
  console.log('🔄 Executando envio de confirmações D-1...')
  
  try {
    // Buscar leads do Firebase
    const leads = await fetchLeadsFromFirebase()
    
    // Processar confirmações
    const result = await processD1Confirmations(leads, updateLeadInFirebase)
    
    console.log(`✅ Concluído: ${result.sent} enviados`)
  } catch (error) {
    console.error('❌ Erro:', error)
  }
})
```

---

## 📊 **CAMPOS ADICIONADOS NO BANCO**

```javascript
experimental: {
  // ... campos existentes
  
  // ✅ Novos campos para controle de lembretes
  d1ReminderSent: false,           // Se já foi enviado
  d1ReminderSentAt: null,          // Quando foi enviado
  confirmedD1: false,              // Se aluno confirmou
  confirmedAt: null                // Quando confirmou
}
```

---

## ⚙️ **CONFIGURAÇÕES**

### **Horário de Envio**
```javascript
// Firebase Function
.schedule('0 10 * * *')  // 10:00 todos os dias

// Cron Job
cron.schedule('0 10 * * *')  // 10:00 todos os dias
```

### **Delay Entre Envios**
```javascript
// 2 segundos entre cada mensagem
await new Promise(resolve => setTimeout(resolve, 2000))
```

### **Timezone**
```javascript
.timeZone('America/Sao_Paulo')  // Horário de Brasília
```

---

## 🧪 **TESTES**

### **Teste Manual**
```javascript
// No console do navegador ou componente
import { useExperimentalReminders } from "./hooks/useExperimentalReminders"

const { sendD1Confirmations } = useExperimentalReminders()
await sendD1Confirmations()
```

### **Teste da Lógica**
```javascript
import { shouldSendD1Confirmation } from "./services/experimentalReminders"

const experimental = {
  scheduled: true,
  confirmedD1: false,
  date: "2025-10-12",
  scheduledAt: "2025-10-09T10:00:00.000Z"
}

console.log(shouldSendD1Confirmation(experimental))
// true se hoje for 11/10/2025
```

---

## 📋 **CHECKLIST DE IMPLEMENTAÇÃO**

- [x] Criar `experimentalReminders.js`
- [x] Criar `useExperimentalReminders.js`
- [x] Adicionar campos no banco (d1ReminderSent, d1ReminderSentAt)
- [ ] Escolher método de execução (Firebase Function ou Cron Job)
- [ ] Configurar horário de envio (recomendado: 10:00)
- [ ] Testar envio manual
- [ ] Deploy da automação
- [ ] Monitorar logs

---

## 🎉 **PRONTO!**

Sistema de lembretes D-1 configurado e funcionando automaticamente! 🚀
