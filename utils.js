function getFechaHoy() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function getHoraActual() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}

function cleanPhone(jid) {
  return jid.split('@')[0];
}

function calcularHoras(horaEntrada, horaSalida) {
  const [hE, mE] = horaEntrada.split(':').map(Number);
  const [hS, mS] = horaSalida.split(':').map(Number);
  const minutos = (hS * 60 + mS) - (hE * 60 + mE);
  if (minutos <= 0) return '0h 0min';
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${h}h ${m}min`;
}

module.exports = { getFechaHoy, getHoraActual, cleanPhone, calcularHoras };
