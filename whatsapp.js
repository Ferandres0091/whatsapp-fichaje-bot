const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

let sock = null;
let messageCallback = null;

async function connectWhatsApp(onMessage) {
  messageCallback = onMessage;
  const { state, saveCreds } = await useMultiFileAuthState('./auth_info');

  sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      if (statusCode !== DisconnectReason.loggedOut) {
        console.log('Reconectando...');
        connectWhatsApp(onMessage);
      } else {
        console.log('Sesion cerrada. Elimina auth_info/ y reinicia para escanear QR.');
      }
    } else if (connection === 'open') {
      console.log('Bot conectado a WhatsApp');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
      if (msg.key.fromMe) continue;
      if (!msg.message) continue;
      if (messageCallback) await messageCallback(msg);
    }
  });
}

function getSock() {
  return sock;
}

async function sendMessage(jid, text) {
  if (!sock) return;
  await sock.sendMessage(jid, { text });
}

module.exports = { connectWhatsApp, getSock, sendMessage };
