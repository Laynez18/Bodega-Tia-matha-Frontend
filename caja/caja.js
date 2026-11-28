import { obtenerSesion } from "../login/login.js";
import { fresco, estadosCajas, turnoPropio, moneda, importe, permiso, activo, abierta } from "../assets/caja-api.js";
import { crearOperacion } from "../assets/operacion-financiera.js";
import { toast, skeleton, estadoInterfaz, estadoDesdeError, confirmar, conBotonCargando, limpiarValidacion, mostrarErroresFormulario } from "../assets/componentes-ui.js";
import { vincularExportacion } from "../assets/exportar-tabla.js";
import { iniciarCajasFisicas } from "./cajas-fisicas.js";

const $ = id => document.getElementById(id);
let sesion, estadoActual = null, saldoCierre = null;
let estados = [], movimientos = [], conceptos = [], paginaMov = 0, paginaHist = 0;
let versionEstado = 0, actualizando = null;
let versionMov = 0, versionHist = 0, propioActual = null;
let refrescando = null, cargandoMov = null, cargandoHist = null, cargandoCatalogos = null;
let claveMov = "", claveHist = "";
let operando = false, historial = [], catalogosListos = false;
const cierresConfirmados = new Map();
let generacionDatos = 0, consultandoEstado = 0, versionSaldo = 0, versionDetalle = 0;
let generacionContexto = -1, generacionActualizando = -1;
let tiempoContexto = 0;
let resumenSolicitado = false;
let administracionCajas = null;
const vistas = new Map();
const nuevosManuales = new Set();
const operacionApertura = crearOperacion($("form-apertura"), $("apertura-guardar"));
const operacionCierre = crearOperacion($("form-cierre"), $("cierre-guardar"), { conClave: false });
const operacionManual = crearOperacion($("form-movimiento"), $("manual-guardar"));
const puede = codigo => permiso(sesion, codigo);

function comenzarCarga(id, tipo, clave) {
  const contenedor = $(id), anterior = vistas.get(id);
  const conservar = anterior?.clave === clave && anterior.renderizado;
  contenedor.querySelectorAll("[data-caja-carga]").forEach(nodo => nodo.remove());
  const indicador = texto("p", "Actualizando…", "small text-muted mb-2");
  indicador.dataset.cajaCarga = "true"; indicador.setAttribute("role", "status");
  if (conservar) contenedor.append(indicador);
  else contenedor.replaceChildren(skeleton(tipo));
  contenedor.setAttribute("aria-busy", "true");
  const carga = { clave, generacion: generacionDatos, renderizado: conservar, correcto: false };
  vistas.set(id, carga);
  carga.vigente = () => vistas.get(id) === carga && carga.generacion === generacionDatos;
  carga.terminar = exito => {
    indicador.remove();
    if (vistas.get(id) !== carga) return;
    contenedor.removeAttribute("aria-busy");
    if (exito) { carga.renderizado = true; carga.correcto = true; carga.tiempo = Date.now(); }
  };
  carga.error = (error, reintentar) => {
    if (!carga.vigente() || error.status === 401) return;
    const aviso = estadoDesdeError(error, { reintentar });
    aviso.dataset.cajaCarga = "true";
    if (conservar) contenedor.append(aviso);
    else contenedor.replaceChildren(aviso);
  };
  return carga;
}
function vistaDisponible(id, clave) {
  const vista = vistas.get(id);
  return vista?.clave === clave && vista.correcto && vista.generacion === generacionDatos
    && Date.now() - vista.tiempo < 30000;
}
function invalidarDatosCaja() {
  generacionDatos++;
  versionSaldo++; versionDetalle++;
  // Las mutaciones ya invalidan cacheGet en la API central. Aquí se invalidan
  // también los resultados renderizados, sin borrar datos válidos del mismo contexto.
  estadoActual = null; saldoCierre = null; propioActual = null;
  $("hist-detalle").replaceChildren();
  sincronizarControles();
}
function pestanaActiva() {
  return location.hash || "#pane-apertura";
}
function cargarPestanaActiva({ forzar = false } = {}) {
  if (!sesion) return Promise.resolve();
  if (pestanaActiva() === "#pane-cajas") return administracionCajas?.cargar({ forzar }) || Promise.resolve();
  if (pestanaActiva() === "#pane-movimientos") {
    return Promise.all([actualizar({ forzar }), cargarCatalogos(), cargarMovimientos({ forzar })]);
  }
  if (pestanaActiva() === "#pane-historial") {
    return Promise.all([cargarHistorial({ forzar }),
      resumenSolicitado ? cargarResumen({ forzar }) : Promise.resolve()]);
  }
  return actualizar({ forzar });
}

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
function listaDetalle(campos) {
  const nodo = document.createElement("dl");
  nodo.className = "row mb-0";
  Object.entries(campos).forEach(([etiqueta, valor]) => nodo.append(texto("dt", etiqueta, "col-sm-6"), texto("dd", valor, "col-sm-6")));
  return nodo;
}
function mostrarEstado(estado) {
  const turno = estado.apertura;
  const abierto = estado.aperturada === true && turno && abierta(turno);
  const campos = {
    "Caja física": `${estado.nombreCaja ?? "Caja"} — ID ${estado.idCaja}`,
    "Estado operativo": estado.aperturada === true ? "Caja abierta" : "Caja cerrada",
  };
  if (abierto) Object.assign(campos, {
    "Turno activo": turno.idAperturaCaja, "Cajero (ID)": turno.idUsuario,
    "Tipo de apertura": turno.tipoApertura, "Fecha y hora de apertura": turno.fApertura,
    "Monto inicial": moneda(turno.montoInicial),
    "Ingresos efectivo": moneda(turno.ingresos), "Egresos efectivo": moneda(turno.egresos),
    "Saldo esperado (efectivo, servidor)": moneda(turno.saldoEsperado),
    "Ingresos digitales": moneda(turno.ingresosDigitales), "Egresos digitales": moneda(turno.egresosDigitales),
  });
  const principal = listaDetalle(campos);
  principal.classList.add("card-body");
  $("caja-estado").replaceChildren(principal);
  if (!operacionCierre.pendiente) {
    const id = abierto ? String(turno.idAperturaCaja) : "";
    if ($("cierre-id").value !== id) {
      $("form-cierre").reset();
      $("cierre-id").value = id;
    }
    saldoCierre = abierto ? turno : null;
    $("cierre-saldo").replaceChildren(texto("p", moneda(saldoCierre?.saldoEsperado), "fw-semibold"));
    vistas.set("cierre-saldo", { clave: id, generacion: generacionDatos, renderizado: true, correcto: true, tiempo: Date.now() });
    diferenciaPreliminar();
  }
  sincronizarControles();
}
function sincronizarControles() {
  const habilitada = estadoActual?.estado === "1";
  const puedeAbrir = habilitada && estadoActual.aperturada === false && !estadoActual.turnosPendientesCajero?.length && puede("CAJ_APERTURAR");
  const bloqueado = operando || consultandoEstado;
  $("caja-fisica").disabled = bloqueado || !!operacionApertura.pendiente || !!operacionCierre.pendiente || !!operacionManual.pendiente;
  $("form-apertura").querySelectorAll("input, textarea").forEach(campo => {
    campo.disabled = bloqueado || !!operacionApertura.pendiente || !puedeAbrir;
  });
  $("apertura-guardar").disabled = bloqueado || $("apertura-guardar").hasAttribute("aria-busy") || (!operacionApertura.pendiente && !puedeAbrir);
  $("form-cierre").hidden = !puede("CAJ_CERRAR") || (!operacionCierre.pendiente && !(estadoActual?.aperturada === true && estadoActual.apertura && abierta(estadoActual.apertura)));
  $("cierre-guardar").disabled = bloqueado || $("cierre-guardar").hasAttribute("aria-busy") || (!operacionCierre.pendiente && !saldoCierre);
  $("form-movimiento").hidden = !puede("CAJ_MOVIMIENTO") || (!propioActual && !operacionManual.pendiente);
  $("manual-guardar").disabled = bloqueado || $("manual-guardar").hasAttribute("aria-busy")
    || (!operacionManual.pendiente && (!catalogosListos || !propioActual));
}
function mostrarUltimoCierre(cierre) {
  $("caja-resultado").hidden = false;
  const diferencia = cierre.diferencia == null ? null : Number(cierre.diferencia);
  $("caja-ultimo-cierre").replaceChildren(listaDetalle({
    "Turno cerrado": cierre.idAperturaCaja, "Fecha y hora de cierre": cierre.fCierre,
    "Usuario de cierre (ID)": cierre.idUsuarioCierre,
    "Saldo esperado (servidor)": moneda(cierre.saldoEsperado),
    "Efectivo declarado": moneda(cierre.montoDeclarado), "Diferencia (servidor)": moneda(cierre.diferencia),
    "Resultado del arqueo": diferencia === null || !Number.isFinite(diferencia) ? "No disponible"
      : diferencia === 0 ? "Cuadrado" : diferencia > 0 ? "Sobrante" : "Faltante",
  }));
}
async function cargarUltimoCierre(estado, version, { forzar = false } = {}) {
  const clave = String(estado.idCaja);
  if (!forzar && vistaDisponible("caja-ultimo-cierre", clave)) return;
  const confirmado = cierresConfirmados.get(String(estado.idCaja));
  $("caja-resultado").hidden = false;
  const carga = comenzarCarga("caja-ultimo-cierre", "indicador", clave);
  let exito = false;
  if (confirmado && !carga.renderizado) mostrarUltimoCierre(confirmado);
  // El historial está ordenado por fecha e ID descendentes; no se presume
  // que primeraAperturaDiaria signifique «nunca tuvo turnos».
  try {
    let pagina = 0, huboTurnos = false;
    while (true) {
      const filas = await leerHistorial(new URLSearchParams({ idCaja: estado.idCaja, pagina, tamano: 50 }));
      if (!carga.vigente() || version !== versionEstado || $("caja-fisica").value !== clave) return;
      huboTurnos ||= filas.length > 0;
      const cierre = filas.find(a => a.situacion === "C");
      if (cierre) { mostrarUltimoCierre(cierre); exito = true; return; }
      if (filas.length < 50) {
        if (!confirmado) {
          $("caja-resultado").hidden = false;
          $("caja-ultimo-cierre").replaceChildren(texto("p", huboTurnos
            ? "No hay turnos cerrados registrados para esta caja." : "Esta caja aún no tiene aperturas registradas."));
        }
        exito = true; return;
      }
      pagina++;
    }
  } catch (error) {
    carga.error(error, () => cargarUltimoCierre(estado, versionEstado, { forzar: true }));
  } finally { carga.terminar(exito); }
}
function leerHistorial(params) {
  params.sort();
  return fresco(`/api/aperturas-caja?${params}`);
}
function tabla(contenedor, cabeceras, filas, acciones) {
  if (!filas.length) { contenedor.replaceChildren(estadoInterfaz("vacio")); return; }
  const wrapper = document.createElement("div"); wrapper.className = "table-responsive";
  const tabla = document.createElement("table"); tabla.className = "table table-hover align-middle";
  const head = document.createElement("thead"), hr = document.createElement("tr"), body = document.createElement("tbody");
  tabla.dataset.exportable = "true";
  cabeceras.forEach((c, indice) => {
    const th = texto("th", c);
    if (acciones && indice === cabeceras.length - 1) th.setAttribute("data-no-exportar", "");
    hr.append(th);
  }); head.append(hr);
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

async function consultarEstado(datos, { forzar = true, ultimoCierre = true } = {}) {
  if (!puede("CAJ_APERTURAR")) return;
  const clave = $("caja-fisica").value;
  if (!clave) return;
  const cambioCaja = vistas.get("caja-estado")?.clave !== clave;
  if (!forzar && vistaDisponible("caja-estado", clave)) {
    if (estadoActual) void cargarUltimoCierre(estadoActual, versionEstado);
    return estadoActual;
  }
  const version = ++versionEstado;
  versionSaldo++;
  estadoActual = null;
  if (!operacionCierre.pendiente) saldoCierre = null;
  consultandoEstado++;
  sincronizarControles();
  const carga = comenzarCarga("caja-estado", "informacion", clave);
  let exito = false;
  if (cambioCaja) {
    $("caja-pendientes").replaceChildren();
    $("cierre-saldo").replaceChildren();
    if (!operacionApertura.pendiente) $("form-apertura").reset();
    if (!operacionCierre.pendiente) { $("form-cierre").reset(); $("cierre-id").value = ""; }
    $("apertura-tipo").textContent = "Consultando el estado de la caja seleccionada…";
  }
  if (vistas.get("caja-ultimo-cierre")?.clave !== clave) {
    $("caja-resultado").hidden = true;
    $("caja-ultimo-cierre").replaceChildren();
  }
  try {
    const estado = datos || await fresco(`/api/aperturas-caja/estado?idCaja=${Number(clave)}`);
    if (!carga.vigente() || version !== versionEstado || $("caja-fisica").value !== clave) return;
    estadoActual = estado;
    const indice = estados.findIndex(e => String(e.idCaja) === clave);
    if (indice >= 0) estados[indice] = estado;
    propioActual = estados.find(e => e.apertura && abierta(e.apertura) && String(e.apertura.idUsuario) === String(sesion.idUsuario) && e.apertura.jornada === e.jornada)?.apertura || null;
    mostrarEstado(estado);
    $("apertura-tipo").textContent = estado.primeraAperturaDiaria ? "Primera apertura diaria: declare el fondo de sencillo." : "Relevo: declare únicamente el efectivo recibido.";
    $("apertura-etiqueta").textContent = estado.primeraAperturaDiaria ? "Fondo inicial de sencillo" : "Efectivo recibido";
    const pendientes = estado.turnosPendientesCajero || [];
    const anteriores = [...pendientes, ...(estado.apertura ? [estado.apertura] : [])].filter(a => a.jornada !== estado.jornada);
    $("caja-pendientes").replaceChildren();
    if (anteriores.length) $("caja-pendientes").append(texto("p",
      `Turno pendiente de jornada anterior: ${[...new Set(anteriores.map(a => `#${a.idAperturaCaja} (${a.jornada ?? "histórica"})`))].join(", ")}. Debe cerrarse antes de nuevas operaciones.`, "alert alert-warning"));
    sincronizarControles();
    if (!$("resumen-fecha").value) $("resumen-fecha").value = estado.jornada;
    exito = true;
    // El último cierre es un componente independiente, no una barrera para
    // mostrar el estado o habilitar los controles del turno actual.
    if (ultimoCierre) void cargarUltimoCierre(estado, version, { forzar });
    return estado;
  } catch (error) {
    if (carga.vigente()) generacionContexto = -1;
    carga.error(error, () => consultarEstado());
  }
  finally { carga.terminar(exito); consultandoEstado--; sincronizarControles(); }
}
function actualizar({ forzar = false } = {}) {
  if (generacionContexto === generacionDatos && Date.now() - tiempoContexto < 30000 && !forzar) {
    return pestanaActiva() === "#pane-apertura"
      ? consultarEstado(estados.find(e => String(e.idCaja) === $("caja-fisica").value), { forzar: false })
      : Promise.resolve();
  }
  if (actualizando && generacionActualizando === generacionDatos) return actualizando;
  const generacion = generacionDatos;
  generacionActualizando = generacion;
  const enEstado = pestanaActiva() === "#pane-apertura";
  const carga = enEstado ? comenzarCarga("caja-estado", "informacion", $("caja-fisica").value) : null;
  consultandoEstado++; sincronizarControles();
  const pendiente = (async () => {
    if (!puede("CAJ_APERTURAR")) {
      $("caja-aviso").replaceChildren(texto("p", "La lectura de estado, saldo e historial exige CAJ_APERTURAR en el backend.", "alert alert-warning"));
      carga?.error({ status: 403 }, undefined);
      return;
    }
    const nuevosEstados = await estadosCajas();
    if (generacion !== generacionDatos) return;
    const seleccion = $("caja-fisica").value;
    estados = nuevosEstados;
    generacionContexto = generacion;
    tiempoContexto = Date.now();
    propioActual = estados.find(e => e.apertura && abierta(e.apertura) && String(e.apertura.idUsuario) === String(sesion.idUsuario) && e.apertura.jornada === e.jornada)?.apertura || null;
    $("caja-fisica").replaceChildren(...estados.map(e => new Option(e.nombreCaja, e.idCaja)));
    if (estados.some(e => String(e.idCaja) === seleccion)) $("caja-fisica").value = seleccion;
    if (estados.length && pestanaActiva() === "#pane-apertura") {
      await consultarEstado(estados.find(e => String(e.idCaja) === $("caja-fisica").value), { forzar: true });
    }
    else if (!estados.length) {
      versionEstado++;
      estadoActual = null; saldoCierre = null;
      $("caja-pendientes").replaceChildren(); $("cierre-saldo").replaceChildren();
      $("caja-resultado").hidden = true;
      sincronizarControles();
      $("caja-estado").replaceChildren(estadoInterfaz("vacio", { mensaje: "No hay cajas físicas activas." }));
    }
    if (pestanaActiva() === "#pane-movimientos"
      && vistaDisponible("mov-lista", `${paginaMov}:${$("mov-apertura").value}`)) filtrarMovimientos();
  })().catch(error => {
    carga?.error(error, () => actualizar({ forzar: true }));
    if (!enEstado && generacion === generacionDatos) errorFormulario($("form-movimiento"), error);
  }).finally(() => {
    carga?.terminar(false);
    if (actualizando === pendiente) actualizando = null;
    consultandoEstado--;
    sincronizarControles();
  });
  actualizando = pendiente;
  return actualizando;
}
function refrescarDatos({ invalidar = false } = {}) {
  if (invalidar) invalidarDatosCaja();
  if (refrescando) return refrescando;
  // crearOperacion emite caja-actualizada antes de resolver: el evento y
  // el submit comparten este mismo refresco, en vez de repetir consultas.
  refrescando = (async () => {
    let generacion;
    do {
      generacion = generacionDatos;
      await cargarPestanaActiva({ forzar: true });
    } while (generacion !== generacionDatos);
  })().finally(() => { refrescando = null; });
  return refrescando;
}
function diferenciaPreliminar() {
  const monto = $("cierre-monto").value;
  $("cierre-diferencia").textContent = monto !== "" && saldoCierre
    ? `Diferencia preliminar (no definitiva): ${moneda(Number(monto) - Number(saldoCierre.saldoEsperado))}`
    : "Diferencia preliminar: —";
}
async function consultarSaldo(id = Number($("cierre-id").value)) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Ingrese un ID de apertura válido.");
  const version = ++versionSaldo, generacion = generacionDatos;
  const claveCaja = $("caja-fisica").value;
  saldoCierre = null;
  const carga = comenzarCarga("cierre-saldo", "indicador", String(id));
  let exito = false;
  try {
    const saldo = await fresco(`/api/aperturas-caja/${id}/saldo`);
    if (version !== versionSaldo || generacion !== generacionDatos || claveCaja !== $("caja-fisica").value
      || !carga.vigente()) throw new Error("La selección del turno cambió. Consulte de nuevo.");
    saldoCierre = saldo;
    $("cierre-saldo").replaceChildren(texto("p", moneda(saldo.saldoEsperado), "fw-semibold"));
    diferenciaPreliminar();
    exito = true;
    return saldo;
  } catch (error) {
    if (version === versionSaldo && claveCaja === $("caja-fisica").value) carga.error(error);
    throw error;
  } finally { carga.terminar(exito); }
}

$("form-apertura").addEventListener("submit", async e => {
  e.preventDefault();
  const boton = $("apertura-guardar"), form = e.currentTarget;
  if (boton.disabled || !puede("CAJ_APERTURAR")) return;
  await conBotonCargando(boton, async () => {
    operando = true; sincronizarControles();
    limpiarValidacion(form);
    try {
      let payload = operacionApertura.pendiente?.cuerpo;
      if (!payload) {
        const tipoPrevio = estadoActual?.primeraAperturaDiaria;
        const verificado = await consultarEstado(undefined, { ultimoCierre: false });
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
      form.reset();
      toast(`Turno #${resultado.idAperturaCaja} abierto en caja #${resultado.idCaja}.`, { tipo: "exito" });
      await refrescarDatos();
    } catch (error) { errorFormulario(form, error); }
  }, "Abriendo…");
  operando = false;
  if (operacionApertura.pendiente) { boton.disabled = false; boton.textContent = "Reintentar misma operación"; }
  else { operacionApertura.actualizarBoton(); boton.disabled = !estadoActual || estadoActual.aperturada || estadoActual.turnosPendientesCajero?.length > 0; }
  sincronizarControles();
});
$("form-cierre").addEventListener("submit", async e => {
  e.preventDefault(); const boton = $("cierre-guardar"), form = e.currentTarget;
  if (boton.disabled || !puede("CAJ_CERRAR")) return;
  await conBotonCargando(boton, async () => {
    operando = true; sincronizarControles();
    limpiarValidacion(form);
    try {
      const pendiente = operacionCierre.pendiente;
      // Un cierre no es idempotente: ante respuesta perdida se consulta su resultado.
      const saldo = await consultarSaldo(pendiente ? Number(pendiente.ruta.split("/").at(-1)) : Number($("cierre-id").value));
      if (saldo.situacion === "C") {
        operacionCierre.limpiar();
        cierresConfirmados.set(String(saldo.idCaja), saldo);
        mostrarUltimoCierre(saldo);
        toast("El servidor informa que el turno ya está cerrado. Revise el resultado definitivo.", { tipo: "informacion" });
        form.reset(); saldoCierre = null; diferenciaPreliminar();
        await refrescarDatos({ invalidar: true }); return;
      }
      if (!abierta(saldo)) throw new Error("El turno no está abierto.");
      const payload = pendiente?.cuerpo || { montoDeclarado: importe($("cierre-monto").value, { cero: true }), observacion: $("cierre-observacion").value.trim() || null };
      if (!pendiente && !await confirmar({ titulo: "Cerrar turno", mensaje: `Turno #${saldo.idAperturaCaja}. Esperado ${moneda(saldo.saldoEsperado)}; contado ${moneda(payload.montoDeclarado)}. El servidor determina la diferencia definitiva.`, textoConfirmar: "Cerrar", sensible: true })) return;
      const resultado = await operacionCierre.enviar("PUT", `/api/aperturas-caja/${saldo.idAperturaCaja}`, payload);
      cierresConfirmados.set(String(resultado.idCaja), resultado);
      mostrarUltimoCierre(resultado);
      form.reset(); saldoCierre = null; $("cierre-saldo").replaceChildren(); diferenciaPreliminar();
      toast(`Turno #${resultado.idAperturaCaja} cerrado. Diferencia: ${moneda(resultado.diferencia)}.`, { tipo: "exito" });
      await refrescarDatos();
    } catch (error) { errorFormulario(form, error); }
  }, "Cerrando…");
  operando = false;
  if (operacionCierre.pendiente) boton.textContent = "Consultar / reintentar cierre";
  else operacionCierre.actualizarBoton();
  sincronizarControles();
});

function filtrarMovimientos({ desdeConsulta = false } = {}) {
  const vista = vistas.get("mov-lista");
  if (!desdeConsulta && (!vista?.renderizado || vista.clave !== `${paginaMov}:${$("mov-apertura").value}`)) return;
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
          toast("Movimiento anulado.", { tipo: "exito" }); await refrescarDatos();
        } catch (error) { errorFormulario($("form-movimiento"), error); }
      });
    }); td.append(boton);
  });
}
function cargarMovimientos({ forzar = true } = {}) {
  const contexto = `${paginaMov}:${$("mov-apertura").value}`;
  if (!forzar && vistaDisponible("mov-lista", contexto)) return Promise.resolve();
  const clave = `${generacionDatos}:${contexto}`;
  if (!cargandoMov || clave !== claveMov) {
    claveMov = clave;
    const pendiente = consultarMovimientos().finally(() => { if (cargandoMov === pendiente) cargandoMov = null; });
    cargandoMov = pendiente;
  }
  return cargandoMov;
}
async function consultarMovimientos() {
  if (!puede("CAJ_MOVIMIENTO")) return;
  const version = ++versionMov;
  const pagina = paginaMov;
  const carga = comenzarCarga("mov-lista", "tabla", `${pagina}:${$("mov-apertura").value}`);
  let exito = false;
  try {
    const params = new URLSearchParams({ pagina: paginaMov, tamano: 50 });
    if ($("mov-apertura").value) params.set("idAperturaCaja", $("mov-apertura").value);
    const filas = await fresco(`/api/movimientos-caja?${params}`);
    if (version !== versionMov || !carga.vigente()) return;
    movimientos = filas;
    filtrarMovimientos({ desdeConsulta: true }); $("mov-pagina").textContent = `Página ${pagina + 1}`;
    $("mov-anterior").disabled = pagina === 0; $("mov-siguiente").disabled = movimientos.length === 0;
    exito = true;
  } catch (error) { carga.error(error, cargarMovimientos); }
  finally { carga.terminar(exito); }
}
function filtrarConceptos() {
  opcion($("manual-concepto"), conceptos.filter(c => String(c.idTipoMovimiento) === $("manual-tipo").value && Number(c.id) !== 3), c => c.nombre);
}
function cargarCatalogos() {
  if (catalogosListos) return Promise.resolve();
  if (!cargandoCatalogos) cargandoCatalogos = consultarCatalogos().finally(() => { cargandoCatalogos = null; });
  return cargandoCatalogos;
}
async function consultarCatalogos() {
  if (!puede("CAJ_MOVIMIENTO")) return;
  let aviso = $("manual-estado");
  if (!aviso) {
    aviso = document.createElement("div"); aviso.id = "manual-estado";
    $("form-movimiento").querySelector("h2").after(aviso);
  }
  const carga = comenzarCarga("manual-estado", "formulario", "catalogos");
  // El catálogo no pertenece a una caja/turno. Puede finalizar aunque haya una
  // mutación financiera; los elementos se revalidan individualmente al operar.
  carga.vigente = () => vistas.get("manual-estado") === carga;
  let exito = false;
  try {
    const [tipos, cs, metodos] = await Promise.all([fresco("/api/tipos-movimiento-caja"), fresco("/api/conceptos-caja"), fresco("/api/metodos-pago")]);
    conceptos = cs;
    opcion($("manual-tipo"), tipos, t => `${t.nombre} (${t.signo})`);
    opcion($("manual-metodo"), metodos.filter(activo), m => m.nombre);
    filtrarConceptos();
    catalogosListos = true;
    aviso.replaceChildren(); exito = true;
    sincronizarControles();
  } catch (error) { catalogosListos = false; carga.error(error, cargarCatalogos); $("manual-guardar").disabled = true; }
  finally { carga.terminar(exito); }
}
$("form-movimiento").addEventListener("submit", async e => {
  e.preventDefault(); const form = e.currentTarget, boton = $("manual-guardar");
  if (boton.disabled || !puede("CAJ_MOVIMIENTO")) return;
  await conBotonCargando(boton, async () => {
    operando = true; sincronizarControles();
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
      toast("Movimiento registrado.", { tipo: "exito" }); await refrescarDatos();
    } catch (error) { errorFormulario(form, error); }
  }, "Registrando…");
  operando = false;
  if (operacionManual.pendiente) boton.textContent = "Reintentar misma operación";
  else operacionManual.actualizarBoton();
  sincronizarControles();
});
function cargarHistorial({ forzar = true } = {}) {
  const contexto = [paginaHist, $("hist-caja").value, $("hist-desde").value, $("hist-hasta").value].join(":");
  if (!forzar && vistaDisponible("hist-lista", contexto)) return Promise.resolve();
  const clave = `${generacionDatos}:${contexto}`;
  if (!cargandoHist || clave !== claveHist) {
    claveHist = clave;
    const pendiente = consultarHistorial().finally(() => { if (cargandoHist === pendiente) cargandoHist = null; });
    cargandoHist = pendiente;
  }
  return cargandoHist;
}
function renderHistorial({ desdeConsulta = false } = {}) {
  const vista = vistas.get("hist-lista");
  const contexto = [paginaHist, $("hist-caja").value, $("hist-desde").value, $("hist-hasta").value].join(":");
  if (!desdeConsulta && (!vista?.renderizado || vista.clave !== contexto)) return;
  const filas = historial.filter(a => !$("hist-estado").value || a.situacion === $("hist-estado").value);
  tabla($("hist-lista"), ["Turno", "Caja física", "Cajero ID", "Apertura", "Cierre", "Tipo", "Inicial", "Esperado", "Declarado", "Diferencia", "Estado", "Detalle"],
    filas.map(a => ({ dato: a, valores: [a.idAperturaCaja, `${a.nombreCaja ?? "Caja"} (#${a.idCaja})`, a.idUsuario, a.fApertura, a.fCierre, a.tipoApertura, moneda(a.montoInicial), moneda(a.saldoEsperado), moneda(a.montoDeclarado), moneda(a.diferencia), a.situacion === "A" ? "Abierto" : a.situacion === "C" ? "Cerrado" : a.situacion] })),
    (td, a) => {
      if (!puede("CAJ_APERTURAR")) return; // El saldo/detalle mantiene su permiso financiero.
      const boton = texto("button", "Ver turno", "btn btn-outline-primary btn-sm");
      boton.addEventListener("click", async () => {
        const version = ++versionDetalle;
        const carga = comenzarCarga("hist-detalle", "informacion", String(a.idAperturaCaja));
        let exito = false;
        try {
          const saldo = await fresco(`/api/aperturas-caja/${a.idAperturaCaja}/saldo`);
          if (version !== versionDetalle || !carga.vigente()) return;
          $("hist-detalle").replaceChildren(detalle(saldo)); exito = true;
        } catch (error) { if (version === versionDetalle) carga.error(error); }
        finally { carga.terminar(exito); }
      }); td.append(boton);
    });
}
async function consultarHistorial() {
  if (!puede("CAJ_APERTURAR") && !puede("caja:ver")) return;
  const version = ++versionHist;
  const pagina = paginaHist;
  const carga = comenzarCarga("hist-lista", "tabla", [pagina, $("hist-caja").value, $("hist-desde").value, $("hist-hasta").value].join(":"));
  let exito = false;
  versionDetalle++; $("hist-detalle").replaceChildren();
  try {
    const params = new URLSearchParams({ pagina: paginaHist, tamano: 50 });
    for (const [clave, id] of [["idCaja", "hist-caja"], ["desde", "hist-desde"], ["hasta", "hist-hasta"]]) if ($(id).value) params.set(clave, $(id).value);
    const filas = await leerHistorial(params);
    if (version !== versionHist || !carga.vigente()) return;
    historial = filas;
    renderHistorial({ desdeConsulta: true });
    $("hist-pagina").textContent = `Página ${pagina + 1}`; $("hist-anterior").disabled = pagina === 0; $("hist-siguiente").disabled = filas.length === 0;
    exito = true;
  } catch (error) { carga.error(error, cargarHistorial); }
  finally { carga.terminar(exito); }
}
async function cargarResumen({ forzar = true } = {}) {
  if (!puede("CAJ_APERTURAR")) return;
  if (!$("resumen-fecha").value) return;
  resumenSolicitado = true;
  const clave = `${$("resumen-fecha").value}:${$("hist-caja").value}`;
  if (!forzar && vistaDisponible("hist-resumen", clave)) return;
  const carga = comenzarCarga("hist-resumen", "tabla", clave);
  let exito = false;
  try {
    const params = new URLSearchParams({ fecha: $("resumen-fecha").value });
    if ($("hist-caja").value) params.set("idCaja", $("hist-caja").value);
    const filas = await fresco(`/api/aperturas-caja/resumen-diario?${params}`);
    if (!carga.vigente()) return;
    tabla($("hist-resumen"), ["Caja", "Jornada", "Turnos", "Abiertos", "Ingresos efectivo", "Egresos efectivo", "Ingresos digitales", "Egresos digitales"],
      filas.map(r => ({ valores: [r.idCaja, r.jornada, r.turnos, r.abiertos, moneda(r.ingresosEfectivo), moneda(r.egresosEfectivo), moneda(r.ingresosDigitales), moneda(r.egresosDigitales)] })));
    exito = true;
  } catch (error) { carga.error(error, cargarResumen); }
  finally { carga.terminar(exito); }
}

async function iniciar() {
  const main = document.querySelector("main");
  if (main.dataset.cajaInicializada) return;
  main.dataset.cajaInicializada = "true";
  sesion = await obtenerSesion();
  administracionCajas = iniciarCajasFisicas({
    sesion,
    onCambio: () => {
      window.dispatchEvent(new Event("caja-actualizada"));
      return refrescarDatos();
    },
    abrirHistorial: id => {
      $("hist-caja").value = id; $("hist-desde").value = ""; $("hist-hasta").value = ""; $("hist-estado").value = "";
      paginaHist = 0; vistas.delete("hist-lista");
      if (location.hash !== "#pane-historial") location.hash = "#pane-historial";
      else void cargarHistorial();
    },
  });
  $("hist-resumen-seccion").hidden = !puede("CAJ_APERTURAR");
  vincularExportacion({
    boton: $("mov-exportar"), contenedor: $("mov-lista"), nombre: "movimientos_caja", filtros: $("filtro-movimientos"),
    validar: () => {
      const vista = vistas.get("mov-lista");
      return vista?.correcto && vista.generacion === generacionDatos && vista.clave === `${paginaMov}:${$("mov-apertura").value}`;
    },
  });
  vincularExportacion({
    boton: $("hist-exportar"), contenedor: $("hist-lista"), nombre: "historial_caja", filtros: $("filtro-historial"),
    validar: () => {
      const vista = vistas.get("hist-lista");
      return vista?.correcto && vista.generacion === generacionDatos && vista.clave === [paginaHist, $("hist-caja").value, $("hist-desde").value, $("hist-hasta").value].join(":");
    },
  });
  $("form-apertura").hidden = !puede("CAJ_APERTURAR"); $("form-cierre").hidden = !puede("CAJ_CERRAR");
  $("form-movimiento").hidden = !puede("CAJ_MOVIMIENTO");
  sincronizarControles();
  $("caja-fisica").addEventListener("change", () => consultarEstado());
  $("caja-actualizar").addEventListener("click", () => refrescarDatos({ invalidar: true }));
  $("cierre-monto").addEventListener("input", diferenciaPreliminar);
  $("filtro-movimientos").addEventListener("submit", e => { e.preventDefault(); paginaMov = 0; cargarMovimientos(); });
  $("mov-filtro").addEventListener("input", filtrarMovimientos); $("mov-medio").addEventListener("change", filtrarMovimientos);
  $("manual-tipo").addEventListener("change", filtrarConceptos);
  for (const [id, incremento, funcion] of [["mov-anterior", -1, cargarMovimientos], ["mov-siguiente", 1, cargarMovimientos], ["hist-anterior", -1, cargarHistorial], ["hist-siguiente", 1, cargarHistorial]]) {
    $(id).addEventListener("click", () => { if (id.startsWith("mov")) paginaMov += incremento; else paginaHist += incremento; funcion(); });
  }
  $("filtro-historial").addEventListener("submit", e => { e.preventDefault(); paginaHist = 0; cargarHistorial(); });
  $("hist-estado").addEventListener("change", renderHistorial);
  $("filtro-resumen").addEventListener("submit", e => { e.preventDefault(); cargarResumen(); });
  await cargarPestanaActiva();
}
if (document.getElementById("scripts-protegidos") && !document.documentElement.hasAttribute("data-ui-scripts-listos")) {
  document.addEventListener("ui-estructura-lista", iniciar, { once: true });
} else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true });
else void iniciar();
window.addEventListener("pageshow", e => { if (e.persisted && sesion) refrescarDatos({ invalidar: true }); });
window.addEventListener("navegacion-persistente-cambio", () => { if ($("caja-fisica")) iniciar(); });
window.addEventListener("caja-actualizada", () => {
  administracionCajas?.invalidar();
  if (sesion) refrescarDatos({ invalidar: true });
});
window.addEventListener("hashchange", () => {
  if (!sesion) return;
  void cargarPestanaActiva();
});
document.addEventListener("visibilitychange", () => {
  if (sesion && document.visibilityState === "visible") refrescarDatos({ invalidar: true });
});
