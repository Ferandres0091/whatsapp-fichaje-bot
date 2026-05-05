const MENSAJES = {
  bienvenida: 'Bot de Fichaje - Obra activo.',
  ayuda: `*Comandos disponibles:*
• *entrada* - Fichar llegada (requiere foto + ubicacion)
• *salida* - Fichar salida (requiere foto + ubicacion)
• *estado* - Ver tu fichaje de hoy
• *informe* - Informe diario (solo admin)
• *ayuda* - Mostrar este mensaje`,

  noRegistrado: 'No estas registrado como trabajador. Contacta con tu encargado.',
  comandoDesconocido: 'Comando no reconocido. Escribe *ayuda* para ver los comandos disponibles.',

  // Flujo entrada/salida
  enviarFoto: (tipo) => `Fichaje de *${tipo}*. Envia una foto (selfie) para continuar.`,
  enviarUbicacion: 'Foto recibida. Ahora envia tu *ubicacion* (compartir ubicacion en WhatsApp).',
  esperandoFoto: 'Necesito una foto para continuar. Envia una selfie.',
  esperandoUbicacion: 'Necesito tu ubicacion. Usa el boton de "Compartir ubicacion" en WhatsApp.',

  // Confirmaciones
  entradaRegistrada: (hora) => `Entrada registrada a las ${hora}. Buen dia!`,
  salidaRegistrada: (hora, horasTrabajadas) => `Salida registrada a las ${hora}. Horas trabajadas: ${horasTrabajadas}.`,
  fueraDeZona: 'AVISO: Te encuentras fuera de la zona de la obra. Se ha registrado igualmente.',

  // Estado
  sinFichaje: 'No tienes fichajes registrados para hoy.',
  estadoEntrada: (hora) => `Hoy fichaste entrada a las ${hora}. Aun no has fichado salida.`,
  estadoCompleto: (entrada, salida, horas) => `Hoy: Entrada ${entrada} | Salida ${salida} | ${horas}`,

  // Errores
  yaFichoEntrada: 'Ya tienes una entrada registrada hoy. Usa *salida* para fichar la salida.',
  noHayEntrada: 'No tienes entrada registrada hoy. Usa *entrada* primero.',
  yaSalio: 'Ya fichaste la salida hoy.',
  soloAdmin: 'Este comando es solo para administradores.',

  // Informe
  informeVacio: 'No hay fichajes registrados para hoy.',

  // Timeout
  flujoExpirado: 'El proceso ha expirado. Vuelve a escribir el comando para reiniciar.',
};

module.exports = { MENSAJES };
