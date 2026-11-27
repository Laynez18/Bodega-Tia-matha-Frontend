import { logout } from "../login/login.js";
import { confirmar, toast } from "./componentes-ui.js";

let temporizador;
let cerrando = false;
let iniciado = false;
export async function cerrarSesion({ automatico = false } = {}) {
  if (cerrando) return;
  cerrando = true;
  try {
    if (!automatico && !await confirmar({
      titulo: "Cerrar sesión", mensaje: "¿Desea cerrar la sesión actual?",
      textoConfirmar: "Cerrar sesión", sensible: true,
    })) return;
    const { bloquear, irAlLogin } = await import("./verificar-sesion.js");
    bloquear();
    clearTimeout(temporizador);
    await logout();
    try {
      localStorage.removeItem("mm-usuario-recordado");
      localStorage.setItem("mm-logout", String(Date.now()));
    } catch {}
    irAlLogin(automatico);
  } catch (error) {
    // No afirmar que la cookie HttpOnly fue invalidada si falló el servidor.
    toast("No se pudo cerrar la sesión en el servidor. Reintente o cierre el navegador.", { tipo: "error", duracion: 0 });
    const { verificarAcceso } = await import("./verificar-sesion.js");
    await verificarAcceso();
    resetearTemporizador();
  } finally { cerrando = false; }
}
function resetearTemporizador() {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => cerrarSesion({ automatico: true }), 15 * 60 * 1000);
}
export function iniciarControlInactividad() {
  if (iniciado) return;
  iniciado = true;
  ["mousemove", "keydown", "click", "scroll", "touchstart"].forEach(ev => {
    window.addEventListener(ev, resetearTemporizador, { capture: true, passive: true });
  });
  resetearTemporizador();
}
window.cerrarSesion = cerrarSesion;
iniciarControlInactividad();
