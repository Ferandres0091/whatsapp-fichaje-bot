const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const config = require('./config');

/**
 * Descarga y guarda la foto del mensaje. Redimensiona a 800px de ancho.
 * Retorna la ruta relativa del archivo guardado.
 */
async function savePhoto(msg, telefono, tipo) {
  const buffer = await downloadMediaMessage(msg, 'buffer', {});

  const now = new Date();
  const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
  const filename = `${telefono}_${tipo}_${timestamp}.jpg`;
  const filepath = path.join(config.fotosDir, filename);

  await sharp(buffer)
    .resize(800, null, { withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toFile(filepath);

  return filename;
}

module.exports = { savePhoto };
