const { google } = require('googleapis');
const config = require('./config');

let sheetsClient = null;

async function getClient() {
  if (sheetsClient) return sheetsClient;

  const auth = new google.auth.GoogleAuth({
    keyFile: config.credentialsPath,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  sheetsClient = google.sheets({ version: 'v4', auth });
  return sheetsClient;
}

async function appendFichaje({ telefono, nombre, fecha, tipo, hora, latitud, longitud, enZona, fotoRuta }) {
  const sheets = await getClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: config.spreadsheetId,
    range: 'Fichajes!A:I',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[telefono, nombre, fecha, tipo, hora, latitud, longitud, enZona ? 'SI' : 'NO', fotoRuta]],
    },
  });
}

async function getWorkerByPhone(telefono) {
  const sheets = await getClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: config.spreadsheetId,
    range: 'Trabajadores!A:E',
  });

  const rows = res.data.values || [];
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === telefono && rows[i][3] === 'SI') {
      return { telefono: rows[i][0], nombre: rows[i][1], obra: rows[i][2], activo: true };
    }
  }
  return null;
}

async function getTodayRecords(fecha) {
  const sheets = await getClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: config.spreadsheetId,
    range: 'Fichajes!A:I',
  });

  const rows = res.data.values || [];
  return rows.filter((row, i) => i > 0 && row[2] === fecha);
}

async function getWorkerTodayRecords(telefono, fecha) {
  const records = await getTodayRecords(fecha);
  return records.filter((row) => row[0] === telefono);
}

async function getAllWorkers() {
  const sheets = await getClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: config.spreadsheetId,
    range: 'Trabajadores!A:E',
  });

  const rows = res.data.values || [];
  return rows
    .slice(1)
    .filter((row) => row[3] === 'SI')
    .map((row) => ({ telefono: row[0], nombre: row[1], obra: row[2] }));
}

module.exports = { appendFichaje, getWorkerByPhone, getTodayRecords, getWorkerTodayRecords, getAllWorkers };
