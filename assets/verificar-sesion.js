import { obtenerSesion, aplicarNombreUsuario, limpiarSesionCache } from "./sesion-compartida.js";

(async function() {
  try {
    const datos = await obtenerSesion();
    aplicarNombreUsuario(datos);
  } catch (err) {
    // 🚫 Evitar bucle infinito: si ya estamos en la ruta de login, no se redirige a login.
    const yaEstaEnLogin = window.location.pathname.indexOf("/login/") !== -1;
    if (yaEstaEnLogin) {
      console.warn("[verificar-sesion] Sesión inválida pero ya estamos en /login/, se omite redirección.");
      return;
    }

    if (err.status === 401 || err.status === 0) {
      limpiarSesionCache();
      window.location.href = "../login/";
    } else {
      console.error("Error verificando sesion:", err);
    }
  }
})();
