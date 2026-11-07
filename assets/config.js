// Configuraci�n de API - Lee de variables inyectadas en build time o runtime
const URL_DESARROLLO = "http://127.0.0.1:8080";
// URL de producci�n configurada para Railway - Se define desde las variables de entorno
// La URL antigua era: https://bodega-tia-matha-backend.onrender.com
const URL_PRODUCCION_BASE = "https://bodega-tia-matha-backend-production.up.railway.app";

// Variable global inyectada por Railway (RAILWAY_STATIC_URL o similar)
// o definida en window.__ENV__ al cargar la p�gina
function getEnv(key, defaultValue = "") {
  // Prioridad: window.__ENV__ > window[key] > default
  if (typeof window !== "undefined") {
    if (window.__ENV__ && window.__ENV__[key]) return window.__ENV__[key];
    if (window[key]) return window[key];
  }
  return defaultValue;
}

// Exportar configuraci�n centralizada
export const API_BASE = getEnv("API_BASE");
export const API_KEY = getEnv("API_KEY", "ESTENOESELTOKEN");

// URLs helpers - Usar API_BASE principal para todas las llamadas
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
 * @param {string} endpoint - Nombre del endpoint en API_URLS
 * @param {string} ruta - Ruta adicional (opcional)
 * @returns {string} URL completa
 */
export function obtenerURL(endpoint, ruta = "") {
  const base = API_BASE || "";
  // Si la base ya termina con /, no agregar otro
  const baseLimpia = base.endsWith("/") ? base : base + "/";
  // Si la ruta comienza con /, quitarlo para evitar doble barra
  const rutaLimpia = ruta.startsWith("/") ? ruta.slice(1) : ruta;
  return baseLimpia + endpoint + (rutaLimpia ? "/" + rutaLimpia : "");
}

// Helper para inyectar config desde el servidor (para Railway static)
export function injectConfig(config) {
  if (typeof window !== "undefined") {
    window.__ENV__ = { ...window.__ENV__, ...config };
    // Actualizar API_BASE despues de inyectar
    if (config.API_BASE) {
      // No hacemos nada aquí, API_BASE es reactivo
    }
  }
}