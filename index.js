const { connectWhatsApp } = require('./whatsapp');
const { handleMessage } = require('./messageHandler');
const config = require('./config');
const fs = require('fs');

// Crear directorio de fotos si no existe
if (!fs.existsSync(config.fotosDir)) {
  fs.mkdirSync(config.fotosDir, { recursive: true });
}

console.log('Iniciando bot de fichaje...');
console.log('Escanea el codigo QR con WhatsApp para conectar.');

connectWhatsApp(handleMessage);
