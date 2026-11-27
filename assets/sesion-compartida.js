/* =============================================================================
   Gestión de sesión compartida - Evita llamadas duplicadas a /api/auth/me
   Bodega Tía Martha
   ============================================================================= */

import { yo } from "../login/login.js";

let sesionPromise = null;
let sesionDatos = null;
let validada = 0;
let generacion = 0;
window.addEventListener("sesion-limpiada", limpiarSesionCache);

/**
 * Obtiene los datos de sesión. Si ya se está cargando, devuelve la misma promesa.
 * Si ya se cargó, devuelve los datos en caché.
 */
export async function obtenerSesion({ forzar = false } = {}) {
  if (!forzar && sesionDatos && Date.now() - validada < 30000) {
    return sesionDatos;
  }
  if (!sesionPromise) {
    const actual = generacion;
    const pendiente = yo().then(datos => {
      if (actual !== generacion) throw Object.assign(new Error("Sesión invalidada."), { status: 401 });
      sesionDatos = datos;
      validada = Date.now();
      return datos;
    }).finally(() => {
      if (sesionPromise === pendiente) sesionPromise = null;
    });
    sesionPromise = pendiente;
  }
  return sesionPromise;
}

/**
 * Retorna los datos de sesión si ya están cargados, o null si aún no.
 */
export function getSesionCache() {
  return sesionDatos;
}

/**
 * Invalida la caché de sesión (usar al hacer logout).
 */
export function limpiarSesionCache() {
  generacion++;
  validada = 0;
  sesionDatos = null;
  sesionPromise = null;
}

/**
 * Aplica el nombre de usuario a todos los elementos con data-usuario-nombre.
 */
export function aplicarNombreUsuario(usuario) {
  const nombre = usuario.nombreCompleto || usuario.logeo || "Usuario";
  document.querySelectorAll('[data-usuario-nombre]').forEach(el => {
    el.textContent = nombre;
  });
}
