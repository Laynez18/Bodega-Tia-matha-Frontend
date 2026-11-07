import { obtenerSesion, aplicarNombreUsuario, limpiarSesionCache } from "./sesion-compartida.js";

(async function() {
  try {
    const datos = await obtenerSesion();
    aplicarNombreUsuario(datos);
  } catch (err) {
    if (err.status === 401 || err.status === 0) {
      limpiarSesionCache();
      window.location.href = "../login/login.html";
    } else {
      console.error("Error verificando sesion:", err);
    }
  }
})();
