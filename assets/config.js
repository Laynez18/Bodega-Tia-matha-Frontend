// Configuración pública: el navegador solo conoce el mismo origen.
// API_BASE y CODIGO_API permanecen exclusivamente en el proceso del proxy.
export const API_BASE = "";
export const CODIGO_API = "";

export const API_URLS = {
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
  AUDITORIA: "/api/auditoria",
  TIPOS_IDENTIDAD: "/api/tipos-identidad",
  CONTRATOS: "/api/contratos",
  CARGOS: "/api/cargos",
  TIPOS_USUARIO: "/api/usuarios/tipos",
  ROL_USUARIO: "/api/usuarios/roles",
};

export function getApiBase() {
  return API_BASE;
}

export function obtenerURL(endpoint, ruta = "") {
  const endpointResuelto = API_URLS[endpoint] || endpoint;
  const base = endpointResuelto.startsWith("/api/")
    ? endpointResuelto
    : `/api/${String(endpointResuelto).replace(/^\/+/, "")}`;
  const adicional = String(ruta || "").replace(/^\/+/, "");
  return adicional ? `${base.replace(/\/+$/, "")}/${adicional}` : base;
}

export function obtenerURLLogica(nombreClave, rutaAdicional = "") {
  return obtenerURL(nombreClave, rutaAdicional);
}

// Compatibilidad con módulos existentes; ya no se acepta configuración pública.
export function injectConfig() {}
