import { obtenerSesion } from "../login/login.js";
import { fresco, estadosCajas, turnoPropio, moneda, importe, permiso, activo, abierta } from "../assets/caja-api.js";
import { crearOperacion } from "../assets/operacion-financiera.js";
import { toast, skeleton, estadoInterfaz, estadoDesdeError, confirmar, conBotonCargando, limpiarValidacion, mostrarErroresFormulario } from "../assets/componentes-ui.js";

const $ = id => document.getElementById(id);
let sesion, estadoActual = null, saldoCierre = null;
let estados = [], movimientos = [], conceptos = [], paginaMov = 0, paginaHist = 0;
let versionEstado = 0, actualizando = null;
let versionMov = 0, versionHist = 0, propioActual = null;
const nuevosManuales = new Set();
const operacionApertura = crearOperacion($("form-apertura"), $("apertura-guardar"));
const operacionCierre = crearOperacion($("form-cierre"), $("cierre-guardar"), { conClave: false });
const operacionManual = crearOperacion($("form-movimiento"), $("manual-guardar"));
const puede = codigo => permiso(sesion, codigo);

function texto(tag, contenido, clase = "") {
  const nodo = document.createElement(tag);
  nodo.textContent = contenido ?? "—"; nodo.className = clase;
  return nodo;
}
function detalle(apertura) {
  const nodo = document.createElement("dl");
  nodo.className = "row card-body";
  const campos = {
    "Turno / ID apertura": apertura.idAperturaCaja, "Caja": apertura.nombreCaja ?? apertura.idCaja,
    "Jornada": apertura.jornada, "Cajero (ID)": apertura.idUsuario, "Situación": apertura.situacion,
    "Tipo": apertura.tipoApertura, "Apertura": apertura.fApertura, "Cierre": apertura.fCierre,
    "Cajero de cierre (ID)": apertura.idUsuarioCierre, "Fondo / efectivo recibido": moneda(apertura.montoInicial),
    "Ingresos efectivo": moneda(apertura.ingresos), "Egresos efectivo": moneda(apertura.egresos),
    "Ingresos digitales": moneda(apertura.ingresosDigitales), "Egresos digitales": moneda(apertura.egresosDigitales),
    "Efectivo esperado (servidor)": moneda(apertura.saldoEsperado), "Efectivo contado": moneda(apertura.montoDeclarado),
    "Diferencia definitiva (servidor)": moneda(apertura.diferencia), "Observación": apertura.observacion,
  };
  Object.entries(campos).forEach(([etiqueta, valor]) => nodo.append(texto("dt", etiqueta, "col-sm-6"), texto("dd", valor, "col-sm-6")));
  return nodo;
}
function tabla(contenedor, cabeceras, filas, acciones) {
  if (!filas.length) { contenedor.replaceChildren(estadoInterfaz("vacio")); return; }
  const wrapper = document.createElement("div"); wrapper.className = "table-responsive";
  const tabla = document.createElement("table"); tabla.className = "table table-hover align-middle";
  const head = document.createElement("thead"), hr = document.createElement("tr"), body = document.createElement("tbody");
  cabeceras.forEach(c => hr.append(texto("th", c))); head.append(hr);
  filas.forEach(({ valores, dato }) => {
    const tr = document.createElement("tr"); valores.forEach(v => tr.append(texto("td", v)));
    if (acciones) { const td = document.createElement("td"); acciones(td, dato); tr.append(td); }
    body.append(tr);
  });
  tabla.append(head, body); wrapper.append(tabla); contenedor.replaceChildren(wrapper);
}
function opcion(select, filas, etiqueta) {
  select.replaceChildren(new Option("Seleccione", ""));
  filas.forEach(fila => select.add(new Option(etiqueta(fila), fila.id)));
}
function errorVista(id, error, reintentar) {
  if (error.status !== 401) $(id).replaceChildren(estadoDesdeError(error, { reintentar }));
}
function errorFormulario(form, error) {
  if (error.errores) mostrarErroresFormulario(form, error.errores);
  if (error.status !== 401) toast(error.mensaje || error.message, { tipo: "error", duracion: 0 });
}

async function consultarEstado() {
  const version = ++versionEstado;
  estadoActual = null;
  $("caja-estado").replaceChildren(skeleton("informacion"));
  $("apertura-guardar").disabled = !operacionApertura.pendiente;
  try {
    const estado = await fresco(`/api/aperturas-caja/estado?idCaja=${Number($("caja-fisica").value)}`);
    if (version !== versionEstado) return estado;
    estadoActual = estado;
    $("caja-estado").replaceChildren(estado.apertura ? detalle(estado.apertura) : texto("p", `Caja sin turno abierto. Jornada ${estado.jornada}.`));
    $("apertura-tipo").textContent = estado.primeraAperturaDiaria ? "Primera apertura diaria: declare el fondo de sencillo." : "Relevo: declare únicamente el efectivo recibido.";
    $("apertura-etiqueta").textContent = estado.primeraAperturaDiaria ? "Fondo inicial de sencillo" : "Efectivo recibido";
    const pendientes = estado.turnosPendientesCajero || [];
    const anteriores = [...pendientes, ...(estado.apertura ? [estado.apertura] : [])].filter(a => a.jornada !== estado.jornada);
    $("caja-pendientes").replaceChildren();
    if (anteriores.length) $("caja-pendientes").append(texto("p",
      `Turno pendiente de jornada anterior: ${[...new Set(anteriores.map(a => `#${a.idAperturaCaja} (${a.jornada ?? "histórica"})`))].join(", ")}. Debe cerrarse antes de nuevas operaciones.`, "alert alert-warning"));
    $("apertura-guardar").disabled = $("apertura-guardar").hasAttribute("aria-busy") || (!operacionApertura.pendiente && (!puede("CAJ_APERTURAR") || estado.aperturada || pendientes.length > 0));
    if (estado.apertura && !operacionCierre.pendiente) $("cierre-id").value = estado.apertura.idAperturaCaja;
    if (!$("resumen-fecha").value) $("resumen-fecha").value = estado.jornada;
    return estado;
  } catch (error) { errorVista("caja-estado", error, consultarEstado); }
}
async function actualizar() {
  if (actualizando) return actualizando;
  actualizando = (async () => {
    if (!puede("CAJ_APERTURAR")) {
      $("caja-aviso").replaceChildren(texto("p", "La lectura de estado, saldo e historial exige CAJ_APERTURAR en el backend.", "alert alert-warning"));
      return;
    }
    const seleccion = $("caja-fisica").value;
    estados = await estadosCajas();
    propioActual = estados.find(e => abierta(e.apertura) && String(e.apertura.idUsuario) === String(sesion.idUsuario) && e.apertura.jornada === e.jornada)?.apertura || null;
    $("caja-fisica").replaceChildren(...estados.map(e => new Option(e.nombreCaja, e.idCaja)));
    if (estados.some(e => String(e.idCaja) === seleccion)) $("caja-fisica").value = seleccion;
    if (estados.length) await consultarEstado();
    else $("caja-estado").replaceChildren(estadoInterfaz("vacio", { mensaje: "No hay cajas físicas activas." }));
    if (movimientos.length) filtrarMovimientos();
  })().catch(error => errorVista("caja-estado", error, actualizar)).finally(() => { actualizando = null; });
  return actualizando;
}
function diferenciaPreliminar() {
  const monto = $("cierre-monto").value;
  $("cierre-diferencia").textContent = monto !== "" && saldoCierre
    ? `Diferencia preliminar (no definitiva): ${moneda(Number(monto) - Number(saldoCierre.saldoEsperado))}`
    : "Diferencia preliminar: —";
}
async function consultarSaldo(id = Number($("cierre-id").value)) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Ingrese un ID de apertura válido.");
  saldoCierre = null;
  $("cierre-saldo").replaceChildren(skeleton("indicador"));
  saldoCierre = await fresco(`/api/aperturas-caja/${id}/saldo`);
  $("cierre-saldo").replaceChildren(texto("p", `Efectivo esperado del servidor: ${moneda(saldoCierre.saldoEsperado)} — Jornada ${saldoCierre.jornada} — Cajero ${saldoCierre.idUsuario}`));
  diferenciaPreliminar();
  return saldoCierre;
}

$("form-apertura").addEventListener("submit", async e => {
  e.preventDefault();
  const boton = $("apertura-guardar"), form = e.currentTarget;
  if (boton.disabled || !puede("CAJ_APERTURAR")) return;
  await conBotonCargando(boton, async () => {
    limpiarValidacion(form);
    try {
      let payload = operacionApertura.pendiente?.cuerpo;
      if (!payload) {
        const tipoPrevio = estadoActual?.primeraAperturaDiaria;
        const verificado = await consultarEstado();
        if (!verificado) throw new Error("No se pudo verificar el estado.");
        if (String(verificado.idCaja) !== $("caja-fisica").value) throw new Error("La caja seleccionada cambió. Revise y confirme de nuevo.");
        if (verificado.aperturada || verificado.turnosPendientesCajero?.length) throw new Error("Cierre los turnos pendientes antes de abrir.");
        if (tipoPrevio !== verificado.primeraAperturaDiaria) throw new Error("El estado cambió. Revise el tipo de apertura y confirme de nuevo.");
        const monto = importe($("apertura-monto").value, { cero: true });
        if (!$("apertura-confirmado").checked) {
          mostrarErroresFormulario(form, { efectivoConfirmado: "Confirme expresamente el importe contado." }); return;
        }
        payload = { idCaja: verificado.idCaja, montoInicial: monto, efectivoConfirmado: true, observacion: $("apertura-observacion").value.trim() || null };
        if (!await confirmar({ titulo: "Confirmar apertura", mensaje: `Importe verificado: ${moneda(monto)}. No se heredará ningún saldo.`, textoConfirmar: "Abrir turno" })) return;
      }
      const resultado = await operacionApertura.enviar("POST", "/api/aperturas-caja", payload);
      $("caja-resultado").replaceChildren(detalle(resultado));
      form.reset(); toast("Turno abierto.", { tipo: "exito" }); await actualizar();
    } catch (error) { errorFormulario(form, error); }
  }, "Abriendo…");
  if (operacionApertura.pendiente) { boton.disabled = false; boton.textContent = "Reintentar misma operación"; }
  else { operacionApertura.actualizarBoton(); boton.disabled = !estadoActual || estadoActual.aperturada || estadoActual.turnosPendientesCajero?.length > 0; }
});
$("form-cierre").addEventListener("submit", async e => {
  e.preventDefault(); const boton = $("cierre-guardar"), form = e.currentTarget;
  if (boton.disabled || !puede("CAJ_CERRAR")) return;
  await conBotonCargando(boton, async () => {
    limpiarValidacion(form);
    try {
      const pendiente = operacionCierre.pendiente;
      // Un cierre no es idempotente: ante respuesta perdida se consulta su resultado.
      const saldo = await consultarSaldo(pendiente ? Number(pendiente.ruta.split("/").at(-1)) : Number($("cierre-id").value));
      if (pendiente && saldo.situacion === "C") {
        operacionCierre.limpiar();
        $("caja-resultado").replaceChildren(detalle(saldo));
        toast("El servidor informa que el turno ya está cerrado. Revise el resultado definitivo.", { tipo: "informacion" });
        await actualizar(); return;
      }
      if (!abierta(saldo)) throw new Error("El turno no está abierto.");
      const payload = pendiente?.cuerpo || { montoDeclarado: importe($("cierre-monto").value, { cero: true }), observacion: $("cierre-observacion").value.trim() || null };
      if (!pendiente && !await confirmar({ titulo: "Cerrar turno", mensaje: `Turno #${saldo.idAperturaCaja}. Esperado ${moneda(saldo.saldoEsperado)}; contado ${moneda(payload.montoDeclarado)}. El servidor determina la diferencia definitiva.`, textoConfirmar: "Cerrar", sensible: true })) return;
      const resultado = await operacionCierre.enviar("PUT", `/api/aperturas-caja/${saldo.idAperturaCaja}`, payload);
      $("caja-resultado").replaceChildren(detalle(resultado));
      form.reset(); saldoCierre = null; diferenciaPreliminar(); toast("Turno cerrado.", { tipo: "exito" }); await actualizar();
    } catch (error) { errorFormulario(form, error); }
  }, "Cerrando…");
  if (operacionCierre.pendiente) boton.textContent = "Consultar / reintentar cierre";
  else operacionCierre.actualizarBoton();
});

function filtrarMovimientos() {
  const filtro = $("mov-filtro").value.toLocaleLowerCase(), medio = $("mov-medio").value;
  const filas = movimientos.filter(m => (!medio || (medio === "efectivo" ? m.afectaEfectivo === true : m.afectaEfectivo === false))
    && [m.nombreTipoMovimiento, m.nombreConcepto, m.nombreMetodoPago, m.descripcion, m.id].join(" ").toLocaleLowerCase().includes(filtro));
  tabla($("mov-lista"), ["ID", "Apertura", "Fecha", "Tipo", "Concepto", "Medio", "Método", "Monto", "Acciones"], filas.map(m => ({
    dato: m, valores: [m.id, m.idAperturaCaja, m.fMovimiento, m.nombreTipoMovimiento, m.nombreConcepto, m.afectaEfectivo ? "Efectivo" : "Digital", m.nombreMetodoPago, moneda(m.monto)],
  })), (td, movimiento) => {
    // El DTO no expone origen ni UUID. Solo sabemos que es manual nuevo si fue
    // creado en este documento. Históricos/automáticos nunca reciben el botón.
    if (!propioActual || propioActual.idAperturaCaja !== movimiento.idAperturaCaja || String(movimiento.idUsuario) !== String(sesion.idUsuario)
      || !nuevosManuales.has(movimiento.id) || movimiento.idVenta != null || movimiento.idCompra != null || Number(movimiento.idConcepto) === 3) return;
    const boton = texto("button", "Anular", "btn btn-outline-danger btn-sm");
    boton.addEventListener("click", async () => {
      await conBotonCargando(boton, async () => {
        try {
          const turno = await turnoPropio();
          if (turno.idAperturaCaja !== movimiento.idAperturaCaja || String(movimiento.idUsuario) !== String(sesion.idUsuario)) throw new Error("Solo se anulan manuales del turno propio vigente.");
          if (!await confirmar({ mensaje: `¿Anular movimiento manual #${movimiento.id}?`, sensible: true })) return;
          const { api } = await import("../login/login.js");
          await api("DELETE", `/api/movimientos-caja/${movimiento.id}`);
          nuevosManuales.delete(movimiento.id); window.dispatchEvent(new Event("caja-actualizada"));
          toast("Movimiento anulado.", { tipo: "exito" }); await cargarMovimientos();
        } catch (error) { errorFormulario($("form-movimiento"), error); }
      });
    }); td.append(boton);
  });
}
async function cargarMovimientos() {
  if (!puede("CAJ_MOVIMIENTO")) return;
  const version = ++versionMov;
  $("mov-lista").replaceChildren(skeleton("tabla"));
  try {
    const params = new URLSearchParams({ pagina: paginaMov, tamano: 50 });
    if ($("mov-apertura").value) params.set("idAperturaCaja", $("mov-apertura").value);
    const filas = await fresco(`/api/movimientos-caja?${params}`);
    if (version !== versionMov) return;
    movimientos = filas;
    filtrarMovimientos(); $("mov-pagina").textContent = `Página ${paginaMov + 1}`;
    $("mov-anterior").disabled = paginaMov === 0; $("mov-siguiente").disabled = movimientos.length === 0;
  } catch (error) { if (version === versionMov) errorVista("mov-lista", error, cargarMovimientos); }
}
function filtrarConceptos() {
  opcion($("manual-concepto"), conceptos.filter(c => String(c.idTipoMovimiento) === $("manual-tipo").value && Number(c.id) !== 3), c => c.nombre);
}
async function cargarCatalogos() {
  if (!puede("CAJ_MOVIMIENTO")) return;
  try {
    const [tipos, cs, metodos] = await Promise.all([fresco("/api/tipos-movimiento-caja"), fresco("/api/conceptos-caja"), fresco("/api/metodos-pago")]);
    conceptos = cs;
    opcion($("manual-tipo"), tipos, t => `${t.nombre} (${t.signo})`);
    opcion($("manual-metodo"), metodos.filter(activo), m => m.nombre);
    filtrarConceptos();
    $("manual-guardar").disabled = false;
  } catch (error) { errorVista("mov-lista", error, cargarCatalogos); $("manual-guardar").disabled = true; }
}
$("form-movimiento").addEventListener("submit", async e => {
  e.preventDefault(); const form = e.currentTarget, boton = $("manual-guardar");
  if (boton.disabled || !puede("CAJ_MOVIMIENTO")) return;
  await conBotonCargando(boton, async () => {
    limpiarValidacion(form);
    try {
      let payload = operacionManual.pendiente?.cuerpo;
      if (!payload) {
        const turno = await turnoPropio();
        const tipo = Number($("manual-tipo").value), concepto = Number($("manual-concepto").value), metodo = Number($("manual-metodo").value);
        if (!tipo || !concepto || !metodo || concepto === 3) throw new Error("Seleccione tipo, concepto y método válidos.");
        // Las listas no incluyen estado para tipo/concepto: GET individual valida activos.
        const [t, c, m] = await Promise.all([fresco(`/api/tipos-movimiento-caja/${tipo}`), fresco(`/api/conceptos-caja/${concepto}`), fresco(`/api/metodos-pago/${metodo}`)]);
        if (!activo(m) || String(c.idTipoMovimiento) !== String(t.id)) throw new Error("Catálogos inactivos o incompatibles.");
        payload = { idAperturaCaja: turno.idAperturaCaja, idTipoMovimiento: tipo, idConcepto: concepto, idMetodoPago: metodo,
          monto: importe($("manual-monto").value), descripcion: $("manual-descripcion").value.trim(),
          numeroOperacion: $("manual-operacion").value.trim() || null, documento: $("manual-documento").value.trim() || null };
        if (!await confirmar({ mensaje: `¿Registrar ${moneda(payload.monto)} en el turno #${turno.idAperturaCaja}?` })) return;
      }
      const resultado = await operacionManual.enviar("POST", "/api/movimientos-caja", payload);
      nuevosManuales.add(resultado.id); form.reset(); filtrarConceptos();
      toast("Movimiento registrado.", { tipo: "exito" }); await cargarMovimientos();
    } catch (error) { errorFormulario(form, error); }
  }, "Registrando…");
  if (operacionManual.pendiente) boton.textContent = "Reintentar misma operación";
  else operacionManual.actualizarBoton();
});
async function cargarHistorial() {
  if (!puede("CAJ_APERTURAR")) return;
  const version = ++versionHist;
  $("hist-lista").replaceChildren(skeleton("tabla"));
  try {
    const params = new URLSearchParams({ pagina: paginaHist, tamano: 50 });
    for (const [clave, id] of [["idCaja", "hist-caja"], ["desde", "hist-desde"], ["hasta", "hist-hasta"]]) if ($(id).value) params.set(clave, $(id).value);
    const filas = await fresco(`/api/aperturas-caja?${params}`);
    if (version !== versionHist) return;
    tabla($("hist-lista"), ["Turno", "Caja", "Jornada", "Cajero ID", "Tipo", "Inicial", "Esperado", "Contado", "Diferencia", "Situación", "Detalle"],
      filas.map(a => ({ dato: a, valores: [a.idAperturaCaja, a.nombreCaja, a.jornada, a.idUsuario, a.tipoApertura, moneda(a.montoInicial), moneda(a.saldoEsperado), moneda(a.montoDeclarado), moneda(a.diferencia), a.situacion] })),
      (td, a) => {
        const boton = texto("button", "Ver turno", "btn btn-outline-primary btn-sm");
        boton.addEventListener("click", async () => {
          try { $("hist-detalle").replaceChildren(detalle(await fresco(`/api/aperturas-caja/${a.idAperturaCaja}/saldo`))); }
          catch (error) { errorVista("hist-detalle", error); }
        }); td.append(boton);
      });
    $("hist-pagina").textContent = `Página ${paginaHist + 1}`; $("hist-anterior").disabled = paginaHist === 0; $("hist-siguiente").disabled = filas.length === 0;
  } catch (error) { if (version === versionHist) errorVista("hist-lista", error, cargarHistorial); }
}
async function cargarResumen() {
  if (!$("resumen-fecha").value) return;
  $("hist-resumen").replaceChildren(skeleton("tabla"));
  try {
    const params = new URLSearchParams({ fecha: $("resumen-fecha").value });
    if ($("hist-caja").value) params.set("idCaja", $("hist-caja").value);
    const filas = await fresco(`/api/aperturas-caja/resumen-diario?${params}`);
    tabla($("hist-resumen"), ["Caja", "Jornada", "Turnos", "Abiertos", "Ingresos efectivo", "Egresos efectivo", "Ingresos digitales", "Egresos digitales"],
      filas.map(r => ({ valores: [r.idCaja, r.jornada, r.turnos, r.abiertos, moneda(r.ingresosEfectivo), moneda(r.egresosEfectivo), moneda(r.ingresosDigitales), moneda(r.egresosDigitales)] })));
  } catch (error) { errorVista("hist-resumen", error, cargarResumen); }
}

async function iniciar() {
  const main = document.querySelector("main");
  if (main.dataset.cajaInicializada) return;
  main.dataset.cajaInicializada = "true";
  sesion = await obtenerSesion();
  $("form-apertura").hidden = !puede("CAJ_APERTURAR"); $("form-cierre").hidden = !puede("CAJ_CERRAR");
  $("form-movimiento").hidden = !puede("CAJ_MOVIMIENTO");
  $("caja-fisica").addEventListener("change", consultarEstado);
  $("caja-actualizar").addEventListener("click", async () => { await actualizar(); await Promise.all([cargarMovimientos(), cargarHistorial()]); });
  $("cierre-consultar").addEventListener("click", () => consultarSaldo().catch(error => errorVista("cierre-saldo", error)));
  $("cierre-monto").addEventListener("input", diferenciaPreliminar);
  $("cierre-id").addEventListener("input", () => { saldoCierre = null; $("cierre-saldo").replaceChildren(); diferenciaPreliminar(); });
  $("filtro-movimientos").addEventListener("submit", e => { e.preventDefault(); paginaMov = 0; cargarMovimientos(); });
  $("mov-filtro").addEventListener("input", filtrarMovimientos); $("mov-medio").addEventListener("change", filtrarMovimientos);
  $("manual-tipo").addEventListener("change", filtrarConceptos);
  for (const [id, incremento, funcion] of [["mov-anterior", -1, cargarMovimientos], ["mov-siguiente", 1, cargarMovimientos], ["hist-anterior", -1, cargarHistorial], ["hist-siguiente", 1, cargarHistorial]]) {
    $(id).addEventListener("click", () => { if (id.startsWith("mov")) paginaMov += incremento; else paginaHist += incremento; funcion(); });
  }
  $("filtro-historial").addEventListener("submit", e => { e.preventDefault(); paginaHist = 0; cargarHistorial(); });
  $("filtro-resumen").addEventListener("submit", e => { e.preventDefault(); cargarResumen(); });
  await actualizar(); await Promise.all([cargarCatalogos(), cargarMovimientos(), cargarHistorial()]);
}
document.addEventListener("DOMContentLoaded", iniciar, { once: true });
window.addEventListener("pageshow", e => { if (e.persisted) { actualizar(); cargarMovimientos(); cargarHistorial(); } });
window.addEventListener("navegacion-persistente-cambio", () => { if ($("caja-fisica")) iniciar(); });
window.addEventListener("caja-actualizada", () => {
  if (sesion) { actualizar(); cargarHistorial(); cargarMovimientos(); }
});
window.addEventListener("hashchange", () => {
  if (!sesion) return;
  if (location.hash === "#pane-historial") cargarHistorial();
  else if (location.hash === "#pane-movimientos") cargarMovimientos();
  else actualizar();
});
document.addEventListener("visibilitychange", () => { if (sesion && document.visibilityState === "visible") actualizar(); });
