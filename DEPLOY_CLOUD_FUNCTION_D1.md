# 🚀 Deploy da Cloud Function - Confirmações D-1

## 📋 **PRÉ-REQUISITOS**

1. ✅ Firebase CLI instalado
2. ✅ Projeto Firebase configurado
3. ✅ Credenciais da Evolution API

---

## 🔧 **PASSO 1: Configurar Firebase Functions**

### **1.1 Instalar Firebase CLI (se não tiver)**
```bash
npm install -g firebase-tools
```

### **1.2 Login no Firebase**
```bash
firebase login
```

### **1.3 Inicializar Functions (se não tiver)**
```bash
cd /Users/felipemacedo/Downloads/Lexa_React_v3.0.0\ 2/Starterkit
firebase init functions
```

Selecione:
- ✅ Use an existing project
- ✅ JavaScript
- ✅ ESLint (opcional)
- ✅ Install dependencies

---

## 📦 **PASSO 2: Instalar Dependências**

```bash
cd functions
npm install moment-timezone node-fetch@2
```

---

## 📝 **PASSO 3: Adicionar a Function ao index.js**

Edite `functions/index.js`:

```javascript
const sendD1Confirmations = require('./sendD1Confirmations')

// Exportar a função
exports.sendD1Confirmations = sendD1Confirmations.sendD1Confirmations
```

---

## 🔐 **PASSO 4: Configurar Variáveis de Ambiente**

```bash
firebase functions:config:set \
  evolution.api_url="https://sua-api-evolution.com" \
  evolution.token="seu-token-aqui" \
  evolution.instance="sua-instancia"
```

### **Verificar configuração:**
```bash
firebase functions:config:get
```

Deve mostrar:
```json
{
  "evolution": {
    "api_url": "https://sua-api-evolution.com",
    "token": "seu-token",
    "instance": "sua-instancia"
  }
}
```

---

## 🚀 **PASSO 5: Deploy**

```bash
firebase deploy --only functions:sendD1Confirmations
```

Aguarde o deploy (pode levar 2-3 minutos).

---

## ✅ **PASSO 6: Verificar**

### **6.1 Ver logs em tempo real:**
```bash
firebase functions:log --only sendD1Confirmations
```

### **6.2 Testar manualmente (opcional):**
```bash
firebase functions:shell
```

Depois:
```javascript
sendD1Confirmations()
```

---

## 📊 **MONITORAMENTO**

### **Ver logs no Console do Firebase:**
1. Acesse: https://console.firebase.google.com
2. Selecione seu projeto
3. Functions → Logs
4. Filtrar por `sendD1Confirmations`

### **Logs que você verá:**
```
🔄 Iniciando envio de confirmações D-1...
📅 Hoje: 11/10/2025
📅 Amanhã: 12/10/2025
📊 Encontrados 3 leads com experimental amanhã
📤 WhatsApp enviado para aluno: Maria Santos
📤 WhatsApp enviado para professor: João Silva
✅ Maria Santos - Confirmação enviada
📊 Resumo:
   ✅ Enviados: 3
   ⏭️ Ignorados: 0
   ❌ Erros: 0
```

---

## ⏰ **HORÁRIO DE EXECUÇÃO**

**Configurado para:** Todo dia às **10:00** (horário de Brasília)

### **Alterar horário:**

Edite `sendD1Confirmations.js`:

```javascript
.schedule('0 10 * * *') // 10:00
// ou
.schedule('0 9 * * *')  // 09:00
// ou
.schedule('0 14 * * *') // 14:00
```

Depois faça deploy novamente.

---

## 🧪 **TESTAR ANTES DO DIA**

### **Opção 1: Forçar execução manual**

No Firebase Console:
1. Functions → sendD1Confirmations
2. Clique em "Executar agora"

### **Opção 2: Criar função de teste**

Crie `functions/testD1.js`:

```javascript
const admin = require('firebase-admin')
admin.initializeApp()

async function test() {
  // Simular execução
  const sendD1 = require('./sendD1Confirmations')
  await sendD1.sendD1Confirmations()
}

test().then(() => {
  console.log('✅ Teste concluído')
  process.exit(0)
}).catch(error => {
  console.error('❌ Erro:', error)
  process.exit(1)
})
```

Execute:
```bash
node testD1.js
```

---

## 💰 **CUSTOS**

### **Firebase Functions (Plano Spark - Gratuito):**
- ✅ 2 milhões de invocações/mês
- ✅ 400.000 GB-segundos/mês
- ✅ 200.000 CPU-segundos/mês

**Esta função usa:** ~1 invocação/dia = **30/mês** (bem dentro do gratuito)

### **Evolution API:**
- Depende do seu plano
- ~2-6 mensagens por dia (aluno + professor por lead)

---

## 🔒 **SEGURANÇA**

### **Boas práticas implementadas:**
- ✅ Variáveis sensíveis em `functions:config`
- ✅ Região brasileira (latência baixa)
- ✅ Logs detalhados
- ✅ Tratamento de erros
- ✅ Rate limiting (delay entre envios)

---

## 🐛 **TROUBLESHOOTING**

### **Erro: "Configurações não encontradas"**
```bash
firebase functions:config:set evolution.api_url="..." evolution.token="..." evolution.instance="..."
firebase deploy --only functions
```

### **Erro: "Permission denied"**
Verifique as regras do Firestore:
```javascript
match /leads/{leadId} {
  allow read, write: if request.auth != null;
}
```

### **Função não executa no horário**
- Verifique timezone: `America/Sao_Paulo`
- Veja logs: `firebase functions:log`
- Pode levar até 1 hora para primeira execução

---

## ✅ **CHECKLIST FINAL**

- [ ] Firebase CLI instalado
- [ ] `npm install moment-timezone node-fetch@2`
- [ ] Arquivo `sendD1Confirmations.js` criado
- [ ] Function exportada no `index.js`
- [ ] Variáveis de ambiente configuradas
- [ ] Deploy realizado
- [ ] Logs verificados
- [ ] Teste manual executado

---

## 🎉 **PRONTO!**

Agora o sistema enviará **automaticamente** as confirmações D-1 todo dia às 10:00! 🚀

**Mantenha o componente de teste** no Kanban para testes manuais quando necessário.
