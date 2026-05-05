require('dotenv').config();

module.exports = {
  spreadsheetId: process.env.SPREADSHEET_ID,
  credentialsPath: process.env.GOOGLE_CREDENTIALS_PATH || './credentials.json',
  obra: {
    lat: parseFloat(process.env.OBRA_LAT) || 0,
    lng: parseFloat(process.env.OBRA_LNG) || 0,
    radio: parseInt(process.env.OBRA_RADIO_METROS) || 200,
  },
  adminPhone: process.env.ADMIN_PHONE || '',
  fotosDir: process.env.FOTOS_DIR || './fotos',
};
