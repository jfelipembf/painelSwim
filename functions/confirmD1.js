/**
 * Firebase Cloud Function - Confirmação D-1 via Link
 * Permite que o aluno confirme presença clicando em um link
 */

const {onRequest} = require('firebase-functions/v2/https')
const admin = require('firebase-admin')

/**
 * Endpoint HTTP para confirmar presença
 * URL: https://[region]-[project].cloudfunctions.net/confirmD1?token=XXXXX
 */
exports.confirmD1 = onRequest({
  region: 'southamerica-east1'
}, async (req, res) => {
    // Configurar CORS
    res.set('Access-Control-Allow-Origin', '*')
    res.set('Access-Control-Allow-Methods', 'GET, POST')
    
    if (req.method === 'OPTIONS') {
      res.status(204).send('')
      return
    }
    
    try {
      const token = req.query.token
      
      console.log('🔍 Token recebido:', token)
      
      if (!token) {
        return res.status(400).send(renderHTML('Erro', 'Token inválido', false))
      }
      
      // Decodificar token (formato: leadId:timestamp)
      const decoded = Buffer.from(token, 'base64').toString('utf-8')
      console.log('🔓 Token decodificado:', decoded)
      
      const [leadId, timestamp] = decoded.split(':')
      console.log('📋 Lead ID:', leadId)
      console.log('⏰ Timestamp:', timestamp)
      
      if (!leadId || !timestamp) {
        console.error('❌ Token inválido - leadId ou timestamp faltando')
        return res.status(400).send(renderHTML('Erro', 'Token inválido', false))
      }
      
      // Verificar se token não expirou (válido por 7 dias)
      const tokenDate = parseInt(timestamp)
      const now = Date.now()
      const sevenDays = 7 * 24 * 60 * 60 * 1000
      
      if (now - tokenDate > sevenDays) {
        return res.status(400).send(renderHTML('Erro', 'Link expirado. Entre em contato conosco.', false))
      }
      
      // Buscar lead no Firestore
      const db = admin.firestore()
      const leadRef = db.collection('leads').doc(leadId)
      const leadDoc = await leadRef.get()
      
      if (!leadDoc.exists) {
        return res.status(404).send(renderHTML('Erro', 'Lead não encontrado', false))
      }
      
      const lead = leadDoc.data()
      
      // Verificar se já confirmou
      if (lead.experimental?.confirmedD1) {
        return res.status(200).send(renderHTML(
          'Já Confirmado!', 
          `Olá ${lead.name}! Sua presença já foi confirmada anteriormente. Nos vemos em breve! 🏊‍♂️`,
          true
        ))
      }
      
      // Obter substatus atual
      const currentSubstatus = lead.substatus || []
      
      // Adicionar "confirmed" se não existir
      const newSubstatus = currentSubstatus.includes('confirmed') 
        ? currentSubstatus 
        : [...currentSubstatus, 'confirmed']
      
      // Confirmar presença
      await leadRef.update({
        'experimental.confirmedD1': true,
        'experimental.confirmedAt': admin.firestore.FieldValue.serverTimestamp(),
        'experimental.confirmedVia': 'link',
        'substatus': newSubstatus // Atualizar substatus também
      })
      
      console.log(`✅ Confirmação D-1 registrada via link: ${lead.name} (${leadId})`)
      
      // Retornar página de sucesso
      return res.status(200).send(renderHTML(
        'Confirmado!', 
        `Obrigado ${lead.name}! Sua presença está confirmada. Nos vemos na aula experimental! 🏊‍♂️`,
        true
      ))
      
    } catch (error) {
      console.error('❌ Erro ao confirmar D-1:', error)
      return res.status(500).send(renderHTML('Erro', 'Erro ao processar confirmação. Tente novamente.', false))
    }
  })

/**
 * Gera token único para o lead
 */
function generateConfirmationToken(leadId) {
  const timestamp = Date.now()
  const data = `${leadId}:${timestamp}`
  return Buffer.from(data).toString('base64')
}

/**
 * Renderiza página HTML de resposta
 */
function renderHTML(title, message, success) {
  const emoji = success ? '✅' : '❌'
  const color = success ? '#27ae60' : '#e74c3c'
  
  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} - A2 Aquática</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          background: white;
          border-radius: 20px;
          padding: 40px;
          max-width: 500px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          text-align: center;
        }
        .icon {
          font-size: 80px;
          margin-bottom: 20px;
        }
        h1 {
          color: ${color};
          font-size: 32px;
          margin-bottom: 20px;
        }
        p {
          color: #555;
          font-size: 18px;
          line-height: 1.6;
          margin-bottom: 30px;
        }
        .logo {
          margin-top: 30px;
          padding-top: 30px;
          border-top: 2px solid #eee;
        }
        .logo-text {
          color: #667eea;
          font-size: 24px;
          font-weight: bold;
        }
        .footer {
          margin-top: 20px;
          color: #999;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">${emoji}</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="logo">
          <div class="logo-text">🏊‍♂️ A2 Aquática</div>
        </div>
      </div>
    </body>
    </html>
  `
}

// Exportar função auxiliar para gerar token
exports.generateConfirmationToken = generateConfirmationToken
