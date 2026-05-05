const { sendMessage } = require('./whatsapp');
const { handleCommand } = require('./commands');
const { handlePendingFlow } = require('./commands');
const { MENSAJES } = require('./messages');

// Map de flujos pendientes: jid -> { tipo, paso, data, timeout }
const pendingFlows = new Map();

const FLOW_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutos

function cleanPhone(jid) {
  return jid.split('@')[0];
}

async function handleMessage(msg) {
  const jid = msg.key.remoteJid;
  if (!jid || jid.includes('@g.us')) return; // ignorar grupos

  const phone = cleanPhone(jid);

  // Verificar si hay un flujo pendiente para este usuario
  if (pendingFlows.has(jid)) {
    await handlePendingFlow(jid, msg, pendingFlows);
    return;
  }

  // Extraer texto del mensaje
  const text = (
    msg.message.conversation ||
    msg.message.extendedTextMessage?.text ||
    ''
  ).trim().toLowerCase();

  if (!text) return;

  // Enrutar comandos
  const command = text.split(' ')[0];
  const validCommands = ['entrada', 'salida', 'estado', 'informe', 'ayuda'];

  if (validCommands.includes(command)) {
    await handleCommand(command, jid, phone, msg, pendingFlows);
  } else {
    await sendMessage(jid, MENSAJES.comandoDesconocido);
  }
}

// Limpiar flujos expirados cada minuto
setInterval(() => {
  const now = Date.now();
  for (const [jid, flow] of pendingFlows) {
    if (now - flow.timestamp > FLOW_TIMEOUT_MS) {
      pendingFlows.delete(jid);
    }
  }
}, 60000);

module.exports = { handleMessage };
