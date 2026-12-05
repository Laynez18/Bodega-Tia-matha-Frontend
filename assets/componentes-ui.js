export { setBtnLoading, conBotonCargando } from "./btn-loading.js";
import { conBotonCargando } from "./btn-loading.js";

const tiposToast = {
  exito: ["Éxito", "success"], error: ["Error", "danger"],
  advertencia: ["Advertencia", "warning"], informacion: ["Información", "info"],
};
function elemento(tag, clase, texto) {
  const nodo = document.createElement(tag);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

/** El consumidor restaura sus criterios y recarga; no modifica datos. */
export function botonLimpiarFiltros(limpiar, { onError } = {}) {
  const boton = elemento("button", "btn btn-danger btn-sm", "Limpiar filtros");
  boton.type = "button";
  boton.addEventListener("click", async () => {
    try { await conBotonCargando(boton, limpiar, "Limpiando…"); }
    catch (error) {
      if (onError) onError(error);
      else toast(error.mensaje || error.message || "No se pudieron limpiar los filtros.", { tipo: "error" });
    }
  });
  return boton;
}

/** duración: 0 conserva la notificación hasta su cierre manual. */
export function toast(mensaje, { tipo = "informacion", duracion = 5000 } = {}) {
  let region = document.getElementById("ui-toasts");
  if (!region) {
    region = elemento("div", "ui-toasts toast-container");
    region.id = "ui-toasts";
    region.setAttribute("aria-label", "Notificaciones");
    document.body.append(region);
  }
  const [titulo, color] = tiposToast[tipo] || tiposToast.informacion;
  const nodo = elemento("div", "toast show mb-2");
  nodo.style.setProperty("--ui-acento", `var(--color-${color})`);
  nodo.setAttribute("role", tipo === "error" ? "alert" : "status");
  nodo.setAttribute("aria-atomic", "true");
  const cuerpo = elemento("div", "toast-body");
  const cabecera = elemento("div", "d-flex justify-content-between align-items-center gap-2");
  const cerrar = elemento("button", "ui-cerrar", "×");
  cerrar.type = "button";
  cerrar.setAttribute("aria-label", "Cerrar notificación");
  let timer;
  const ocultar = () => {
    clearTimeout(timer);
    nodo.remove();
  };
  cerrar.addEventListener("click", ocultar);
  cabecera.append(elemento("strong", "", titulo), cerrar);
  cuerpo.append(cabecera, elemento("div", "", mensaje));
  nodo.append(cuerpo);
  region.append(nodo);
  const programar = () => {
    clearTimeout(timer);
    if (duracion > 0) timer = setTimeout(ocultar, duracion);
  };
  nodo.addEventListener("mouseenter", () => clearTimeout(timer));
  nodo.addEventListener("mouseleave", programar);
  nodo.addEventListener("focusin", () => clearTimeout(timer));
  nodo.addEventListener("focusout", programar);
  programar();
  return { cerrar: ocultar, elemento: nodo };
}

/** Devuelve un nodo; el llamador decide dónde montarlo y cuándo retirarlo. */
export function skeleton(tipo = "informacion", { filas = 6, columnas = 4 } = {}) {
  const nodo = elemento("div", "ui-skeleton");
  nodo.setAttribute("role", "status");
  nodo.setAttribute("aria-busy", "true");
  nodo.append(elemento("span", "visually-hidden", "Cargando…"));
  const contenido = elemento("div");
  contenido.setAttribute("aria-hidden", "true");
  const linea = () => elemento("span", "ui-skeleton-linea");
  const cantidad = valor => Math.max(1, Math.min(20, Number(valor) || 1));
  if (tipo === "navegacion") {
    nodo.classList.add("ui-skeleton-navegacion");
    const logo = elemento("div", "ui-skeleton-menu-fila ui-skeleton-logo");
    const marca = elemento("img", "ui-marca-icono");
    marca.src = "/assets/marca/isotipo.svg";
    marca.alt = "";
    marca.width = 32;
    marca.height = 32;
    logo.append(marca, linea());
    contenido.append(logo);
    for (let i = 0; i < 9; i++) {
      const opcion = elemento("div", "ui-skeleton-menu-fila");
      opcion.append(elemento("span", "ui-skeleton-linea ui-skeleton-icono"), linea());
      contenido.append(opcion);
    }
    const usuario = elemento("div", "ui-skeleton-menu-fila ui-skeleton-usuario");
    usuario.append(elemento("span", "ui-skeleton-linea ui-skeleton-avatar"), linea());
    contenido.append(usuario);
  } else if (tipo === "lista") {
    for (let i = 0; i < 5; i++) {
      const fila = elemento("div", "ui-skeleton-menu-fila");
      fila.append(elemento("span", "ui-skeleton-linea ui-skeleton-icono"), linea());
      contenido.append(fila);
    }
  } else if (tipo === "comparacion") {
    nodo.classList.add("ui-skeleton-comparacion");
    for (let i = 0; i < 2; i++) {
      const fila = elemento("div", "ui-skeleton-menu-fila");
      const etiqueta = linea(), barra = linea(), valor = linea();
      etiqueta.style.width = "72px";
      barra.style.flex = "1";
      valor.style.width = "100px";
      fila.append(etiqueta, barra, valor);
      contenido.append(fila);
    }
  } else if (tipo === "grafico") {
    nodo.classList.add("ui-skeleton-grafico");
    const barras = elemento("div", "ui-skeleton-barras");
    [42, 68, 53, 85, 62, 94, 73].forEach(altura => {
      const barra = linea();
      barra.style.height = `${altura}%`;
      barras.append(barra);
    });
    contenido.append(barras);
  } else if (tipo === "tarjetas" || tipo === "tarjeta") {
    nodo.classList.add("ui-skeleton-tarjetas");
    for (let i = 0; i < (tipo === "tarjeta" ? 1 : cantidad(columnas)); i++) {
      const tarjeta = elemento("div", "ui-skeleton-tarjeta");
      tarjeta.append(elemento("span", "ui-skeleton-linea ui-skeleton-icono"), linea(), linea());
      contenido.append(tarjeta);
    }
  } else if (tipo === "tabla") {
    nodo.classList.add("ui-skeleton-tabla");
    contenido.className = "table-responsive";
    const tabla = elemento("table", "table");
    const cuerpo = elemento("tbody");
    for (let i = 0; i < cantidad(filas); i++) {
      const fila = elemento("tr");
      for (let j = 0; j < cantidad(columnas); j++) {
        const celda = elemento("td");
        celda.append(linea());
        fila.append(celda);
      }
      cuerpo.append(fila);
    }
    tabla.append(cuerpo);
    contenido.append(tabla);
  } else if (tipo === "formulario") {
    nodo.classList.add("ui-skeleton-formulario");
    for (let i = 0; i < cantidad(filas); i++) {
      const campo = elemento("div", "ui-skeleton-campo");
      const etiqueta = linea(), entrada = linea();
      etiqueta.classList.add("ui-skeleton-etiqueta");
      entrada.classList.add("ui-skeleton-entrada");
      campo.append(etiqueta, entrada);
      contenido.append(campo);
    }
  } else if (tipo === "indicador") {
    nodo.classList.add("ui-skeleton-indicador");
    const etiqueta = linea(), valor = linea();
    etiqueta.style.width = "65%";
    valor.style.width = "45%";
    valor.style.height = "var(--ui-kpi-size)";
    contenido.append(etiqueta, valor);
  } else {
    // Detalle: pares etiqueta/valor, no cuatro líneas genéricas.
    nodo.classList.add("ui-skeleton-detalle");
    const total = cantidad(filas);
    for (let i = 0; i < total; i++) {
      const campo = elemento("div", "ui-skeleton-dato");
      const etiqueta = linea(), valor = linea();
      etiqueta.style.width = "60%";
      campo.append(etiqueta, valor);
      contenido.append(campo);
    }
  }
  nodo.append(contenido);
  return nodo;
}

export function skeletonContenido(url = location.href) {
  const destino = new URL(url, location.href);
  const vista = elemento("div", "ui-skeleton-vista");
  if (destino.pathname === "/inventario/inventario.html") {
    const panel = destino.hash.slice(1) || "pane-stock";
    const columnas = {
      "pane-stock": 10, "pane-categorias": 5, "pane-marcas": 3,
      "pane-unidades": 5, "pane-existencias": 9, "pane-lotes": 10,
    };
    if (panel === "pane-stock" || panel === "pane-lotes") vista.append(skeleton("tarjetas", { columnas: 4 }));
    vista.append(skeleton("tabla", { filas: 6, columnas: columnas[panel] || 10 }));
  } else if (destino.pathname.startsWith("/inicio/")) {
    vista.append(skeleton("tarjetas", { columnas: 4 }), skeleton("grafico"), skeleton("lista"));
  } else if (destino.pathname.startsWith("/reportes/") && (!destino.hash || destino.hash === "#pane-resumen")) {
    vista.append(skeleton("comparacion"), skeleton("tarjetas", { columnas: 4 }),
      skeleton("tabla", { filas: 5, columnas: 5 }), skeleton("tabla", { filas: 5, columnas: 6 }));
  } else if (destino.pathname === "/seguridad/roles.html") {
    vista.append(skeleton("tabla", { filas: 6, columnas: 5 }));
  } else if (destino.pathname.startsWith("/caja/") && (!destino.hash || destino.hash === "#pane-apertura")) {
    vista.append(skeleton("tarjetas", { columnas: 3 }), skeleton("formulario", { filas: 4 }));
  } else {
    const panel = destino.pathname === location.pathname
      ? document.getElementById(destino.hash.slice(1)) || document.querySelector("main .tab-pane.active") || document.querySelector("main")
      : null;
    const cabeceras = panel?.querySelector("table thead tr")?.cells;
    const columnas = cabeceras ? [...cabeceras].reduce((total, celda) => total + celda.colSpan, 0) : 6;
    vista.append(skeleton("tabla", { filas: 6, columnas }));
  }
  return vista;
}

/** Cubre solo el contenido solicitado, conservando sus dimensiones y sus nodos. */
export function cubrirConSkeleton(contenedor, tipo) {
  if (!contenedor) return () => {};

  const carga = skeleton(tipo);
  const posicionOriginal = contenedor.style.position;

  carga.classList.add("ui-skeleton-superpuesto");

  carga.style.position = "absolute";
  carga.style.inset = "0";
  carga.style.zIndex = "10";

  if (getComputedStyle(contenedor).position === "static") {
    contenedor.style.position = "relative";
  }

  contenedor.classList.add("ui-contenido-cargando");
  contenedor.append(carga);

  return () => {
    carga.remove();
    contenedor.classList.remove("ui-contenido-cargando");
    contenedor.style.position = posicionOriginal;
  };
}

const estados = {
  cargando: ["Cargando", "Espere un momento."],
  vacio: ["Sin registros", "No hay información para mostrar."],
  conexion: ["Error de conexión", "Revise su conexión e inténtelo nuevamente."],
  servidor: ["Error del servidor", "No se pudo completar la solicitud."],
  permisos: ["Sin permisos", "No tiene permiso para acceder a esta información."],
};
export function estadoInterfaz(tipo, { titulo, mensaje, reintentar } = {}) {
  const textos = estados[tipo] || estados.servidor;
  const nodo = elemento("div", "ui-estado");
  nodo.setAttribute("role", ["conexion", "servidor", "permisos"].includes(tipo) ? "alert" : "status");
  if (tipo === "cargando") {
    nodo.setAttribute("aria-busy", "true");
    const spinner = elemento("span", "spinner-border mb-2");
    spinner.setAttribute("aria-hidden", "true");
    nodo.append(spinner);
  }
  nodo.append(elemento("h3", "h6", titulo || textos[0]), elemento("p", "mb-2", mensaje || textos[1]));
  if (typeof reintentar === "function" && ["conexion", "servidor"].includes(tipo)) {
    const boton = elemento("button", "btn btn-outline-primary", "Reintentar");
    boton.type = "button";
    boton.addEventListener("click", async () => {
      try {
        await conBotonCargando(boton, reintentar, "Reintentando…");
      } catch (error) {
        toast(error.mensaje || error.message || "No se pudo reintentar.", { tipo: "error" });
      }
    });
    nodo.append(boton);
  }
  return nodo;
}
const tablasConsultadas = new WeakSet();
/** Skeleton válido dentro de tbody; la limpieza solo retira su propia fila. */
export function mostrarSkeletonTabla(tbody) {
  if (!tbody) return () => {};
  // En actualizaciones con filas reales, conservar el contenido hasta la respuesta.
  const tieneDatos = tablasConsultadas.has(tbody) && [...tbody.rows].some(fila => fila.cells.length > 1);
  if (tieneDatos) {
    const anterior = tbody.getAttribute("aria-busy");
    tbody.setAttribute("aria-busy", "true");
    return () => {
      if (anterior === null) tbody.removeAttribute("aria-busy");
      else tbody.setAttribute("aria-busy", anterior);
    };
  }
  const cabeceras = tbody.closest("table")?.tHead?.rows[0]?.cells || [];
  const columnas = Math.max(1, [...cabeceras].reduce((total, celda) => total + celda.colSpan, 0));
  const fila = document.createElement("tr");
  const celda = document.createElement("td");
  celda.colSpan = columnas;
  celda.append(skeleton("tabla", { columnas }));
  fila.append(celda);
  tbody.replaceChildren(fila);
  return () => {
    fila.remove();
    if ([...tbody.rows].some(fila => fila.cells.length > 1)) tablasConsultadas.add(tbody);
  };
}

export function estadoDesdeError(error, opciones) {
  const tipo = error.status === 403 ? "permisos" : error.status === 0 || error instanceof TypeError ? "conexion" : "servidor";
  return estadoInterfaz(tipo, opciones);
}

let cancelarConfirmacion = null;
/** Solo un diálogo a la vez; otra solicitud concurrente se considera cancelada. */
export function confirmar({ titulo = "Confirmar operación", mensaje = "¿Desea continuar?",
  textoConfirmar = "Confirmar", textoCancelar = "Cancelar", sensible = false } = {}) {
  if (cancelarConfirmacion) return Promise.resolve(false);
  if (!window.bootstrap?.Modal) return Promise.reject(new Error("Bootstrap Modal no está disponible."));
  return new Promise(resolve => {
    const anterior = document.activeElement;
    const nodo = elemento("div", "modal ui-confirmacion");
    nodo.dataset.uiPersistente = "true";
    nodo.tabIndex = -1;
    nodo.setAttribute("aria-labelledby", "ui-confirmar-titulo");
    nodo.setAttribute("aria-describedby", "ui-confirmar-mensaje");
    // Estructura estática: los textos del consumidor nunca se interpretan como HTML.
    nodo.innerHTML = '<div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-header"><h2 class="modal-title fs-5" id="ui-confirmar-titulo"></h2></div><div class="modal-body" id="ui-confirmar-mensaje"></div><div class="modal-footer"></div></div></div>';
    nodo.querySelector("h2").textContent = titulo;
    nodo.querySelector(".modal-body").textContent = mensaje;
    const cancelar = elemento("button", "btn btn-secondary", textoCancelar);
    const aceptar = elemento("button", sensible ? "btn btn-danger" : "btn btn-primary", textoConfirmar);
    cancelar.type = aceptar.type = "button";
    nodo.querySelector(".modal-footer").append(cancelar, aceptar);
    document.body.append(nodo);
    const modal = new window.bootstrap.Modal(nodo);
    let resultado = false;
    cancelarConfirmacion = () => modal.hide();
    cancelar.addEventListener("click", () => modal.hide());
    aceptar.addEventListener("click", () => { resultado = true; modal.hide(); });
    nodo.addEventListener("shown.bs.modal", () => cancelar.focus(), { once: true });
    nodo.addEventListener("hidden.bs.modal", () => {
      modal.dispose();
      nodo.remove();
      cancelarConfirmacion = null;
      if (anterior?.isConnected) anterior.focus();
      resolve(resultado);
    }, { once: true });
    modal.show();
  });
}
window.addEventListener("navegacion-persistente-antes", () => cancelarConfirmacion?.());

let secuenciaCampo = 0;
const erroresCampos = new WeakMap();
export function limpiarValidacion(form) {
  form.querySelectorAll("[data-ui-feedback]").forEach(n => n.remove());
  form.querySelectorAll("input, select, textarea").forEach(campo => {
    const original = erroresCampos.get(campo);
    if (!original) return;
    for (const [atributo, valor] of Object.entries(original.atributos)) {
      if (valor === null) campo.removeAttribute(atributo);
      else campo.setAttribute(atributo, valor);
    }
    campo.classList.toggle("is-invalid", original.invalido);
    erroresCampos.delete(campo);
  });
}
/** Objeto {campo: mensaje|mensajes[]} o [{field|campo, defaultMessage|mensaje|message}]. */
export function mostrarErroresFormulario(form, errores, { campos = {}, enfocar = true } = {}) {
  limpiarValidacion(form);
  const entradas = Array.isArray(errores)
    ? errores.map(e => [e.field || e.campo, e.defaultMessage || e.mensaje || e.message])
    : Object.entries(errores || {});
  let primero;
  const generales = [];
  for (const [nombre, valor] of entradas) {
    const mensaje = Array.isArray(valor) ? valor.join(" ") : String(valor || "Valor inválido.");
    const clave = campos[nombre] || nombre;
    const campo = [...form.elements].find(c => c.name === clave || c.id === clave);
    if (!campo || !campo.matches("input, select, textarea")) {
      generales.push(mensaje);
      continue;
    }
    if (erroresCampos.has(campo)) {
      campo.parentNode.querySelector(`#${erroresCampos.get(campo).feedback}`).textContent += ` ${mensaje}`;
      continue;
    }
    const feedback = elemento("div", "invalid-feedback d-block", mensaje);
    feedback.id = `ui-campo-error-${++secuenciaCampo}`;
    feedback.dataset.uiFeedback = "true";
    erroresCampos.set(campo, {
      atributos: { "aria-invalid": campo.getAttribute("aria-invalid"), "aria-describedby": campo.getAttribute("aria-describedby") },
      invalido: campo.classList.contains("is-invalid"), feedback: feedback.id,
    });
    campo.classList.add("is-invalid");
    campo.setAttribute("aria-invalid", "true");
    campo.setAttribute("aria-describedby", [campo.getAttribute("aria-describedby"), feedback.id].filter(Boolean).join(" "));
    campo.after(feedback);
    primero ||= campo;
  }
  if (generales.length) {
    const resumen = elemento("div", "alert alert-danger ui-error-formulario", generales.join("\n"));
    resumen.dataset.uiFeedback = "true";
    resumen.setAttribute("role", "alert");
    form.prepend(resumen);
  }
  if (enfocar) primero?.focus();
  return entradas.length === 0;
}
