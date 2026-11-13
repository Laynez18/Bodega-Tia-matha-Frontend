import { obtenerSesion, aplicarNombreUsuario, limpiarSesionCache } from "./sesion-compartida.js";

const REDIRIGIR_A_LOGIN_KEY = "mm_redirect_login";

function yaFueRedirigidoRecientemente() {
  try {
    return sessionStorage.getItem(REDIRIGIR_A_LOGIN_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function marcarRedirigido() {
  try {
    sessionStorage.setItem(REDIRIGIR_A_LOGIN_KEY, "1");
  } catch (e) {}
}

(function() {
  // 🚫 Nunca autoredirigir si ya estamos en la página de login
  const yaEstaEnLogin = window.location.pathname === "/login/login.html";
  if (yaEstaEnLogin) {
    return;
  }

  (async function() {
    try {
      const datos = await obtenerSesion();
      aplicarNombreUsuario(datos);
    } catch (err) {
      // Solo redirigir en 401 (sesión expirada/inválida). No redirigir en errores de red (0):
      // si el backend está caído, enviar al usuario al login no sirve de nada porque
      // tampoco podrá autenticarse ahí.
      if (err.status === 401 && !yaFueRedirigidoRecientemente()) {
        limpiarSesionCache();
        marcarRedirigido();
        window.location.href = "../login/login.html";
      } else if (err.status === 0) {
        console.warn("[verificar-sesion] Error de red, no se redirige a login.");
      } else {
        console.error("Error verificando sesion:", err);
      }
    }
  })();
})();
