import { obtenerURL } from "../assets/config.js";

let CSRF_HEADER = "X-CSRF-TOKEN";

let csrfToken = null;

// --- Caché de peticiones GET para evitar llamadas duplicadas ---
const cacheGet = new Map(); // ruta -> { datos, tiempo }
const pendientesGet = new Map();
const CACHE_TTL_MS = 30000; // 30 segundos
let versionSesion = 0;
let versionCache = 0;

export function invalidarCache() {
  versionCache++;
  cacheGet.clear();
  pendientesGet.clear();
}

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
// getApiBase se importa desde config.js (línea 1)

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
  versionSesion++;
  setCsrf(null);
  invalidarCache();
  window.dispatchEvent(new Event("sesion-limpiada"));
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
  // Conserva los detalles de validación sin alterar el contrato HTTP.
  err.errores = datos && (datos.errores || datos.errors);
  return err;
}

function ejecutar(metodo, ruta, cuerpo, opciones) {
  // Señales de cancelación, headers u otras opciones particulares conservan
  // su petición propia. Nunca se comparten escrituras ni resultados entre sesiones.
  const compartible = metodo === "GET" && cuerpo === undefined
    && Object.keys(opciones || {}).every(clave => clave === "fresco");
  if (!compartible) return ejecutarSolicitud(metodo, ruta, cuerpo, opciones);
  if (!opciones?.fresco && ruta !== "/api/auth/me") {
    const cache = obtenerCacheGet(ruta);
    if (cache !== null) return Promise.resolve(structuredClone(cache));
  }
  const url = new URL(obtenerURL(ruta), location.origin);
  url.hash = "";
  url.searchParams.sort(); // Conserva el orden entre valores de una misma clave.
  const clave = JSON.stringify([versionSesion, versionCache, url.href]);
  if (!pendientesGet.has(clave)) {
    const pendiente = ejecutarSolicitud(metodo, ruta, cuerpo, opciones).finally(() => {
      if (pendientesGet.get(clave) === pendiente) pendientesGet.delete(clave);
    });
    pendientesGet.set(clave, pendiente);
  }
  // Cada consumidor recibe sus propios datos; sort/splice de una vista no
  // modifica la respuesta que está utilizando otra.
  return pendientesGet.get(clave).then(datos => structuredClone(datos));
}

async function ejecutarSolicitud(metodo, ruta, cuerpo, opciones) {
  const version = versionSesion;
  const cacheVersion = versionCache;
  const { fresco = false, respuesta = "json", headers: headersExtra, ...opcionesFetch } = opciones || {};
  // Usar caché para GET si existe y no expiró
  if (metodo === "GET" && respuesta === "json" && ruta !== "/api/auth/me" && !fresco) {
    const cache = obtenerCacheGet(ruta);
    if (cache !== null) {
      return cache;
    }
  }

  const headers = { Accept: respuesta === "blob" ? "text/csv" : "application/json", ...headersExtra };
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
      cache: "no-store",
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      ...opcionesFetch,
    });
  } catch (e) {
    throw errorDeRed();
  }

  const datos = res.ok && respuesta === "blob" ? await res.blob() : await parse(res);
  if (version !== versionSesion) {
    throw errorDeRespuesta({ status: 401 }, { mensaje: "Sesión invalidada." });
  }
  if (res.ok && metodo === "GET" && cacheVersion !== versionCache) {
    // La escritura terminó después de iniciar esta lectura: no entregar ese
    // saldo/listado antiguo ni incorporarlo a caché. Leer en la generación actual.
    return ejecutar(metodo, ruta, cuerpo, { ...opciones, fresco: true });
  }
  if (!res.ok) {
    if (res.status === 401 && ruta !== "/api/auth/login") {
      limpiarSesion();
      window.dispatchEvent(new Event("sesion-expirada"));
    }
    const err = errorDeRespuesta(res, datos);
    err.esCsrf = esFalloCsrf(metodo, res, datos);
    throw err;
  }
  // Guardar en caché para GET exitosos
  if (metodo === "GET" && respuesta === "json" && ruta !== "/api/auth/me"
      && cacheVersion === versionCache && !res.headers.get("Cache-Control")?.includes("no-store")) {
    guardarCacheGet(ruta, datos);
  }
  if (metodo !== "GET") invalidarCache();

  return datos;
}

async function renovarCsrf() {
  const { obtenerSesion } = await import("../assets/sesion-compartida.js");
  const datos = await obtenerSesion({ forzar: true });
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
      throw err;
    }
    return await ejecutar(metodo, ruta, cuerpo, opciones);
  }
}

// ✅ Actualizado: Usar obtenerURL para las rutas
export async function login(logeo, clave) {
  limpiarSesion();
  const data = await api("POST", "/api/auth/login", {
    logeo: logeo,
    clave: clave,
  });
  setCsrf(data.csrfToken, data.csrfHeader);
  return data;
}

export async function yo() {
  const data = await api("GET", "/api/auth/me");
  setCsrf(data.csrfToken, data.csrfHeader);
  return data;
}

export async function logout() {
  try {
    // ✅ Usar obtenerURL en lugar de ruta directa
    await api("POST", "/api/auth/logout");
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
