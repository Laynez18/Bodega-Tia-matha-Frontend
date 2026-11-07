import { API_BASE, API_KEY, API_URLS, obtenerURL, getApiBase, injectConfig } from "../assets/config.js";

let CSRF_HEADER = "X-CSRF-TOKEN";

let csrfToken = null;

// --- Caché de peticiones GET para evitar llamadas duplicadas ---
const cacheGet = new Map(); // ruta -> { datos, tiempo }
const CACHE_TTL_MS = 30000; // 30 segundos

function obtenerCacheGet(ruta) {
  const entrada = cacheGet.get(ruta);
  if (!entrada) return null;
  if (Date.now() - entrada.tiempo > CACHE_TTL_MS) {
    cacheGet.delete(ruta);
    return null;
  }
  return entrada.datos;
}

function guardarCacheGet(ruta, datos) {
  cacheGet.set(ruta, { datos, tiempo: Date.now() });
}

// ✅ Exportar funciones helper
export function getApiBase() {
  return getApiBase(); // Usar la función getApiBase() de config.js
}

export function getCsrfHeader() {
  return CSRF_HEADER;
}

export function tieneCsrf() {
  return csrfToken !== null;
}

export function setCsrf(token, header) {
  csrfToken = token || null;
  if (header) {
    CSRF_HEADER = header;
  }
}

export function limpiarSesion() {
  setCsrf(null);
}

// ✅ Nueva función: Obtener API_BASE actual (reactivo)
function obtenerApiBaseActual() {
  // Intentar obtener de window.__ENV__ primero, luego de la config exportada
  if (typeof window !== "undefined" && window.__ENV__ && window.__ENV__.API_BASE) {
    return window.__ENV__.API_BASE;
  }
  // Retornar la API_BASE exportada (puede tener fallback desarrollo)
  return API_BASE;
}

// ✅ Actualizar: Construir URL usando obtenerAPIBaseActual
function construirRuta(ruta) {
  // Si la ruta ya empieza con /api/, usar obtenerURL
  if (ruta.startsWith("/api/")) {
    return obtenerURL(ruta);
  }
  // Si es una ruta completa (ya tiene dominio), usarla tal cual
  if (ruta.startsWith("http://") || ruta.startsWith("https://")) {
    return ruta;
  }
  // Ruta relativa o corta - completar con base actual
  const base = obtenerApiBaseActual();
  if (!base || base === URL_DESARROLLO && window.location.hostname !== "localhost") {
    // En producción sin config, intentar con URL por defecto
    return obtenerURL(ruta);
  }
  // Construir URL manualmente si base es válida
  const baseLimpia = base.endsWith("/") ? base : base + "/";
  if (ruta.startsWith("/")) {
    return baseLimpia + ruta.slice(1);
  }
  return baseLimpia + ruta;
}

// ✅ Actualizado: Usar función parse interna
async function parse(res) {
  const texto = await res.text();
  if (!texto) {
    return null;
  }
  try {
    return JSON.parse(texto);
  } catch (e) {
    return { mensaje: texto };
  }
}

function esFalloCsrf(metodo, res, datos) {
  return (
    metodo !== "GET" &&
    res.status === 403 &&
    String((datos && datos.mensaje) || "")
      .toUpperCase()
      .indexOf("CSRF") !== -1
  );
}

function errorDeRed() {
  const err = new Error("No se pudo conectar con el servidor.");
  err.status = 0;
  err.codigo = 0;
  err.mensaje = err.message;
  return err;
}

function errorDeRespuesta(res, datos) {
  const err = new Error(
    (datos && datos.mensaje) || "Error inesperado (" + res.status + ").",
  );
  err.status = res.status;
  err.codigo = datos && datos.codigo;
  err.mensaje = datos && datos.mensaje;
  return err;
}

async function ejecutar(metodo, ruta, cuerpo, opciones) {
  // Usar caché para GET si existe y no expiró
  if (metodo === "GET") {
    const cache = obtenerCacheGet(ruta);
    if (cache !== null) {
      return cache;
    }
  }

  const headers = { Accept: "application/json" };
  // Usar API_KEY si está definida (no usar default "ESTENOESELTOKEN")
  const apiKey = API_KEY && API_KEY !== "ESTENOESELTOKEN" ? API_KEY : "";
  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }
  if (cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (csrfToken && metodo !== "GET") {
    headers[CSRF_HEADER] = csrfToken;
  }

  let res;
  try {
    // ✅ Usar obtenerURL que interna usa getApiBaseActual()
    const urlCompleta = obtenerURL(ruta);
    res = await fetch(urlCompleta, {
      method: metodo,
      headers: headers,
      credentials: "include",
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      ...opciones,
    });
  } catch (e) {
    throw errorDeRed();
  }

  const datos = await parse(res);
  if (!res.ok) {
    const err = errorDeRespuesta(res, datos);
    err.esCsrf = esFalloCsrf(metodo, res, datos);
    throw err;
  }

  // Guardar en caché para GET exitosos
  if (metodo === "GET") {
    guardarCacheGet(ruta, datos);
  }

  return datos;
}

async function renovarCsrf() {
  // ✅ Usar obtenerURL en lugar de concatenación directa
  const url = obtenerURL("/api/auth/me");
  const res = await fetch(url, {
    credentials: "include",
  });
  if (!res.ok) {
    return false;
  }
  const datos = await parse(res);
  if (!datos || !datos.csrfToken) {
    return false;
  }
  setCsrf(datos.csrfToken, datos.csrfHeader);
  return true;
}

// ✅ Actualizado: Usar obtenerURL en la definición de api
export async function api(metodo, ruta, cuerpo, opciones) {
  try {
    // ✅ Pasar la ruta tal cual - ejecutar() se encargará de obtenerURL
    return await ejecutar(metodo, ruta, cuerpo, opciones);
  } catch (err) {
    if (!err.esCsrf) {
      throw err;
    }
    const renovado = await renovarCsrf();
    if (!renovado) {
      const errSesion = errorDeRespuesta({ status: 401 }, null);
      errSesion.mensaje = "No hay sesion activa.";
      errSesion.message = errSesion.mensaje;
      errSesion.status = 401;
      throw errSesion;
    }
    return await ejecutar(metodo, ruta, cuerpo, opciones);
  }
}

// ✅ Actualizado: Usar obtenerURL para las rutas
export async function login(logeo, clave) {
  const data = await api("POST", "/api/auth/login", {
    logeo: logeo,
    clave: clave,
  });
  setCsrf(data.csrfToken, data.csrfHeader);
  return data;
}

export async function yo() {
  // ✅ Usar obtenerURL en lugar de ruta directa
  const data = await api("GET", obtenerURL("/api/auth/me"));
  setCsrf(data.csrfToken, data.csrfHeader);
  return data;
}

export async function logout() {
  try {
    // ✅ Usar obtenerURL en lugar de ruta directa
    await api("POST", obtenerURL("/api/auth/logout"));
  } finally {
    limpiarSesion();
  }
}

// ✅ Exportar funciones de sesión desde assets/sesion-compartida.js
export { obtenerSesion, limpiarSesionCache } from "../assets/sesion-compartida.js";
export { aplicarNombreUsuario } from "../assets/sesion-compartida.js";

// ✅ Función auxiliar para verificar permisos
export function puede(permiso, permisos) {
  if (!permisos || !permisos.length) {
    return false;
  }
  return permisos.indexOf(permiso) !== -1 || permisos.indexOf("*") !== -1;
}