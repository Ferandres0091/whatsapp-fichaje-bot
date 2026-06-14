const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys');

const pino = require('pino');
const QRCode = require('qrcode');

let sock = null;
let messageCallback = null;

async function connectWhatsApp(onMessage) {
  messageCallback = onMessage;

  const { state, saveCreds } = await useMultiFileAuthState('./auth_info');
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: ['Chrome', 'Windows', '10'],
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log('Escaneá este QR:\n');
      QRCode.toString(qr, { type: 'terminal', small: true }, (err, url) => {
        if (err) return console.error(err);
        console.log(url);
      });
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      console.log('Conexión cerrada. Código:', statusCode);

      if (statusCode !== DisconnectReason.loggedOut) {
        setTimeout(() => connectWhatsApp(onMessage), 3000);
      } else {
        console.log('Sesión cerrada. Borrá auth_info y reiniciá.');
      }
    }

    if (connection === 'open') {
      console.log('✅ Bot conectado a WhatsApp');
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
