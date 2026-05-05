const { sendMessage } = require('./whatsapp');
const { MENSAJES } = require('./messages');
const { getWorkerByPhone, appendFichaje, getWorkerTodayRecords } = require('./sheets');
const { savePhoto } = require('./photos');
const { estaEnZona } = require('./location');
const { getFechaHoy, getHoraActual, calcularHoras } = require('./utils');
const { generarInforme } = require('./reports');
const config = require('./config');

async function handleCommand(command, jid, phone, msg, pendingFlows) {
  switch (command) {
    case 'ayuda':
      await sendMessage(jid, MENSAJES.ayuda);
      break;

    case 'entrada':
    case 'salida':
      await iniciarFichaje(command, jid, phone, pendingFlows);
      break;

    case 'estado':
      await mostrarEstado(jid, phone);
      break;

    case 'informe':
      await enviarInforme(jid, phone);
      break;
  }
}

async function iniciarFichaje(tipo, jid, phone, pendingFlows) {
  // Verificar que el trabajador esta registrado
  const worker = await getWorkerByPhone(phone);
  if (!worker) {
    await sendMessage(jid, MENSAJES.noRegistrado);
    return;
  }

  // Verificar fichajes existentes hoy
  const fecha = getFechaHoy();
  const records = await getWorkerTodayRecords(phone, fecha);
  const entradas = records.filter((r) => r[3] === 'entrada');
  const salidas = records.filter((r) => r[3] === 'salida');

  if (tipo === 'entrada' && entradas.length > 0) {
    await sendMessage(jid, MENSAJES.yaFichoEntrada);
    return;
  }

  if (tipo === 'salida') {
    if (entradas.length === 0) {
      await sendMessage(jid, MENSAJES.noHayEntrada);
      return;
    }
    if (salidas.length > 0) {
      await sendMessage(jid, MENSAJES.yaSalio);
      return;
    }
  }

  // Iniciar flujo: pedir foto
  pendingFlows.set(jid, {
    tipo,
    paso: 'foto',
    phone,
    nombre: worker.nombre,
    timestamp: Date.now(),
  });

  await sendMessage(jid, MENSAJES.enviarFoto(tipo));
}

async function handlePendingFlow(jid, msg, pendingFlows) {
  const flow = pendingFlows.get(jid);
  if (!flow) return;

  if (flow.paso === 'foto') {
    // Esperamos una imagen
    const imageMsg = msg.message.imageMessage || msg.message.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
    if (!imageMsg) {
      await sendMessage(jid, MENSAJES.esperandoFoto);
      return;
    }

    // Guardar foto
    const fotoRuta = await savePhoto(msg, flow.phone, flow.tipo);
    flow.fotoRuta = fotoRuta;
    flow.paso = 'ubicacion';
    flow.timestamp = Date.now();

    await sendMessage(jid, MENSAJES.enviarUbicacion);

  } else if (flow.paso === 'ubicacion') {
    // Esperamos ubicacion
    const locationMsg = msg.message.locationMessage || msg.message.liveLocationMessage;
    if (!locationMsg) {
      await sendMessage(jid, MENSAJES.esperandoUbicacion);
      return;
    }

    const lat = locationMsg.degreesLatitude;
    const lng = locationMsg.degreesLongitude;
    const enZona = estaEnZona(lat, lng);

    // Registrar en Google Sheets
    const fecha = getFechaHoy();
    const hora = getHoraActual();

    await appendFichaje({
      telefono: flow.phone,
      nombre: flow.nombre,
      fecha,
      tipo: flow.tipo,
      hora,
      latitud: lat,
      longitud: lng,
      enZona,
      fotoRuta: flow.fotoRuta,
    });

    // Responder
    let respuesta;
    if (flow.tipo === 'entrada') {
      respuesta = MENSAJES.entradaRegistrada(hora);
    } else {
      // Calcular horas trabajadas
      const records = await getWorkerTodayRecords(flow.phone, fecha);
      const entrada = records.find((r) => r[3] === 'entrada');
      const horasTrabajadas = entrada ? calcularHoras(entrada[4], hora) : '';
      respuesta = MENSAJES.salidaRegistrada(hora, horasTrabajadas);
    }

    if (!enZona) {
      respuesta += '\n' + MENSAJES.fueraDeZona;
    }

    await sendMessage(jid, respuesta);
    pendingFlows.delete(jid);
  }
}

async function mostrarEstado(jid, phone) {
  const worker = await getWorkerByPhone(phone);
  if (!worker) {
    await sendMessage(jid, MENSAJES.noRegistrado);
    return;
  }

  const fecha = getFechaHoy();
  const records = await getWorkerTodayRecords(phone, fecha);

  if (records.length === 0) {
    await sendMessage(jid, MENSAJES.sinFichaje);
    return;
  }

  const entrada = records.find((r) => r[3] === 'entrada');
  const salida = records.find((r) => r[3] === 'salida');

  if (entrada && salida) {
    const horas = calcularHoras(entrada[4], salida[4]);
    await sendMessage(jid, MENSAJES.estadoCompleto(entrada[4], salida[4], horas));
  } else if (entrada) {
    await sendMessage(jid, MENSAJES.estadoEntrada(entrada[4]));
  }
}

async function enviarInforme(jid, phone) {
  if (phone !== config.adminPhone) {
    await sendMessage(jid, MENSAJES.soloAdmin);
    return;
  }

  const informe = await generarInforme();
  await sendMessage(jid, informe);
}

module.exports = { handleCommand, handlePendingFlow };
