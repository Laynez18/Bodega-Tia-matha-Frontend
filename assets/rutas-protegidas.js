// Permisos existentes del menú; no reemplaza la autorización del backend.
export const rutas = {
  "/inicio/inicio.html": {},
  "/seguridad/seguridad.html": { permisos: ["SEG_USUARIO", "SEG_ROL", "SEG_AUDITORIA"] },
  "/seguridad/usuarios.html": { permisos: ["SEG_USUARIO"] },
  "/seguridad/empleados.html": { permisos: ["SEG_USUARIO"] },
  "/seguridad/roles.html": { permisos: ["SEG_ROL"] },
  "/seguridad/permisos.html": { permisos: ["SEG_ROL"] },
  "/seguridad/auditoria.html": { permisos: ["SEG_AUDITORIA"] },
  "/mantenimiento/mantenimiento.html": { paneles: {
    "pane-productos": "MAN_PRODUCTO", "pane-empleados": "MAN_EMPLEADO",
    "pane-clientes": "MAN_CLIENTE", "pane-proveedores": "MAN_PROVEEDOR", "pane-categorias": "MAN_CATEGORIA",
  } },
  "/compras/compras.html": { paneles: { "pane-ordenes-compra": "com:orden:ver", "pane-proveedores": "com:proveedor:ver" } },
  "/inventario/inventario.html": { paneles: {
    "pane-stock": "inv:producto:ver", "pane-categorias": "inv:producto:ver",
    "pane-marcas": "inv:producto:ver", "pane-presentaciones": "inv:producto:ver",
    "pane-subcategorias": "inv:producto:ver",
  } },
  "/ventas/ventas.html": { paneles: {
    "pane-ventas-dia": "venta:crear", "pane-clientes": ["venta:crear","cliente:crear","cliente:editar"],
    "pane-comprobantes": ["venta:crear","boleta:ver"],
  } },
  "/creditos/creditos.html": { paneles: {
    "pane-ctas": "cuenta-cobrar:ver", "pane-autorizados": ["cuenta-cobrar:ver","cuenta-cobrar:generar"],
    "pane-cobros": ["pago-cuenta:ver","pago-cuenta:registrar"],
  } },
  "/caja/caja.html": { paneles: {
    "pane-apertura": ["CAJ_APERTURAR", "CAJ_CERRAR"], "pane-movimientos": "CAJ_MOVIMIENTO",
    "pane-historial": ["CAJ_APERTURAR", "caja:ver"],
    "pane-cajas": ["caja:ver", "caja:crear", "caja:editar", "caja:estado"],
  } },
  "/reportes/reportes.html": { paneles: {
    "pane-resumen": { todos: ["REP_VENTAS","REP_INVENTARIO","REP_CAJA","com:orden:ver","cuenta-cobrar:ver","pago-cuenta:ver","inv:costo:ver"] },
    "pane-ventas": "REP_VENTAS", "pane-compras": { todos: ["REP_VENTAS","com:orden:ver"] }, "pane-caja": "REP_CAJA",
    "pane-creditos": { todos: ["cuenta-cobrar:ver","pago-cuenta:ver"] }, "pane-inventario": "REP_INVENTARIO",
    "pane-proveedores": { todos: ["REP_VENTAS","com:proveedor:ver","com:orden:ver"] },
    "pane-clientes": { todos: ["REP_VENTAS","cuenta-cobrar:ver"] },
    "pane-rentabilidad": { todos: ["REP_VENTAS","inv:costo:ver"] },
  } },
};

export function tienePermiso(datos, requeridos) {
  const permisos = datos?.permisos || [];
  if (requeridos && !Array.isArray(requeridos) && typeof requeridos === "object") {
    return permisos.includes("*") || Array.isArray(requeridos.todos) && requeridos.todos.length > 0 && requeridos.todos.every(p => permisos.includes(p));
  }
  return permisos.includes("*") || (Array.isArray(requeridos) ? requeridos : [requeridos]).some(p => permisos.includes(p));
}

export function puedeAcceder(url, datos) {
  const destino = new URL(url, location.href);
  const regla = rutas[destino.pathname];
  if (!regla) return false;
  if (regla.paneles) {
    const panel = destino.hash.slice(1);
    return panel ? !!regla.paneles[panel] && tienePermiso(datos, regla.paneles[panel])
      : Object.values(regla.paneles).some(p => tienePermiso(datos, p));
  }
  return !regla.permisos || tienePermiso(datos, regla.permisos);
}

export function filtrarAccesos(contenedor, datos) {
  contenedor.querySelectorAll("a[href]").forEach(enlace => {
    const url = new URL(enlace.getAttribute("href"), location.href);
    if (url.origin === location.origin && rutas[url.pathname]) {
      enlace.hidden = !puedeAcceder(url, datos);
      if (enlace.parentElement.matches(".nav-item")) enlace.parentElement.hidden = enlace.hidden;
    }
  });
  const regla = rutas[location.pathname];
  Object.entries(regla?.paneles || {}).forEach(([id, permiso]) => {
    const permitido = tienePermiso(datos, permiso);
    document.getElementById(id)?.toggleAttribute("hidden", !permitido);
    document.querySelectorAll(`[data-bs-target="#${id}"]`).forEach(b => { b.hidden = !permitido; });
  });
}
