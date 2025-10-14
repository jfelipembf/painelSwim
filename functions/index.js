/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const {setGlobalOptions} = require("firebase-functions");
const {onRequest} = require("firebase-functions/https");
const logger = require("firebase-functions/logger");

// Callable auth helpers
const authFunctions = require('./createAuthUser');
exports.createAuthUser = authFunctions.createAuthUser;
exports.updateAuthUserPassword = authFunctions.updateAuthUserPassword;

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started

// exports.helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

// Importar e exportar a função de confirmações D-1
const sendD1Confirmations = require('./sendD1Confirmations');
exports.sendD1Confirmations = sendD1Confirmations.sendD1Confirmations;

// Importar e exportar o webhook do WhatsApp
const whatsappWebhook = require('./whatsappWebhook');
exports.whatsappWebhook = whatsappWebhook.whatsappWebhook;

// Importar e exportar a função de envio de WhatsApp
const sendWhatsApp = require('./sendWhatsApp');
exports.sendWhatsApp = sendWhatsApp.sendWhatsApp;

// Importar e exportar a função de processamento de fila de campanhas
const processCampaignQueue = require('./processCampaignQueue');
exports.processCampaignQueue = processCampaignQueue.processCampaignQueue;
exports.processCampaignQueueManual = processCampaignQueue.processCampaignQueueManual;

// Importar e exportar a função de mensagens de aniversário
const sendBirthdayMessages = require('./sendBirthdayMessages');
exports.sendBirthdayMessages = sendBirthdayMessages.sendBirthdayMessages;
exports.sendBirthdayMessagesManual = sendBirthdayMessages.sendBirthdayMessagesManual;

// Importar e exportar a função de renovação de sessões de turmas
const renewClassSessions = require('./renewClassSessions');
exports.renewClassSessions = renewClassSessions.renewClassSessions;
exports.renewClassSessionsManual = renewClassSessions.renewClassSessionsManual;

// Importar e exportar funções de gerenciamento de sessões por data final
const deleteFutureSessions = require('./deleteFutureSessions');
exports.deleteFutureSessions = deleteFutureSessions.deleteFutureSessions;
exports.validateClassEndDate = deleteFutureSessions.validateClassEndDate;
exports.deleteUpcomingSessions = deleteFutureSessions.deleteUpcomingSessions;
