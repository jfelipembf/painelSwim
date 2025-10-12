# Firebase Admin SDK - Configuração

Este diretório contém scripts e helpers para o Firebase Admin SDK.

## ⚠️ IMPORTANTE - Segurança

O Firebase Admin SDK **NÃO DEVE** ser usado no código do front-end (pasta `src/`). Ele deve ser usado apenas em:
- Scripts Node.js (como os deste diretório)
- Backend/API routes
- Edge Functions
- Cloud Functions

## 📋 Configuração

### 1. Criar arquivo de credenciais

Copie o arquivo `.env.example` na raiz do projeto para `.env.local`:

```bash
cp .env.example .env.local
```

### 2. Preencher credenciais

Edite `.env.local` e preencha com as credenciais do Firebase Admin:

```env
FIREBASE_ADMIN_PROJECT_ID=painel-swim
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-fbsvc@painel-swim.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCTBgeU+HFBObCN\n...\n-----END PRIVATE KEY-----\n"
```

**Notas importantes:**
- A chave privada deve estar entre aspas duplas
- Mantenha as quebras de linha como `\n`
- O arquivo `.env.local` já está no `.gitignore` e não será commitado

### 3. Obter credenciais do Firebase

1. Acesse o [Firebase Console](https://console.firebase.google.com/)
2. Selecione seu projeto (`painel-swim`)
3. Vá em **Project Settings** → **Service Accounts**
4. Clique em **Generate New Private Key**
5. Salve o arquivo JSON baixado em local seguro
6. Copie os valores para o `.env.local`

## 🔧 Scripts Disponíveis

### Verificar e Criar Índices do Firestore

```bash
node server/createIndexes.js
```

Este script:
- Lista todos os índices compostos necessários
- Verifica a conexão com o Firestore
- Fornece instruções para criar os índices manualmente no Firebase Console

**Por que manual?** O Firebase Admin SDK não oferece API para criar índices compostos via código. Eles devem ser criados através do Firebase Console.

## 📦 Arquivos

- **`firebaseAdmin.js`**: Helper para inicializar o Firebase Admin SDK
- **`createIndexes.js`**: Script para verificar índices necessários
- **`README.md`**: Este arquivo

## 🔐 Segurança

### ✅ Boas Práticas

- ✅ Use variáveis de ambiente para credenciais
- ✅ Mantenha `.env.local` fora do Git
- ✅ Use o Admin SDK apenas em ambiente Node.js
- ✅ Nunca exponha credenciais no código front-end

### ❌ Não Faça

- ❌ Não commite arquivos `.env` ou `.env.local`
- ❌ Não importe `server/firebaseAdmin.js` em `src/`
- ❌ Não exponha credenciais em variáveis públicas
- ❌ Não use Admin SDK no bundle do React

## 🐛 Troubleshooting

### Erro: "Firebase Admin credentials not found"

Verifique se:
1. O arquivo `.env.local` existe na raiz do projeto
2. As variáveis estão preenchidas corretamente
3. A chave privada está entre aspas duplas
4. As quebras de linha estão como `\n`

### Erro: "Cannot find module 'firebase-admin'"

Instale as dependências:

```bash
npm install firebase-admin
```

### Erro ao executar script

Certifique-se de estar usando Node.js 16+ e execute:

```bash
node --version  # Deve ser >= 16
node server/createIndexes.js
```

## 📚 Referências

- [Firebase Admin SDK Documentation](https://firebase.google.com/docs/admin/setup)
- [Firestore Indexes](https://firebase.google.com/docs/firestore/query-data/indexing)
- [Security Best Practices](https://firebase.google.com/docs/admin/setup#initialize-sdk)
