import { api, obtenerSesion } from "../login/login.js";

const badgeRegistros = document.getElementById("badgeRegistros");
let totalRegistros = 0;
let permisosSesion = [];

// Filtros de fecha globales
let filtroDesde = null;
let filtroHasta = null;

// ============================================================
// MOCK DATA SERVICE (desarrollo) — se desactiva si hay backend real
// ============================================================
const MOCK_ENABLED = false; // Backend ya implementa todos los endpoints

const MOCK_DATA = {
  ventas: [
    { id: 1, fVenta: "2026-11-05", numeroDocumento: "B001-000123", nombreCliente: "Público General", total: 152.50, metodoPago: "EFECTIVO", estado: "EMITIDO", nombreUsuario: "admin", saldo: 0 },
    { id: 2, fVenta: "2026-11-05", numeroDocumento: "B001-000124", nombreCliente: "Juan Pérez", total: 89.90, metodoPago: "TARJETA", estado: "EMITIDO", nombreUsuario: "admin", saldo: 0 },
    { id: 3, fVenta: "2026-11-04", numeroDocumento: "F001-000045", nombreCliente: "María González", total: 1250.00, metodoPago: "TRANSFERENCIA", estado: "EMITIDO", nombreUsuario: "cajero1", saldo: 1250.00 },
    { id: 4, fVenta: "2026-11-04", numeroDocumento: "B001-000125", nombreCliente: "Carlos Ruiz", total: 45.30, metodoPago: "EFECTIVO", estado: "ANULADO", nombreUsuario: "cajero1", saldo: 0 },
    { id: 5, fVenta: "2026-11-03", numeroDocumento: "B001-000126", nombreCliente: "Ana Torres", total: 312.75, metodoPago: "EFECTIVO", estado: "EMITIDO", nombreUsuario: "admin", saldo: 0 },
    { id: 6, fVenta: "2026-11-03", numeroDocumento: "B001-000127", nombreCliente: "Luis Mendoza", total: 67.80, metodoPago: "TARJETA", estado: "EMITIDO", nombreUsuario: "admin", saldo: 0 },
    { id: 7, fVenta: "2026-11-02", numeroDocumento: "F001-000046", nombreCliente: "Empresa SAC", total: 2450.00, metodoPago: "TRANSFERENCIA", estado: "EMITIDO", nombreUsuario: "cajero1", saldo: 0 },
    { id: 8, fVenta: "2026-11-02", numeroDocumento: "B001-000128", nombreCliente: "Público General", total: 23.50, metodoPago: "EFECTIVO", estado: "EMITIDO", nombreUsuario: "cajero1", saldo: 0 },
    { id: 9, fVenta: "2026-11-01", numeroDocumento: "B001-000129", nombreCliente: "Rosa Flores", total: 189.90, metodoPago: "EFECTIVO", estado: "EMITIDO", nombreUsuario: "admin", saldo: 189.90 },
    { id: 10, fVenta: "2026-11-01", numeroDocumento: "B001-000130", nombreCliente: "Pedro Castro", total: 78.00, metodoPago: "TARJETA", estado: "EMITIDO", nombreUsuario: "admin", saldo: 0 },
  ],
  compras: [
    { id: 1, fCompra: "2026-11-05", numeroDocumento: "F001-000012", nombreProveedor: "Distribuidora ABC", total: 5400.00, estado: "RECIBIDO", nombreUsuario: "almacen1" },
    { id: 2, fCompra: "2026-11-04", numeroDocumento: "F001-000013", nombreProveedor: "Importaciones XYZ", total: 3200.50, estado: "PENDIENTE", nombreUsuario: "almacen1" },
    { id: 3, fCompra: "2026-11-03", numeroDocumento: "B001-000045", nombreProveedor: "Lácteos del Sur", total: 1850.00, estado: "RECIBIDO", nombreUsuario: "admin" },
    { id: 4, fCompra: "2026-11-02", numeroDocumento: "F001-000014", nombreProveedor: "Bebidas Norte", total: 2100.75, estado: "RECIBIDO", nombreUsuario: "almacen1" },
    { id: 5, fCompra: "2026-11-01", numeroDocumento: "B001-000046", nombreProveedor: "Snacks Andinos", total: 980.00, estado: "ANULADO", nombreUsuario: "admin" },
  ],
  aperturas: [
    { idAperturaCaja: 1, fApertura: "2026-11-05 08:00:00", fCierre: "2026-11-05 20:00:00", nombreUsuario: "cajero1", montoInicial: 200.00, situacion: "C" },
    { idAperturaCaja: 2, fApertura: "2026-11-04 08:00:00", fCierre: "2026-11-04 20:00:00", nombreUsuario: "cajero1", montoInicial: 200.00, situacion: "C" },
    { idAperturaCaja: 3, fApertura: "2026-11-03 08:00:00", fCierre: "2026-11-03 20:00:00", nombreUsuario: "admin", montoInicial: 200.00, situacion: "C" },
    { idAperturaCaja: 4, fApertura: "2026-11-02 08:00:00", fCierre: "2026-11-02 20:00:00", nombreUsuario: "cajero1", montoInicial: 200.00, situacion: "C" },
    { idAperturaCaja: 5, fApertura: "2026-11-01 08:00:00", fCierre: "2026-11-01 20:00:00", nombreUsuario: "admin", montoInicial: 200.00, situacion: "C" },
    { idAperturaCaja: 6, fApertura: "2026-11-06 08:00:00", fCierre: null, nombreUsuario: "cajero1", montoInicial: 200.00, situacion: "A" },
  ],
  productos: [
    { id: 1, codigoBarras: "7751234001234", nombre: "Arroz Costeño 1kg", stock: 45, stockMinimo: 10 },
    { id: 2, codigoBarras: "7751234001241", nombre: "Azúcar Rubia 1kg", stock: 8, stockMinimo: 15 },
    { id: 3, codigoBarras: "7751234001258", nombre: "Aceite Primor 900ml", stock: 32, stockMinimo: 8 },
    { id: 4, codigoBarras: "7751234001265", nombre: "Fideos Don Vittorio 500g", stock: 0, stockMinimo: 12 },
    { id: 5, codigoBarras: "7751234001272", nombre: "Leche Gloria 1L", stock: 60, stockMinimo: 20 },
    { id: 6, codigoBarras: "7751234001289", nombre: "Gaseosa Inca Kola 2L", stock: 24, stockMinimo: 10 },
    { id: 7, codigoBarras: "7751234001296", nombre: "Paneton D'Onofrio 900g", stock: 15, stockMinimo: 5 },
    { id: 8, codigoBarras: "7751234001302", nombre: "Chocolate Sublime 30g", stock: 100, stockMinimo: 30 },
  ],
  movimientos: [
    { id: 1, fMovimiento: "2026-11-05 09:15:00", nombreProducto: "Arroz Costeño 1kg", nombreTipoMovimientoInv: "Ingreso por compra", cantidad: 50, stockNuevo: 45 },
    { id: 2, fMovimiento: "2026-11-05 10:30:00", nombreProducto: "Azúcar Rubia 1kg", nombreTipoMovimientoInv: "Salida por venta", cantidad: -5, stockNuevo: 8 },
    { id: 3, fMovimiento: "2026-11-05 11:45:00", nombreProducto: "Aceite Primor 900ml", nombreTipoMovimientoInv: "Ingreso por compra", cantidad: 20, stockNuevo: 32 },
    { id: 4, fMovimiento: "2026-11-05 12:00:00", nombreProducto: "Fideos Don Vittorio 500g", nombreTipoMovimientoInv: "Salida por venta", cantidad: -3, stockNuevo: 0 },
    { id: 5, fMovimiento: "2026-11-04 15:20:00", nombreProducto: "Leche Gloria 1L", nombreTipoMovimientoInv: "Ingreso por compra", cantidad: 40, stockNuevo: 60 },
    { id: 6, fMovimiento: "2026-11-04 16:00:00", nombreProducto: "Gaseosa Inca Kola 2L", nombreTipoMovimientoInv: "Salida por venta", cantidad: -8, stockNuevo: 24 },
    { id: 7, fMovimiento: "2026-11-03 10:00:00", nombreProducto: "Paneton D'Onofrio 900g", nombreTipoMovimientoInv: "Ingreso por compra", cantidad: 25, stockNuevo: 15 },
    { id: 8, fMovimiento: "2026-11-03 11:30:00", nombreProducto: "Chocolate Sublime 30g", nombreTipoMovimientoInv: "Salida por venta", cantidad: -20, stockNuevo: 100 },
  ],
  empleados: [
    { id: 1, nDocumento: "71813429", nombre: "Juan Carlos", apPaterno: "Pérez", apMaterno: "Gómez", cargo: "Cajero", turno: "Mañana", celular: "987654321", estado: "1" },
    { id: 2, nDocumento: "72548913", nombre: "María Elena", apPaterno: "González", apMaterno: "Ruiz", cargo: "Almacenero", turno: "Tarde", celular: "912345678", estado: "1" },
    { id: 3, nDocumento: "73125684", nombre: "Carlos Alberto", apPaterno: "Mendoza", apMaterno: "Torres", cargo: "Administrador", turno: "Completo", celular: "998877665", estado: "1" },
    { id: 4, nDocumento: "74589213", nombre: "Ana Patricia", apPaterno: "Flores", apMaterno: "Castro", cargo: "Cajero", turno: "Noche", celular: "955443322", estado: "1" },
    { id: 5, nDocumento: "75123489", nombre: "Luis Fernando", apPaterno: "Ramírez", apMaterno: "Vargas", cargo: "Vendedor", turno: "Mañana", celular: "933221144", estado: "0" },
  ],
  usuarios: [
    { idUsuario: 1, logeo: "admin", fecCre: "2026-10-01", nombreCompleto: "Administrador Principal" },
    { idUsuario: 2, logeo: "cajero1", fecCre: "2026-10-02", nombreCompleto: "Juan Pérez Gómez" },
    { idUsuario: 3, logeo: "almacen1", fecCre: "2026-10-03", nombreCompleto: "María González Ruiz" },
    { idUsuario: 4, logeo: "vendedor1", fecCre: "2026-10-04", nombreCompleto: "Carlos Mendoza Torres" },
  ],
  cierres_dia: [
    { 
      id: 1, 
      fecha: "2026-11-05", 
      timestamp: "2026-11-05T20:30:00", 
      totalInicial: 400, 
      totalDeclarado: 650.50, 
      totalSobrante: 250.50,
      detalle: [
        { idCaja: 1, nombreCaja: "CAJA 01 - Mostrador principal", usuario: "cajero1", montoInicial: 200, montoDeclarado: 350.50, sobrante: 150.50 },
        { idCaja: 2, nombreCaja: "CAJA 02 - Almacén", usuario: "admin", montoInicial: 200, montoDeclarado: 300, sobrante: 100 }
      ]
    },
    { 
      id: 2, 
      fecha: "2026-11-04", 
      timestamp: "2026-11-04T20:15:00", 
      totalInicial: 400, 
      totalDeclarado: 580, 
      totalSobrante: 180,
      detalle: [
        { idCaja: 1, nombreCaja: "CAJA 01 - Mostrador principal", usuario: "cajero1", montoInicial: 200, montoDeclarado: 320, sobrante: 120 },
        { idCaja: 2, nombreCaja: "CAJA 02 - Almacén", usuario: "admin", montoInicial: 200, montoDeclarado: 260, sobrante: 60 }
      ]
    }
  ]
};

async function fetchWithMock(endpoint, mockKey) {
  if (!MOCK_ENABLED) {
    try {
      return await api("GET", endpoint);
    } catch (err) {
      // Si falla el backend real y mock está desactivado, propagar error
      throw err;
    }
  }

  try {
    // Intentar backend real primero
    return await api("GET", endpoint);
  } catch (err) {
    // Si falla (404, 500, network), usar mock
    if (err.status === 404 || err.status === 500 || err.status === 0) {
      console.warn(`[Mock] Usando datos simulados para ${endpoint} (${err.mensaje || err.message})`);
      return MOCK_DATA[mockKey] || [];
    }
    throw err;
  }
}

function fm(n) { return "S/ " + (n || 0).toFixed(2); }

function irALoginLocal(err) {
  if (err && err.status === 401) { window.location.href = "../login/login.html"; return true; }
  return false;
}

function puede(permiso) {
  return permisosSesion.includes(permiso) || permisosSesion.includes("*");
}

async function obtenerSesion() {
  try {
    const sesion = await obtenerSesion();
    permisosSesion = sesion.permisos || [];
  } catch (e) { permisosSesion = []; }
}

function celdaTexto(texto) {
  const td = document.createElement("td");
  td.textContent = texto === null || texto === undefined ? "" : texto;
  return td;
}

function filaVacia(tablaId, columnas, mensaje) {
  const tbody = document.querySelector("#" + tablaId + " tbody");
  if (!tbody) return;
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = columnas;
  td.className = "text-center text-muted";
  td.textContent = mensaje;
  tr.appendChild(td);
  tbody.innerHTML = "";
  tbody.appendChild(tr);
}

function obtenerFechas() {
  const desde = document.getElementById("reporte-desde").value;
  const hasta = document.getElementById("reporte-hasta").value;
  return { desde, hasta };
}

function actualizarBadge(n) {
  totalRegistros = n;
  if (badgeRegistros) badgeRegistros.textContent = n + " registros";
}

function filtrarPorFecha(datos, campoFecha, desde, hasta) {
  if (!desde && !hasta) return datos;
  return datos.filter(item => {
    const valor = item[campoFecha];
    if (!valor) return false;
    const fecha = new Date(valor);
    if (isNaN(fecha.getTime())) return false;
    const fechaStr = fecha.toISOString().split("T")[0];
    if (desde && fechaStr < desde) return false;
    if (hasta && fechaStr > hasta) return false;
    return true;
  });
}

/* ============ EXPORTAR CSV ============ */
function exportarCSV(datos, columnas, nombreArchivo) {
  if (!datos || !datos.length) {
    alert("No hay datos para exportar.");
    return;
  }
  const encabezados = columnas.map(c => c.titulo).join(",");
  const filas = datos.map(item =>
    columnas.map(c => {
      let val = item[c.campo];
      if (c.formato) val = c.formato(val, item);
      if (val === null || val === undefined) val = "";
      // Escapar comillas y envolver en comillas si tiene coma, salto o comilla
      const str = String(val).replace(/"/g, '""');
      return /[",\n]/.test(str) ? `"${str}"` : str;
    }).join(",")
  );
  const csv = "\uFEFF" + [encabezados, ...filas].join("\r\n"); // BOM para Excel
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${nombreArchivo}_${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function prepararExportar() {
  // Definir columnas por reporte
  const columnasPorReporte = {
    "btnExportarVentas": {
      datos: () => filtrarPorFecha(MOCK_DATA.ventas, "fVenta", filtroDesde, filtroHasta),
      columnas: [
        { titulo: "Fecha", campo: "fVenta" },
        { titulo: "Comprobante", campo: "numeroDocumento" },
        { titulo: "Cliente", campo: "nombreCliente" },
        { titulo: "Total", campo: "total", formato: v => fm(v) },
        { titulo: "Método Pago", campo: "metodoPago" },
        { titulo: "Estado", campo: "estado" },
        { titulo: "Usuario", campo: "nombreUsuario" },
        { titulo: "Saldo", campo: "saldo", formato: v => fm(v) }
      ],
      nombre: "reporte_ventas"
    },
    "btnExportarCompras": {
      datos: () => filtrarPorFecha(MOCK_DATA.compras, "fCompra", filtroDesde, filtroHasta),
      columnas: [
        { titulo: "Fecha", campo: "fCompra" },
        { titulo: "Documento", campo: "numeroDocumento" },
        { titulo: "Proveedor", campo: "nombreProveedor" },
        { titulo: "Total", campo: "total", formato: v => fm(v) },
        { titulo: "Estado", campo: "estado" },
        { titulo: "Usuario", campo: "nombreUsuario" }
      ],
      nombre: "reporte_compras"
    },
    "btnExportarCaja": {
      datos: () => filtrarPorFecha(MOCK_DATA.aperturas, "fApertura", filtroDesde, filtroHasta),
      columnas: [
        { titulo: "Fecha Apertura", campo: "fApertura" },
        { titulo: "Fecha Cierre", campo: "fCierre", formato: v => v || "-" },
        { titulo: "Usuario", campo: "nombreUsuario" },
        { titulo: "Monto Inicial", campo: "montoInicial", formato: v => fm(v) },
        { titulo: "Estado", campo: "situacion", formato: v => v === "A" ? "Abierta" : "Cerrada" }
      ],
      nombre: "reporte_caja"
    },
    "btnExportarCreditos": {
      datos: () => {
        const ventas = filtrarPorFecha(MOCK_DATA.ventas, "fVenta", filtroDesde, filtroHasta);
        return ventas.filter(v => Number(v.saldo || 0) > 0);
      },
      columnas: [
        { titulo: "Fecha", campo: "fVenta" },
        { titulo: "Cliente", campo: "nombreCliente" },
        { titulo: "Venta #", campo: "id", formato: v => "Venta #" + v },
        { titulo: "Total", campo: "total", formato: v => fm(v) },
        { titulo: "Saldo Pendiente", campo: "saldo", formato: v => fm(v) },
        { titulo: "Estado", campo: "estado" }
      ],
      nombre: "reporte_creditos"
    },
    "btnExportarInventario": {
      datos: () => MOCK_DATA.productos,
      columnas: [
        { titulo: "Código", campo: "codigoBarras" },
        { titulo: "Producto", campo: "nombre" },
        { titulo: "Stock", campo: "stock" },
        { titulo: "Stock Mínimo", campo: "stockMinimo" },
        { titulo: "Estado", campo: "stock", formato: (v, item) => Number(v || 0) <= Number(item.stockMinimo || 0) ? "Bajo stock" : "Óptimo" }
      ],
      nombre: "reporte_inventario_stock"
    },
    "btnExportarEmpleados": {
      datos: () => MOCK_DATA.empleados,
      columnas: [
        { titulo: "Documento", campo: "nDocumento" },
        { titulo: "Nombre", campo: "nombre", formato: (v, item) => [item.nombre, item.apPaterno, item.apMaterno].filter(Boolean).join(" ") },
        { titulo: "Cargo", campo: "cargo" },
        { titulo: "Turno", campo: "turno" },
        { titulo: "Celular", campo: "celular" },
        { titulo: "Estado", campo: "estado", formato: v => v === "1" ? "Activo" : "Inactivo" }
      ],
      nombre: "reporte_empleados"
    },
    "btnExportarAuditoria": {
      datos: () => MOCK_DATA.usuarios,
      columnas: [
        { titulo: "Fecha/Hora", campo: "fecCre" },
        { titulo: "Usuario", campo: "logeo" },
        { titulo: "Módulo", campo: "modulo", formato: () => "Seguridad" },
        { titulo: "Acción", campo: "accion", formato: () => "Registro" },
        { titulo: "Detalle", campo: "detalle", formato: (v, item) => `Usuario ${item.logeo} creado en el sistema` },
        { titulo: "IP/Equipo", campo: "ip", formato: () => "127.0.0.1" }
      ],
      nombre: "reporte_auditoria"
    }
  };

  document.querySelectorAll("button[id^='btnExportar']").forEach(btn => {
    btn.addEventListener("click", () => {
      const config = columnasPorReporte[btn.id];
      if (!config) {
        alert("Exportación no configurada para este reporte.");
        return;
      }
      exportarCSV(config.datos(), config.columnas, config.nombre);
    });
  });
}

/* ============ FILTROS DE FECHA ============ */
function inicializarFiltros() {
  const btnAplicar = document.getElementById("btnAplicarFiltro");
  const btnLimpiar = document.getElementById("btnLimpiarFiltro");
  const inputDesde = document.getElementById("reporte-desde");
  const inputHasta = document.getElementById("reporte-hasta");

  if (btnAplicar) {
    btnAplicar.addEventListener("click", () => {
      filtroDesde = inputDesde.value || null;
      filtroHasta = inputHasta.value || null;
      const btnActivo = tabReportes.querySelector(".nav-link.active");
      if (btnActivo && mapCarga[btnActivo.id]) {
        mapCarga[btnActivo.id]();
      }
    });
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener("click", () => {
      inputDesde.value = "";
      inputHasta.value = "";
      filtroDesde = null;
      filtroHasta = null;
      const btnActivo = tabReportes.querySelector(".nav-link.active");
      if (btnActivo && mapCarga[btnActivo.id]) {
        mapCarga[btnActivo.id]();
      }
    });
  }
}

/* ============ RESUMEN GENERAL ============ */
async function cargarResumen() {
  try {
    const [ventas, compras, aperturas] = await Promise.all([
      fetchWithMock("/api/ventas", "ventas"),
      fetchWithMock("/api/compras", "compras"),
      fetchWithMock("/api/aperturas-caja", "aperturas")
    ]);

    const listaVentas = filtrarPorFecha(ventas || [], "fVenta", filtroDesde, filtroHasta);
    const listaCompras = filtrarPorFecha(compras || [], "fCompra", filtroDesde, filtroHasta);
    const listaAperturas = filtrarPorFecha(aperturas || [], "fApertura", filtroDesde, filtroHasta);

    const totalVentas = listaVentas.reduce((s, v) => s + Number(v.total || 0), 0);
    const totalCompras = listaCompras.reduce((s, c) => s + Number(c.total || 0), 0);

    document.getElementById("resumen-total-ventas").textContent = fm(totalVentas);
    document.getElementById("resumen-cantidad-ventas").textContent = listaVentas.length;
    document.getElementById("resumen-total-compras").textContent = fm(totalCompras);

    const creditos = listaVentas.filter(v => Number(v.saldo || 0) > 0);
    const totalCreditos = creditos.reduce((s, c) => s + Number(c.saldo || 0), 0);
    document.getElementById("resumen-total-creditos").textContent = fm(totalCreditos);

    // Tabla ventas recientes
    const tbody = document.getElementById("tbody-resumen-ventas");
    tbody.innerHTML = "";
    listaVentas.slice(0, 5).forEach((v, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(v.fVenta || ""));
      tr.appendChild(celdaTexto(v.numeroDocumento || ""));
      tr.appendChild(celdaTexto(v.nombreCliente || ""));
      tr.appendChild(celdaTexto(fm(v.total)));
      tbody.appendChild(tr);
    });

    // Tabla caja reciente
    const tbodyCaja = document.getElementById("tbody-resumen-caja");
    tbodyCaja.innerHTML = "";
    (listaAperturas || []).slice(0, 5).forEach((a, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(a.fApertura || ""));
      tr.appendChild(celdaTexto(a.fCierre || "-"));
      tr.appendChild(celdaTexto(a.nombreUsuario || ""));
      tr.appendChild(celdaTexto("Apertura"));
      tr.appendChild(celdaTexto(fm(a.montoInicial)));
      tbodyCaja.appendChild(tr);
    });

    actualizarBadge(listaVentas.length + listaCompras.length);
  } catch (err) {
    if (!irALoginLocal(err)) console.error("Error cargando resumen:", err);
  }
}

/* ============ VENTAS ============ */
async function cargarVentas() {
  const tbody = document.getElementById("tbody-ventas");
  if (!tbody) return;
  try {
    const ventas = (await fetchWithMock("/api/ventas", "ventas")) || [];
    const filtradas = filtrarPorFecha(ventas, "fVenta", filtroDesde, filtroHasta);
    tbody.innerHTML = "";
    if (!filtradas.length) { filaVacia("ventas", 8, "No hay ventas registradas en el rango seleccionado."); actualizarBadge(0); return; }
    filtradas.forEach((v, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(v.fVenta || ""));
      tr.appendChild(celdaTexto(v.numeroDocumento || ""));
      tr.appendChild(celdaTexto(v.nombreCliente || ""));
      tr.appendChild(celdaTexto(fm(v.total)));
      tr.appendChild(celdaTexto(v.metodoPago || "-"));
      tr.appendChild(celdaTexto(v.estado || ""));
      tr.appendChild(celdaTexto(v.nombreUsuario || "-"));
      tbody.appendChild(tr);
    });
    actualizarBadge(filtradas.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='8' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

/* ============ COMPRAS ============ */
async function cargarCompras() {
  const tbody = document.getElementById("tbody-compras");
  if (!tbody) return;
  try {
    const compras = (await fetchWithMock("/api/compras", "compras")) || [];
    const filtradas = filtrarPorFecha(compras, "fCompra", filtroDesde, filtroHasta);
    tbody.innerHTML = "";
    if (!filtradas.length) { filaVacia("compras", 7, "No hay compras registradas en el rango seleccionado."); actualizarBadge(0); return; }
    filtradas.forEach((c, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(c.fCompra || ""));
      tr.appendChild(celdaTexto(c.numeroDocumento || ""));
      tr.appendChild(celdaTexto(c.nombreProveedor || ""));
      tr.appendChild(celdaTexto(fm(c.total)));
      tr.appendChild(celdaTexto(c.estado || ""));
      tr.appendChild(celdaTexto(c.nombreUsuario || "-"));
      tbody.appendChild(tr);
    });
    actualizarBadge(filtradas.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='7' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

/* ============ CAJA ============ */
async function cargarCaja() {
  const tbody = document.getElementById("tbody-caja");
  if (!tbody) return;
  try {
    const [aperturas, cierresDia] = await Promise.all([
      fetchWithMock("/api/aperturas-caja", "aperturas"),
      fetchWithMock("/api/cierres-dia", "cierres_dia").catch(() => [])
    ]);
    
    const listaAperturas = (aperturas || []).filter(a => a.situacion !== "C" && a.situacion !== "0" || 
      (a.situacion === "C" || a.situacion === "0"));
    const filtradas = filtrarPorFecha(listaAperturas, "fApertura", filtroDesde, filtroHasta);
    
    // Obtener la fecha del último "Finalizar día" para calcular heredados correctamente
    let ultimaFinalizacion = null;
    if (cierresDia && cierresDia.length > 0) {
      const sorted = [...cierresDia].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
      ultimaFinalizacion = sorted[0]?.fecha ? new Date(sorted[0].fecha) : null;
    }
    
    tbody.innerHTML = "";
    if (!filtradas.length) { 
      filaVacia("caja", 9, "No hay aperturas de caja en el rango seleccionado."); 
      actualizarBadge(0); 
      return; 
    }
    
    // Para cada apertura, calcular monto heredado (monto declarado del cierre anterior de la misma caja)
    for (let i = 0; i < filtradas.length; i++) {
      const a = filtradas[i];
      const abierta = a.situacion !== "C" && a.situacion !== "0";
      
      // Buscar el cierre anterior de ESTA caja
      let montoHeredado = 0;
      const cierresAnteriores = (aperturas || [])
        .filter(ap => ap.idCaja === a.idCaja && (ap.situacion === "C" || ap.situacion === "0") && ap.idAperturaCaja !== a.idAperturaCaja)
        .sort((x, y) => new Date(y.fCierre || y.fApertura) - new Date(x.fCierre || x.fApertura));
      
      // Si hay un "Finalizar día", solo considerar cierres posteriores a ese
      let cierresValidos = cierresAnteriores;
      if (ultimaFinalizacion) {
        cierresValidos = cierresAnteriores.filter(ap => {
          const fechaCierre = ap.fCierre ? new Date(ap.fCierre) : null;
          return fechaCierre && fechaCierre > ultimaFinalizacion;
        });
      }
      
      if (cierresValidos.length > 0) {
        const ultimoCierre = cierresValidos[0];
        montoHeredado = Number(ultimoCierre.montoDeclarado || ultimoCierre.montoInicial || 0);
      }
      
      const montoInicial = Number(a.montoInicial || 0);
      const totalApertura = montoInicial + montoHeredado;
      const montoDeclarado = a.montoDeclarado !== null && a.montoDeclarado !== undefined 
        ? Number(a.montoDeclarado) 
        : (abierta ? null : montoInicial);
      const sobrante = montoDeclarado !== null ? montoDeclarado - totalApertura : null;
      
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(a.fApertura || ""));
      tr.appendChild(celdaTexto(a.fCierre || "-"));
      tr.appendChild(celdaTexto(a.nombreUsuario || ""));
      tr.appendChild(celdaTexto(fm(montoInicial)));
      tr.appendChild(celdaTexto(montoHeredado > 0 ? fm(montoHeredado) : "-"));
      tr.appendChild(celdaTexto(fm(totalApertura)));
      tr.appendChild(celdaTexto(montoDeclarado !== null ? fm(montoDeclarado) : (abierta ? "—" : fm(montoInicial))));
      tr.appendChild(celdaTexto(sobrante !== null ? fm(sobrante) : (abierta ? "—" : "—")));
      tr.appendChild(celdaTexto(abierta ? "Abierta" : "Cerrada"));
      tbody.appendChild(tr);
    }
    
    actualizarBadge(filtradas.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='9' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

/* ============ CRÉDITOS ============ */
async function cargarCreditos() {
  const tbody = document.getElementById("tbody-creditos");
  if (!tbody) return;
  try {
    const ventas = (await fetchWithMock("/api/ventas", "ventas")) || [];
    const filtradas = filtrarPorFecha(ventas, "fVenta", filtroDesde, filtroHasta);
    const creditos = filtradas.filter(v => Number(v.saldo || 0) > 0);
    tbody.innerHTML = "";
    if (!creditos.length) { filaVacia("creditos", 7, "No hay créditos pendientes en el rango seleccionado."); actualizarBadge(0); return; }
    creditos.forEach((c, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(c.fVenta || ""));
      tr.appendChild(celdaTexto(c.nombreCliente || ""));
      tr.appendChild(celdaTexto("Venta #" + (c.id || "")));
      tr.appendChild(celdaTexto(fm(c.total)));
      tr.appendChild(celdaTexto(fm(c.saldo)));
      tr.appendChild(celdaTexto("Pendiente"));
      tbody.appendChild(tr);
    });
    actualizarBadge(creditos.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='7' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

/* ============ INVENTARIO ============ */
async function cargarStock() {
  const tbody = document.getElementById("tbody-stock");
  if (!tbody) return;
  try {
    const productos = (await fetchWithMock("/api/productos", "productos")) || [];
    tbody.innerHTML = "";
    if (!productos.length) { filaVacia("stock", 6, "No hay productos registrados."); actualizarBadge(0); return; }
    productos.forEach((p, i) => {
      const bajoStock = Number(p.stock || 0) <= Number(p.stockMinimo || 0);
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(p.codigoBarras || ""));
      tr.appendChild(celdaTexto(p.nombre || ""));
      tr.appendChild(celdaTexto(p.stock || 0));
      tr.appendChild(celdaTexto(p.stockMinimo || 0));
      const tdEstado = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "badge " + (bajoStock ? "text-bg-danger" : "text-bg-success");
      badge.textContent = bajoStock ? "Bajo stock" : "Óptimo";
      tdEstado.appendChild(badge);
      tr.appendChild(tdEstado);
      tbody.appendChild(tr);
    });
    actualizarBadge(productos.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='6' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

async function cargarKardex() {
  const tbody = document.getElementById("tbody-kardex");
  if (!tbody) return;
  try {
    const movimientos = (await fetchWithMock("/api/movimientos-inventario", "movimientos")) || [];
    const filtrados = filtrarPorFecha(movimientos, "fMovimiento", filtroDesde, filtroHasta);
    tbody.innerHTML = "";
    if (!filtrados.length) { filaVacia("kardex", 7, "No hay movimientos de inventario en el rango seleccionado."); actualizarBadge(0); return; }
    filtrados.forEach((m, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(m.fMovimiento || ""));
      tr.appendChild(celdaTexto(m.nombreProducto || ""));
      tr.appendChild(celdaTexto(m.nombreTipoMovimientoInv || ""));
      tr.appendChild(celdaTexto(m.cantidad > 0 ? m.cantidad : "-"));
      tr.appendChild(celdaTexto(m.cantidad < 0 ? Math.abs(m.cantidad) : "-"));
      tr.appendChild(celdaTexto(m.stockNuevo || 0));
      tbody.appendChild(tr);
    });
    actualizarBadge(filtrados.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='7' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

/* ============ EMPLEADOS ============ */
async function cargarEmpleados() {
  const tbody = document.getElementById("tbody-empleados");
  if (!tbody) return;
  try {
    const empleados = (await fetchWithMock("/api/empleados", "empleados")) || [];
    tbody.innerHTML = "";
    if (!empleados.length) { filaVacia("empleados", 7, "No hay empleados registrados."); actualizarBadge(0); return; }
    empleados.forEach((e, i) => {
      const nombre = e.nombreCompleto || [e.nombre, e.apPaterno, e.apMaterno].filter(Boolean).join(" ");
      const activo = e.estado !== "0";
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(e.nDocumento || ""));
      tr.appendChild(celdaTexto(nombre));
      tr.appendChild(celdaTexto(e.cargo || ""));
      tr.appendChild(celdaTexto(e.turno || ""));
      tr.appendChild(celdaTexto(e.celular || ""));
      tr.appendChild(celdaTexto(activo ? "Activo" : "Inactivo"));
      tbody.appendChild(tr);
    });
    actualizarBadge(empleados.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='7' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

/* ============ AUDITORÍA ============ */
async function cargarAuditoria() {
  const tbody = document.getElementById("tbody-auditoria");
  if (!tbody) return;
  try {
    // Endpoint real futuro: /api/auditoria
    // Por ahora usa mock de usuarios como placeholder
    const usuarios = (await fetchWithMock("/api/usuarios", "usuarios")) || [];
    tbody.innerHTML = "";
    if (!usuarios.length) {
      tbody.innerHTML = "<tr><td colspan='7' class='text-center text-muted'>No hay registros de auditoría disponibles.</td></tr>";
      actualizarBadge(0);
      return;
    }
    usuarios.forEach((u, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(u.fecCre || ""));
      tr.appendChild(celdaTexto(u.logeo || ""));
      tr.appendChild(celdaTexto("Seguridad"));
      tr.appendChild(celdaTexto("Registro"));
      tr.appendChild(celdaTexto("Usuario " + (u.logeo || "") + " creado en el sistema."));
      tr.appendChild(celdaTexto("127.0.0.1"));
      tbody.appendChild(tr);
    });
    actualizarBadge(usuarios.length);
  } catch (err) {
    if (!irALoginLocal(err)) {
      tbody.innerHTML = "<tr><td colspan='7' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
    }
  }
}

/* ============ NAVEGACIÓN DE PESTAÑAS ============ */
const tabReportes = document.getElementById("tabReportes");
const mapCarga = {
  "tab-resumen": cargarResumen,
  "tab-ventas": cargarVentas,
  "tab-compras": cargarCompras,
  "tab-caja": cargarCaja,
  "tab-creditos": cargarCreditos,
  "tab-inventario": () => { cargarStock(); cargarKardex(); },
  "tab-empleados": cargarEmpleados,
  "tab-auditoria": cargarAuditoria
};

tabReportes.addEventListener("shown.bs.tab", (e) => {
  const btnId = e.target.id;
  const fn = mapCarga[btnId];
  if (fn) fn();
});

// Filtrar pestañas de reportes por permisos
async function filtrarPestanasReportes() {
  await obtenerSesion();
  if (!tabReportes) return;
  const permisos = new Set(permisosSesion || []);
  const reglas = {
    "tab-ventas": "REP_VENTAS",
    "tab-compras": "REP_VENTAS",
    "tab-caja": "REP_CAJA",
    "tab-inventario": "REP_INVENTARIO",
    "tab-auditoria": "SEG_AUDITORIA"
  };
  Object.keys(reglas).forEach(tabId => {
    const btn = tabReportes.querySelector("#" + tabId);
    if (btn && !permisos.has(reglas[tabId]) && !permisos.has("*")) {
      btn.style.display = "none";
    }
  });
}

// Cargar la pestaña activa al iniciar
obtenerSesion().then(() => {
  filtrarPestanasReportes();
  const btnActivo = tabReportes.querySelector(".nav-link.active:not([style*='display: none'])");
  if (btnActivo && mapCarga[btnActivo.id]) {
    mapCarga[btnActivo.id]();
  } else {
    const firstVisible = tabReportes.querySelector(".nav-link:not([style*='display: none'])");
    if (firstVisible) {
      firstVisible.classList.add("active");
      const targetId = firstVisible.getAttribute("data-bs-target").replace("#", "");
      if (mapCarga[targetId]) mapCarga[targetId]();
    }
  }
});

prepararExportar();
inicializarFiltros();
