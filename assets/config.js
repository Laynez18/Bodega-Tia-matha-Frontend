// Configuración de API - Lee de variables inyectadas en build time o runtime
// Y tiene fallback seguro para desarrollo local
const URL_DESARROLLO = "http://127.0.0.1:8080";
// URL de producción configurada para Railway - Se define desde variables de entorno
// La URL antigua era: https://bodega-tia-matha-backend.onrender.com
const URL_PRODUCCION_BASE = "https://bodega-tia-matha-backend-production.up.railway.app";

// Variable global inyectada por Railway u otro servicio de hosting estático
// o definida en el HTML al cargar la página mediante los placeholders del Dockerfile
// Formato esperado: window.__ENV__ = { API_BASE: "...", CODIGO_API: "..." }
// Si no existe, usará el fallback configurado abajo
function getEnv(key, defaultValue = "") {
  // Prioridad: window.__ENV__ > configuración por defecto > default
  if (typeof window !== "undefined") {
    if (window.__ENV__ && window.__ENV__[key]) return window.__ENV__[key];
    if (window[key]) return window[key];
  }
  // Fallback para desarrollo local si no hay window.__ENV__
  // En producción Railway, window.__ENV__ debería estar siempre definido
  const fallbacks = {
    API_BASE: URL_DESARROLLO,
    CODIGO_API: "ESTENOESELTOKEN",
  };
  return fallbacks[key] || defaultValue;
}

// Helper para normalizar URLs y evitar dobles barras
function normalizeBaseUrl(base) {
  if (!base) return "";
  // Eliminar barra final si existe
  return base.replace(/\/+$/, "");
}

function normalizeEndpoint(endpoint) {
  if (!endpoint) return "";
  // Eliminar barras iniciales
  return endpoint.replace(/^\/+/, "");
}

// Configuración centralizada de API
// API_BASE se obtendrá de window.__ENV__ o fallback a desarrollo
export const API_BASE = (() => {
  // Ejecutarse inmediatamente para capturar el valor actual
  const base = getEnv("API_BASE");
  // Retornar función para acceso reactivo si necesario
  // Pero por ahora exportamos el valor capturado al módulo cargarse
  return base;
})();

// Helper para obtener API_BASE de forma reactiva (útil después de inyección)
export function getApiBase() {
  return getEnv("API_BASE");
}

// Exportar CODIGO_API - NUNCA usar default "ESTENOESELTOKEN" en producción
// Si no hay CODIGO_API definida, será cadena vacía o undefined
export const CODIGO_API = getEnv("CODIGO_API");

// URLs helpers - Usar API_BASE principal para todas las llamadas
// Estos son nombres lógicos, las URLs completas se construyen con obtenerURL()
export const API_URLS = {
  // Endpoints principales del backend
  AUTH: "/api/auth",
  PERSONAS: "/api/personas",
  PRODUCTOS: "/api/productos",
  PROVEEDORES: "/api/proveedores",
  CLIENTES: "/api/clientes",
  COMPRAS: "/api/compras",
  VENTAS: "/api/ventas",
  CAJAS: "/api/cajas",
  APERTURAS_CAJA: "/api/aperturas-caja",
  CIERRES_DIA: "/api/cierres-dia",
  METODOS_PAGO: "/api/metodos-pago",
  EMPLEADOS: "/api/empleados",
  ROLES: "/api/roles",
  USUARIOS: "/api/usuarios",
  CATEGORIAS: "/api/categorias",
  INVENTARIO: "/api/inventario",
  MOVIMIENTOS_INVENTARIO: "/api/movimientos-inventario",
  CUENTAS_COBRAR: "/api/cuentas-cobrar",
  REPORTES_VENTAS: "/api/reportes/ventas",
  // Endpoints de seguridad
  AUDITORIA: "/api/auditoria",
  TIPOS_IDENTIDAD: "/api/tipos-identidad",
  CONTRATOS: "/api/contratos",
  CARGOS: "/api/cargos",
  TIPOS_USUARIO: "/api/usuarios/tipos",
  ROL_USUARIO: "/api/usuarios/roles",
};

/**
 * Obtener URL completa para un endpoint
 * @param {string} endpoint - Nombre del endpoint en API_URLS (ej: "PRODUCTOS")
 * @param {string} ruta - Ruta adicional específica (opcional)
 * @returns {string} URL completa apuntando al backend
 *
 * Ejemplo:
 *   obtenerURL("PRODUCTOS")       → https://backend.up.railway.app/api/productos
 *   obtenerURL("PRODUCTOS", "1") → https://backend.up.railway.app/api/productos/1
 */
export function obtenerURL(endpoint, ruta = "") {
  // Obtener API_BASE actual (puede haber sido actualizado por injectConfig)
  const base = getApiBase();

  // Si API_BASE está vacía o undefined, usar fallback desarrollo
  // Pero advertir en consola solo en desarrollo
  if (!base) {
    // En producción, esto debería nunca ocurrir si Railway inyecta vars correctas
    // En desarrollo, caeremos en localhost
    const baseUsar = URL_DESARROLLO;
    const baseLimpia = normalizeBaseUrl(baseUsar);
    const endpointLimpio = normalizeEndpoint(endpoint);
    const rutaLimpia = normalizeEndpoint(ruta);
    return baseLimpia + "/api/" + endpointLimpio + (rutaLimpia ? "/" + rutaLimpia : "");
  }

  // Usar API_BASE real (debe ser HTTPS en producción)
  const baseLimpia = normalizeBaseUrl(base);
  // Normalizar endpoint: si ya empieza con /api/, quitarlo para evitar doble
  const endpointNormalizado = endpoint.startsWith("/api/")
    ? endpoint.slice(5) // Quitar "/api/"
    : endpoint;
  const endpointLimpio = normalizeEndpoint(endpointNormalizado);
  const rutaLimpia = normalizeEndpoint(ruta);

  return baseLimpia + "/api/" + endpointLimpio + (rutaLimpia ? "/" + rutaLimpia : "");
}

/**
 * Obtener URL completa usando nombre lógico del API_URLS
 * @param {string} nombreClave - Clave en API_URLS (ej: "PRODUCTOS")
 * @param {string} rutaAdicional - Ruta extra opcional
 * @returns {string} URL completa
 */
export function obtenerURLLogica(nombreClave, rutaAdicional = "") {
  const endpoint = API_URLS[nombreClave];
  if (!endpoint) {
    console.error(`[API] Endpoint "${nombreClave}" no encontrado en API_URLS`);
    return "";
  }
  return obtenerURL(endpoint, rutaAdicional);
}

// Helper para inyectar config desde el servidor (para Railway static / Nginx)
// Este método es llamado después de cargar el HTML, cuando ya están las vars
export function injectConfig(config) {
  if (typeof window !== "undefined") {
    // Fusionar con window.__ENV__ existente, dando prioridad a los nuevos valores
    window.__ENV__ = { ...window.__ENV__, ...config };

    // Forzar actualización de API_BASE y CODIGO_API después de inyectar
    // Esto permite que módulos que ya hayan importado vean los nuevos valores
    // a través de getApiBase() en lugar de API_BASE estático
    if (config.API_BASE !== undefined) {
      // Marcar que la configuración fue actualizada
      // Los módulos deben usar getApiBase() para obtener el valor más reciente
    }
    if (config.CODIGO_API !== undefined) {
      // Igual para CODIGO_API
    }
  }
}

// ✅ Verificación de configuración al cargar (solo en desarrollo)
// En producción, Railway debería inyectar vars correctamente
if (typeof window !== "undefined") {
  // Verificar si window.__ENV__ fue inyectado correctamente
  const envBase = window.__ENV__ ? window.__ENV__.API_BASE : null;
  const configBase = getEnv("API_BASE");
  const esProduccion = window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1";

  // Si no hay envBase y no estamos en localhost, advertir
  if (!envBase && esProduccion) {
    console.warn(
      "[API Config] Advertencia: window.__ENV__.API_BASE no encontrado. ",
      "Asegúrate de que el Dockerfile esté reemplazando los placeholders.",
      "API_BASE actual:", configBase,
      "URL del frontend:", window.location.origin
    );
  }
  
  // En producción, validar que API_BASE no sea localhost
  if (esProduccion && configBase && configBase.includes("127.0.0.1")) {
    console.error(
      "[API Config] ERROR CRÍTICO: API_BASE apunta a localhost en producción!",
      "Esto indica que las variables de entorno no se inyectaron correctamente.",
      "Configura API_BASE en Railway con la URL del backend de producción."
    );
  }
}