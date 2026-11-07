/* =============================================================================
   Gestión de sesión compartida - Evita llamadas duplicadas a /api/auth/me
   Bodega Tía Martha
   ============================================================================= */

import { yo } from "../login/login.js";

let sesionPromise = null;
let sesionDatos = null;

/**
 * Obtiene los datos de sesión. Si ya se está cargando, devuelve la misma promesa.
 * Si ya se cargó, devuelve los datos en caché.
 */
export async function obtenerSesion() {
  if (sesionDatos) {
    return sesionDatos;
  }
  if (!sesionPromise) {
    sesionPromise = yo().then(datos => {
      sesionDatos = datos;
      sesionPromise = null;
      return datos;
    }).catch(err => {
      sesionPromise = null;
      throw err;
    });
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
