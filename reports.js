const { getTodayRecords, getAllWorkers } = require('./sheets');
const { getFechaHoy, calcularHoras } = require('./utils');
const { MENSAJES } = require('./messages');

async function generarInforme() {
  const fecha = getFechaHoy();
  const records = await getTodayRecords(fecha);
  const workers = await getAllWorkers();

  if (records.length === 0) {
    return MENSAJES.informeVacio;
  }

  // Agrupar fichajes por trabajador
  const fichajes = {};
  for (const row of records) {
    const tel = row[0];
    if (!fichajes[tel]) fichajes[tel] = { nombre: row[1], entrada: null, salida: null, enZona: true };
    if (row[3] === 'entrada') {
      fichajes[tel].entrada = row[4];
      if (row[7] === 'NO') fichajes[tel].enZona = false;
    }
    if (row[3] === 'salida') {
      fichajes[tel].salida = row[4];
      if (row[7] === 'NO') fichajes[tel].enZona = false;
    }
  }

  // Presentes y ausentes
  const presentes = Object.keys(fichajes);
  const ausentes = workers.filter((w) => !presentes.includes(w.telefono));

  let informe = `*INFORME DIARIO - ${fecha}*\n\n`;
  informe += `*Presentes (${presentes.length}):*\n`;

  for (const tel of presentes) {
    const f = fichajes[tel];
    let linea = `• ${f.nombre}: Entrada ${f.entrada || '-'}`;
    if (f.salida) {
      const horas = calcularHoras(f.entrada, f.salida);
      linea += ` | Salida ${f.salida} | ${horas}`;
    } else {
      linea += ' | En obra';
    }
    if (!f.enZona) linea += ' ⚠️ FUERA DE ZONA';
    informe += linea + '\n';
  }

  if (ausentes.length > 0) {
    informe += `\n*Ausentes (${ausentes.length}):*\n`;
    for (const w of ausentes) {
      informe += `• ${w.nombre}\n`;
    }
  }

  informe += `\n_Total: ${presentes.length}/${workers.length} trabajadores_`;
  return informe;
}

module.exports = { generarInforme };
