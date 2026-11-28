import { api } from "../login/login.js";
import { fresco, permiso, importe } from "../assets/caja-api.js";
import { confirmar, conBotonCargando, estadoDesdeError, estadoInterfaz, skeleton, toast, limpiarValidacion, mostrarErroresFormulario } from "../assets/componentes-ui.js";
import { ocultarModalSeguro } from "../assets/operacion-financiera.js";

export function iniciarCajasFisicas({ sesion, onCambio, abrirHistorial }) {
  const $ = id => document.getElementById(id);
  const puede = clave => permiso(sesion, clave);
  const modal = $("modal-caja-fisica"), form = $("form-caja-fisica");
  const listado = $("admin-cajas-lista"), aviso = $("admin-cajas-estado");
  let version = 0, versionEditor = 0, pendiente = null, cargado = 0, editando = null, enviando = false, altaIncierta = false;
  const campos = { nombre: "admin-caja-nombre", descripcion: "admin-caja-descripcion", ubicacion: "admin-caja-ubicacion",
    serieTerminal: "admin-caja-serie", moneda: "admin-caja-moneda", montoBase: "admin-caja-base" };
  const nodo = (tag, valor, clase = "") => {
    const elemento = document.createElement(tag); elemento.textContent = valor ?? "—"; elemento.className = clase; return elemento;
  };
  function actualizarBotones() {
    $("admin-caja-nueva").hidden = !puede("caja:crear");
    $("admin-caja-nueva").disabled = enviando || altaIncierta;
    $("admin-caja-guardar").disabled = enviando || (editando === null && altaIncierta);
  }
  function renderizar(cajas) {
    if (!cajas.length) { listado.replaceChildren(estadoInterfaz("vacio", { mensaje: "No hay cajas físicas registradas." })); return; }
    const contenedor = document.createElement("div"); contenedor.className = "table-responsive";
    const tabla = document.createElement("table"); tabla.className = "table table-hover align-middle";
    const head = tabla.createTHead().insertRow(), body = tabla.createTBody();
    ["ID", "Nombre", "Descripción", "Ubicación", "Terminal", "Moneda", "Monto base", "Estado administrativo", "Estado operativo", "Acciones"]
      .forEach(titulo => head.append(nodo("th", titulo)));
    cajas.forEach(caja => {
      const fila = body.insertRow();
      [caja.id, caja.nombre, caja.descripcion, caja.ubicacion, caja.serieTerminal, caja.moneda, caja.montoBase,
        caja.estado === "1" ? "Habilitada" : caja.estado === "0" ? "Deshabilitada" : "No disponible",
        caja.aperturada === "1" ? "Turno abierto" : caja.aperturada === "0" ? "Sin turno abierto" : "No disponible"]
        .forEach(valor => fila.append(nodo("td", valor)));
      const celdaAcciones = fila.insertCell(), acciones = document.createElement("div");
      acciones.className = "d-flex flex-wrap gap-2"; celdaAcciones.append(acciones);
      function boton(etiqueta, accion) {
        const b = nodo("button", etiqueta, "btn btn-outline-primary btn-sm"); b.type = "button";
        b.addEventListener("click", () => conBotonCargando(b, accion)); acciones.append(b); return b;
      }
      if (puede("caja:editar")) boton("Editar", () => abrir(caja.id));
      if (puede("caja:estado") && ["0", "1"].includes(caja.estado)) {
        const b = boton(caja.estado === "1" ? "Deshabilitar" : "Habilitar", () => cambiarEstado(caja));
        b.disabled = caja.estado === "1" && caja.aperturada === "1";
        if (b.disabled) b.title = "Cierre el turno antes de deshabilitar esta caja.";
      }
      boton("Historial", () => abrirHistorial(caja.id));
    });
    contenedor.append(tabla); listado.replaceChildren(contenedor);
  }
  function cargar({ forzar = false } = {}) {
    if (!puede("caja:ver")) {
      aviso.replaceChildren(estadoInterfaz("permisos", { mensaje: "Listar y consultar cajas físicas requiere caja:ver." }));
      return Promise.resolve();
    }
    if (!forzar && cargado && Date.now() - cargado < 30000) return Promise.resolve();
    if (!forzar && pendiente) return pendiente;
    const actual = ++version;
    const conservar = !!listado.querySelector("table");
    aviso.replaceChildren(nodo("p", "Actualizando cajas físicas…", "small text-muted"));
    if (!conservar) listado.replaceChildren(skeleton("tabla"));
    listado.setAttribute("aria-busy", "true");
    const consulta = (async () => {
      try {
        const cajas = await fresco("/api/cajas");
        if (actual !== version) return;
        renderizar(cajas); cargado = Date.now(); altaIncierta = false;
        aviso.replaceChildren(); actualizarBotones();
      } catch (error) {
        if (actual !== version || error.status === 401) return;
        if (!conservar) listado.replaceChildren();
        aviso.replaceChildren(estadoDesdeError(error, { reintentar: () => cargar({ forzar: true }) }));
      } finally {
        if (actual === version) listado.removeAttribute("aria-busy");
        if (pendiente === consulta) pendiente = null;
      }
    })();
    pendiente = consulta;
    return consulta;
  }
  async function abrir(id = null) {
    if (enviando || (id === null && (altaIncierta || !puede("caja:crear"))) || (id !== null && !puede("caja:editar"))) return;
    const actual = ++versionEditor;
    try {
      // Editar siempre parte de un DTO fresco, no de una fila posiblemente antigua.
      const caja = id === null ? null : await fresco(`/api/cajas/${id}`);
      if (enviando || actual !== versionEditor) return;
      editando = id; form.reset(); limpiarValidacion(form); $("admin-caja-error").replaceChildren();
      Object.entries(campos).forEach(([campo, selector]) => { $(selector).value = caja?.[campo] ?? ""; });
      $("admin-caja-titulo").textContent = id === null ? "Nueva caja física" : `Editar caja física #${id}`;
      actualizarBotones();
      bootstrap.Modal.getOrCreateInstance(modal).show();
    } catch (error) { if (error.status !== 401) toast(error.mensaje || error.message, { tipo: "error" }); }
  }
  async function cambiarEstado(caja) {
    if (!puede("caja:estado") || enviando) return;
    const estado = caja.estado === "1" ? "0" : "1";
    if (!await confirmar({ titulo: estado === "0" ? "Deshabilitar caja física" : "Habilitar caja física",
      mensaje: `Caja #${caja.id} — ${caja.nombre}. Esta acción no abre ni cierra turnos y conserva el historial.`, sensible: true })) return;
    try {
      enviando = true; actualizarBotones();
      const resultado = await api("PATCH", `/api/cajas/${caja.id}/estado`, { estado });
      if (resultado?.id !== caja.id || resultado.estado !== estado) throw new Error("No se pudo confirmar el estado administrativo devuelto.");
      toast(estado === "1" ? "Caja habilitada." : "Caja deshabilitada.", { tipo: "exito" });
      await onCambio();
    } catch (error) {
      if (error.status !== 401) {
        toast(error.mensaje || error.message, { tipo: "error" });
        await cargar({ forzar: true }); // Incluye conflictos concurrentes 409; no simula el cambio.
      }
    } finally { enviando = false; actualizarBotones(); }
  }
  form.addEventListener("submit", async evento => {
    evento.preventDefault();
    if (enviando || (editando === null && altaIncierta) || !puede(editando === null ? "caja:crear" : "caja:editar")) return;
    limpiarValidacion(form); $("admin-caja-error").replaceChildren();
    if (!form.reportValidity()) return;
    await conBotonCargando($("admin-caja-guardar"), async () => {
      const id = editando;
      let peticionEnviada = false;
      const controles = [...form.querySelectorAll("input, button")].filter(c => c.id !== "admin-caja-guardar");
      try {
        const cuerpo = { nombre: $("admin-caja-nombre").value.trim() };
        if (!cuerpo.nombre) { mostrarErroresFormulario(form, { nombre: "Ingrese el nombre." }); return; }
        ["descripcion", "ubicacion", "serieTerminal"].forEach(campo => { cuerpo[campo] = $(campos[campo]).value.trim() || null; });
        if ($("admin-caja-moneda").value) cuerpo.moneda = $("admin-caja-moneda").value;
        if ($("admin-caja-base").value !== "") cuerpo.montoBase = importe($("admin-caja-base").value, { cero: true });
        enviando = true; actualizarBotones(); controles.forEach(c => { c.disabled = true; });
        peticionEnviada = true;
        const resultado = await api(id === null ? "POST" : "PUT", id === null ? "/api/cajas" : `/api/cajas/${id}`, cuerpo);
        if (!Number.isSafeInteger(resultado?.id) || (id !== null && resultado.id !== id)) {
          throw Object.assign(new Error("Respuesta administrativa incompleta; consulte el listado antes de repetir el alta."), { status: 502 });
        }
        enviando = false; // La escritura ya fue confirmada: ahora sí se puede cerrar el modal.
        ocultarModalSeguro(modal);
        toast(id === null ? `Caja física #${resultado.id} creada, sin abrir turno.` : `Caja física #${resultado.id} actualizada.`, { tipo: "exito" });
        await onCambio();
      } catch (error) {
        if (error.errores) mostrarErroresFormulario(form, error.errores);
        if (id === null && peticionEnviada && (error.status === 0 || error.status >= 500)) {
          altaIncierta = true;
          $("admin-caja-error").replaceChildren(nodo("p", "Alta pendiente de confirmar. Cierre este formulario y actualice/revise el listado antes de crear otra caja.", "alert alert-warning"));
        } else if (error.status !== 401) {
          $("admin-caja-error").replaceChildren(estadoDesdeError(error, { mensaje: error.mensaje || error.message }));
        }
        if (error.status === 409) await cargar({ forzar: true });
      } finally { enviando = false; controles.forEach(c => { c.disabled = false; }); }
    }, "Guardando…");
    actualizarBotones();
  });
  modal.addEventListener("hide.bs.modal", evento => {
    if (enviando) evento.preventDefault();
    else versionEditor++;
  });
  $("admin-caja-nueva").addEventListener("click", () => abrir());
  $("admin-cajas-actualizar").addEventListener("click", () => cargar({ forzar: true }));
  actualizarBotones();
  return { cargar, invalidar() {
    version++; pendiente = null; cargado = 0;
    listado.removeAttribute("aria-busy");
  } };
}
