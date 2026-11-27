import { obtenerSesion } from "../login/login.js";
import { estadosCajas, abierta, permiso, fresco } from "./caja-api.js";

let cajaActivaGlobal = null, consulta = null;
function mostrarNotificacionGlobal(apertura) {
  let aviso = document.getElementById("notificacionCajaGlobal");
  if (!aviso) {
    aviso = document.createElement("div");
    aviso.id = "notificacionCajaGlobal"; aviso.className = "alert alert-info mb-3";
    aviso.setAttribute("role", "status");
    document.querySelector("main")?.prepend(aviso);
  }
  aviso.hidden = false;
  aviso.className = "alert alert-info mb-3";
  aviso.textContent = `Turno propio #${apertura.idAperturaCaja} — ${apertura.nombreCaja ?? `Caja ${apertura.idCaja}`} — jornada ${apertura.jornada ?? "histórica"} — cajero ID ${apertura.idUsuario}.`;
  cajaActivaGlobal = apertura;
}
function ocultarNotificacionGlobal() {
  document.getElementById("notificacionCajaGlobal")?.setAttribute("hidden", "");
  cajaActivaGlobal = null;
}
export function verificarYMostrarCajaActiva() {
  if (consulta) return consulta;
  consulta = (async () => {
    const sesion = await obtenerSesion();
    if (!permiso(sesion, "CAJ_APERTURAR")) { ocultarNotificacionGlobal(); return null; }
    const estados = await estadosCajas();
    let propio = estados.map(e => e.apertura)
      .find(a => abierta(a) && String(a.idUsuario) === String(sesion.idUsuario));
    const pendiente = estados.flatMap(e => e.turnosPendientesCajero || [])[0];
    // Los pendientes solo exponen idAperturaCaja, idCaja y jornada.
    if (!propio && pendiente) propio = await fresco(`/api/aperturas-caja/${pendiente.idAperturaCaja}/saldo`);
    if (propio) {
      mostrarNotificacionGlobal(propio);
      if (propio.jornada !== estados[0]?.jornada) {
        const aviso = document.getElementById("notificacionCajaGlobal");
        aviso.className = "alert alert-warning mb-3";
        aviso.textContent += " Turno pendiente de una jornada anterior: debe cerrarse antes de operar.";
      }
    } else ocultarNotificacionGlobal();
    return propio;
  })().catch(error => {
    ocultarNotificacionGlobal();
    // No se inventa una caja abierta ni se presenta un fallo como un estado válido.
    if (error.status !== 401) {
      const main = document.querySelector("main");
      let aviso = document.getElementById("notificacionCajaGlobal");
      if (!aviso && main) { aviso = document.createElement("div"); aviso.id = "notificacionCajaGlobal"; main.prepend(aviso); }
      if (aviso) { aviso.hidden = false; aviso.className = "alert alert-warning"; aviso.textContent = "No se pudo verificar el estado de Caja. Consulte el módulo antes de operar."; }
    }
    return null;
  }).finally(() => { consulta = null; });
  return consulta;
}
export { mostrarNotificacionGlobal, ocultarNotificacionGlobal, cajaActivaGlobal };
window.addEventListener("caja-actualizada", verificarYMostrarCajaActiva);
window.addEventListener("pageshow", e => { if (e.persisted) verificarYMostrarCajaActiva(); });
window.addEventListener("sesion-limpiada", ocultarNotificacionGlobal);
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", verificarYMostrarCajaActiva, { once: true });
else verificarYMostrarCajaActiva();
