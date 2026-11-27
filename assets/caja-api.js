import { api, obtenerSesion } from "../login/login.js";

export const fresco = ruta => api("GET", ruta, undefined, { fresco: true });
export const moneda = valor => valor == null ? "—" : `S/ ${Number(valor).toFixed(2)}`;
export const activo = fila => fila.estado !== false && fila.estado !== "0";
export const permiso = (sesion, codigo) => sesion.permisos?.includes("*") || sesion.permisos?.includes(codigo);
export const abierta = apertura => apertura?.situacion === "A" && apertura.estado === "1";

export function importe(valor, { cero = false } = {}) {
  const texto = String(valor).trim();
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(texto) || (!cero && Number(texto) === 0)) {
    throw new Error(cero ? "Ingrese un importe no negativo con hasta dos decimales." : "Ingrese un importe positivo con hasta dos decimales.");
  }
  return Number(texto);
}

// La lista física no expone estado. El endpoint operativo sí, y no se
// interpreta nunca aperturada:"0" como un booleano verdadero.
export async function estadosCajas() {
  const cajas = await fresco("/api/cajas");
  const estados = await Promise.all(cajas.map(c => fresco(`/api/aperturas-caja/estado?idCaja=${c.id}`)));
  return estados.filter(e => e.estado === "1");
}

export async function turnoPropio() {
  const sesion = await obtenerSesion();
  const estados = await estadosCajas();
  const pendientes = estados.flatMap(e => e.turnosPendientesCajero || []);
  if (pendientes.some(a => a.jornada !== estados[0]?.jornada)) {
    throw new Error("Existe un turno pendiente de una jornada anterior. Debe cerrarlo antes de operar.");
  }
  const estado = estados.find(e => abierta(e.apertura) && String(e.apertura.idUsuario) === String(sesion.idUsuario) && e.apertura.jornada === e.jornada);
  if (!estado) throw new Error("Necesita un turno propio vigente para esta operación.");
  return estado.apertura;
}

export function fechaComercialLima() {
  // Campos LocalDateTime comerciales heredados: sin sufijo UTC.
  // El backend decide la fecha financiera efectiva en America/Lima.
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).format(new Date()).replace(" ", "T");
}
