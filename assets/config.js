
// Configuración de API - Lee de variables inyectadas en build time o runtime
const URL_DESARROLLO = "http://127.0.0.1:8080";
const URL_PRODUCCION = "https://bodega-tia-matha-backend.onrender.com";

// Variable global inyectada por Railway (RAILWAY_STATIC_URL o similar)
// o definida en window.__ENV__ al cargar la página
function getEnv(key, defaultValue = "") {
  // Prioridad: window.__ENV__ > window[key] > default
  if (typeof window !== "undefined") {
    if (window.__ENV__ && window.__ENV__[key]) return window.__ENV__[key];
    if (window[key]) return window[key];
  }
  return defaultValue;
}

export const API_KEY = getEnv("API_KEY", "ESTENOESELTOKEN");
export const API_BASE = getEnv("API_BASE", 
  (typeof window !== "undefined" && (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname.startsWith("192.168.") ||
    window.location.hostname.startsWith("10.")
  )) ? URL_DESARROLLO : URL_PRODUCCION
);

// Helper para inyectar config desde el servidor (para Railway static)
export function injectConfig(config) {
  if (typeof window !== "undefined") {
    window.__ENV__ = { ...window.__ENV__, ...config };
  }
}

