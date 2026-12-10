import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { mostrarSkeletonTabla } from "../assets/componentes-ui.js";

const modal = document.getElementById("modalNuevoEmpleado");
const form = modal.querySelector("form");
const btnGuardar = modal.querySelector(".modal-footer .btn-primary");
const btnConstatarDni = document.getElementById("btnConstatarDni");
const tbody = document.getElementById("tbody-empleados");
const titulo = document.getElementById("modalNuevoEmpleadoLabel");
const paginacion = document.getElementById("paginacion-empleados");
const btnPaginaAnterior = document.getElementById("btn-pagina-anterior");
const btnPaginaSiguiente = document.getElementById("btn-pagina-siguiente");
const textoPagina = document.getElementById("texto-pagina-actual");
const filtroEstado = document.getElementById("filtro-estado-empleados");
let revisionListado = 0;

const CATALOGOS = [
  { ruta: "/api/tipos-identidad", select: "empleado-tipo-doc", id: ["idTipoIdentidad", "id"], texto: ["nTipoIdentidad", "nombre"] },
  { ruta: "/api/cargos", select: "empleado-cargo", id: ["idCargo", "id"], texto: ["nCargo", "nombre"] },
  { ruta: "/api/contratos", select: "empleado-contrato", id: ["idContrato", "id"], texto: ["nContrato", "nombre"] },
  { ruta: "/api/distritos", select: "empleado-distrito", id: ["idDistrito", "id"], texto: ["nDistrito", "nombre"] },
];

const alerta = document.createElement("div");
alerta.className = "alert alert-danger d-none";
form.prepend(alerta);

function leer(obj, claves) {
  if (!obj) return undefined;
  const clave = claves.find((c) => obj[c] !== undefined && obj[c] !== null);
  return clave === undefined ? undefined : obj[clave];
}

function aTexto(valor) {
  if (valor && typeof valor === "object") {
    return Object.values(valor).find((v) => typeof v === "string") || "";
  }
  return valor === undefined || valor === null ? "" : String(valor);
}

function mostrarError(mensaje) {
  alerta.textContent = mensaje;
  alerta.classList.remove("d-none");
}

function limpiarError() {
  alerta.textContent = "";
  alerta.classList.add("d-none");
}

function irALogin(err) {
  if (err.status === 401) { window.location.href = "../login/login.html"; return true; }
  return false;
}

function llenarSelect(select, items, catalogo) {
  if (!select) {
    console.warn("[Empleados] Select no encontrado:", catalogo.select);
    return;
  }
  const placeholder = select.querySelector('option[value=""]');
  select.replaceChildren(placeholder);
  let tieneOpciones = false;
  items.forEach((item) => {
    const opcion = document.createElement("option");
    const valorItem = leer(item, catalogo.id);
    const textoItem = aTexto(leer(item, catalogo.texto));
    if (valorItem !== undefined && valorItem !== null) {
      opcion.value = valorItem;
      opcion.textContent = textoItem;
      select.appendChild(opcion);
      tieneOpciones = true;
    }
  });
  if (!tieneOpciones && select.required) throw new Error("No hay opciones configuradas para " + catalogo.select.replace("empleado-", "") + ".");
}

async function cargarCatalogo(catalogo) {
  const select = document.getElementById(catalogo.select);
  try {
    const items = await api("GET", catalogo.ruta, undefined, { fresco: true });
    llenarSelect(select, items || [], catalogo);
    return true;
  } catch (err) {
    if (err.status === 0) {
      mostrarError("No se pudo conectar con el backend. Verifica la consola del navegador (F12).");
    } else if (!irALogin(err)) {
      mostrarError("No se pudo cargar " + catalogo.select + ": " + (err.mensaje || err.message) + " (status " + err.status + ")");
    }
    return false;
  }
}

let catalogosCargados = false;
let editando = null;
let paginaActual = 0;
const tamanoPagina = 20;
let totalPaginas = 0;

async function cargarCatalogos() {
  if (catalogosCargados) return true;
  const resultados = await Promise.all(CATALOGOS.map(cargarCatalogo));
  catalogosCargados = resultados.every(Boolean);
  return catalogosCargados;
}

function celda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

function filaEmpleado(e, indice) {
  const persona = e.persona || e;
  const tr = document.createElement("tr");

  const nombre =
    leer(e, ["nombreCompleto"]) ||
    [leer(persona, ["nombre"]), leer(persona, ["apPaterno"]), leer(persona, ["apMaterno"])].filter(Boolean).join(" ");

  const idEmp = leer(e, ["idEmpleado", "id"]);
  const activo = leer(e, ["estado"]) !== "0";

  tr.appendChild(celda((paginaActual * tamanoPagina) + indice + 1));
  tr.appendChild(celda(aTexto(leer(persona, ["nDocumento"]))));
  tr.appendChild(celda(nombre));
  tr.appendChild(celda(aTexto(leer(e, ["cargo", "nCargo"]))));
  tr.appendChild(celda(aTexto(leer(e, ["turno"]))));
  tr.appendChild(celda(aTexto(leer(persona, ["celular"]))));

  const tdEstado = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "badge " + (activo ? "text-bg-success" : "text-bg-secondary");
  badge.textContent = activo ? "Activo" : "Inactivo";
  tdEstado.appendChild(badge);
  tr.appendChild(tdEstado);

  const tdAcciones = document.createElement("td");
  tdAcciones.innerHTML =
    '<div class="d-flex gap-1">' +
    (activo ? '<button class="btn btn-outline-primary btn-sm" data-accion="editar" data-id="' + idEmp + '"><i class="bi bi-pencil"></i></button>' : '') +
    (activo
      ? '<button class="btn btn-outline-primary btn-sm" data-accion="desactivar" data-id="' + idEmp + '" title="Desactivar"><i class="bi bi-toggle-on"></i></button>'
      : '<button class="btn btn-outline-secondary btn-sm" data-accion="activar" data-id="' + idEmp + '" title="Reactivar empleado"><i class="bi bi-toggle-off"></i></button>') +
    "</div>";
  tr.appendChild(tdAcciones);
  return tr;
}

function filaMensaje(texto) {
  const tr = document.createElement("tr");
  const td = celda(texto);
  td.colSpan = 8;
  td.className = "text-center text-muted";
  tr.appendChild(td);
  return tr;
}

async function listarEmpleados(page = paginaActual) {
  const turno = ++revisionListado;
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    const respuesta = await api("GET", `/api/empleados?page=${page}&size=${tamanoPagina}&estado=${filtroEstado.value}`, undefined, { fresco: true });
    if (turno !== revisionListado) return;
    const empleados = respuesta.content || [];
    const total = respuesta.totalPages || 0;
    totalPaginas = total;
    if (page > 0 && page >= total) return listarEmpleados(Math.max(0,total-1));
    paginaActual = page;

    actualizarControlesPaginacion();

    if (!empleados || empleados.length === 0) {
      tbody.replaceChildren(filaMensaje("No hay empleados registrados."));
      return;
    }
    tbody.replaceChildren(...empleados.map((e, i) => filaEmpleado(e, i)));
  } catch (err) {
    if (turno === revisionListado && !irALogin(err)) tbody.replaceChildren(filaMensaje(err.mensaje || "No se pudo cargar."));
  } finally {
    retirarSkeleton();
  }
}

function actualizarControlesPaginacion() {
  if (!paginacion) return;
  if (totalPaginas <= 1) {
    paginacion.classList.add("d-none");
    return;
  }
  paginacion.classList.remove("d-none");
  if (textoPagina) textoPagina.textContent = `Página ${paginaActual + 1} de ${totalPaginas}`;
  if (btnPaginaAnterior) btnPaginaAnterior.disabled = paginaActual === 0;
  if (btnPaginaSiguiente) btnPaginaSiguiente.disabled = paginaActual >= totalPaginas - 1;
}

function asegurarOpcion(select, valor, texto) {
  if (!select || !valor) return;
  const existe = Array.from(select.options).some(o => o.value === String(valor));
  if (!existe) {
    const op = document.createElement("option");
    op.value = valor;
    op.textContent = texto || valor;
    select.appendChild(op);
  }
  select.value = String(valor);
}

function valor(id) { return document.getElementById(id).value.trim(); }
function textoONulo(id) { return valor(id) || null; }
function numeroONulo(id) { const v = valor(id); return v === "" ? null : Number(v); }

function armarPayload() {
  return {
    persona: {
      idDistrito: numeroONulo("empleado-distrito"),
      idTipoIdentidad: numeroONulo("empleado-tipo-doc"),
      nDocumento: valor("empleado-documento"),
      nombre: valor("empleado-nombre"),
      apPaterno: textoONulo("empleado-ap-paterno"),
      apMaterno: textoONulo("empleado-ap-materno"),
      fNacimiento: textoONulo("empleado-nacimiento"),
      email: textoONulo("empleado-email"),
      celular: textoONulo("empleado-celular"),
      genero: textoONulo("empleado-genero"),
      direccion: textoONulo("empleado-direccion"),
    },
    idContrato: numeroONulo("empleado-contrato"),
    idCargo: numeroONulo("empleado-cargo"),
    salario: numeroONulo("empleado-salario"),
    turno: textoONulo("empleado-turno"),
    fondoPension: textoONulo("empleado-fondo-pension"),
    nHps: textoONulo("empleado-hps"),
    essalud: textoONulo("empleado-essalud"),
    fechaIngreso: textoONulo("empleado-ingreso"),
  };
}

function validar(payload) {
  const errores = [];
  if (!payload.persona.idTipoIdentidad) errores.push("El tipo de documento es obligatorio.");
  if (!payload.persona.nDocumento) errores.push("El número de documento es obligatorio.");
  if (!payload.persona.nombre) errores.push("Los nombres son obligatorios.");
  return errores;
}

async function guardarEmpleado() {
  if (btnGuardar.disabled || !form.reportValidity()) return;
  limpiarError();
  const payload = armarPayload();
  const errores = validar(payload);
  if (errores.length) { mostrarError(errores.join(" ")); return; }

  btnGuardar.disabled = true;
  try {
    if (!tieneCsrf()) await obtenerSesionRemota();
    if (editando) {
      await api("PUT", "/api/empleados/" + editando, payload);
    } else {
      await api("POST", "/api/empleados", payload);
    }
    form.reset();
    bootstrap.Modal.getInstance(modal).hide();
    editando = null;
    await listarEmpleados(paginaActual);
  } catch (err) {
    if (!irALogin(err)) mostrarError(err.mensaje || "No se pudo guardar el empleado.");
  } finally {
    btnGuardar.disabled = false;
  }
}

async function desactivarEmpleado(idEmp) {
  if (!window.confirm("¿Desactivar al empleado #" + idEmp + "?")) return;
  try {
    if (!tieneCsrf()) await obtenerSesionRemota();
    await api("DELETE", "/api/empleados/" + idEmp);
    await listarEmpleados(paginaActual);
  } catch (err) {
    if (!irALogin(err)) alert(err.mensaje || "No se pudo desactivar el empleado.");
  }
}

async function activarEmpleado(idEmp) {
  if (!window.confirm("¿Reactivar al empleado #" + idEmp + "? No se reactivarán sus cuentas de usuario.")) return;
  try {
    if (!tieneCsrf()) await obtenerSesionRemota();
    await api("PATCH", "/api/empleados/" + idEmp + "/activacion");
    await listarEmpleados(paginaActual);
  } catch (err) {
    if (!irALogin(err)) alert(err.mensaje || "No se pudo reactivar el empleado.");
  }
}
filtroEstado.addEventListener("change", () => listarEmpleados(0));

function cargarDatosEdicion(emp) {
  const persona = emp.persona || emp;
  const tipoDocSel = document.getElementById("empleado-tipo-doc");
  const cargoSel = document.getElementById("empleado-cargo");
  const contratoSel = document.getElementById("empleado-contrato");
  const distritoSel = document.getElementById("empleado-distrito");
  const generoSel = document.getElementById("empleado-genero");

  asegurarOpcion(tipoDocSel, leer(persona, ["idTipoIdentidad"]), "");
  document.getElementById("empleado-documento").value = aTexto(leer(persona, ["nDocumento"]));
  document.getElementById("empleado-nombre").value = aTexto(leer(persona, ["nombre"]));
  document.getElementById("empleado-ap-paterno").value = aTexto(leer(persona, ["apPaterno"]));
  document.getElementById("empleado-ap-materno").value = aTexto(leer(persona, ["apMaterno"]));
  document.getElementById("empleado-nacimiento").value = leer(persona, ["fNacimiento"]) || "";
  asegurarOpcion(generoSel, leer(persona, ["genero"]), "");
  document.getElementById("empleado-celular").value = aTexto(leer(persona, ["celular"]));
  document.getElementById("empleado-email").value = aTexto(leer(persona, ["email"]));
  document.getElementById("empleado-direccion").value = aTexto(leer(persona, ["direccion"]));
  asegurarOpcion(distritoSel, leer(persona, ["idDistrito"]), "");
  asegurarOpcion(cargoSel, leer(emp, ["idCargo"]), "");
  asegurarOpcion(contratoSel, leer(emp, ["idContrato"]), "");
  document.getElementById("empleado-turno").value = aTexto(leer(emp, ["turno"]));
  document.getElementById("empleado-salario").value = leer(emp, ["salario"]) || "";
  document.getElementById("empleado-fondo-pension").value = aTexto(leer(emp, ["fondoPension"]));
  document.getElementById("empleado-hps").value = aTexto(leer(emp, ["nHps"]));
  document.getElementById("empleado-essalud").value = aTexto(leer(emp, ["essalud"]));
  document.getElementById("empleado-ingreso").value = emp.fechaIngreso || "";
}

modal.addEventListener("show.bs.modal", async () => {
  limpiarError();
  btnGuardar.disabled = true;
  const ok = await cargarCatalogos();
  btnGuardar.disabled = !ok;
  if (editando) {
    titulo.textContent = "Editar Empleado";
    try {
      const emp = await api("GET", "/api/empleados/" + editando);
      cargarDatosEdicion(emp);
    } catch (err) {
      if (!irALogin(err)) mostrarError(err.mensaje || "No se pudo cargar el empleado.");
    }
  } else {
    titulo.textContent = "Nuevo Empleado";
    form.reset();
    const tipo = document.getElementById("empleado-tipo-doc");
    const dni = [...tipo.options].find(o => o.textContent.trim().toUpperCase() === "DNI");
    if (dni) tipo.value = dni.value;
  }
});

modal.addEventListener("hidden.bs.modal", () => {
  editando = null;
  form.reset();
  limpiarError();
  titulo.textContent = "Nuevo Empleado";
  catalogosCargados = false;
});

btnGuardar.addEventListener("click", guardarEmpleado);

tbody.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;
  const id = boton.dataset.id;
  if (boton.dataset.accion === "editar") {
    editando = id;
    const modalInstance = bootstrap.Modal.getOrCreateInstance(modal);
    modalInstance.show();
  } else if (boton.dataset.accion === "desactivar") {
    desactivarEmpleado(id);
  } else if (boton.dataset.accion === "activar") {
    activarEmpleado(id);
  }
});

if (btnPaginaAnterior) {
  btnPaginaAnterior.addEventListener("click", () => {
    if (paginaActual > 0) listarEmpleados(paginaActual - 1);
  });
}
if (btnPaginaSiguiente) {
  btnPaginaSiguiente.addEventListener("click", () => {
    if (paginaActual < totalPaginas - 1) listarEmpleados(paginaActual + 1);
  });
}

function convertirFecha(fecha) {
  if (!fecha) return "";
  const partes = fecha.split("/");
  if (partes.length === 3) {
    return partes[2] + "-" + partes[1] + "-" + partes[0];
  }
  return fecha;
}

async function constatarDni() {
  const dni = document.getElementById("empleado-documento").value.trim();
  if (!/^\d{8}$/.test(dni)) { mostrarError("Ingrese un DNI de ocho dígitos. Puede registrar los datos manualmente."); return; }
  const tipo = document.getElementById("empleado-tipo-doc");
  if (tipo.selectedOptions[0]?.textContent.trim().toUpperCase() !== "DNI") {
    mostrarError("La consulta está disponible para DNI."); return;
  }

  const textoOriginal = btnConstatarDni.innerHTML;
  btnConstatarDni.disabled = true;
  btnConstatarDni.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Consultando...';

  try {
    const data = await api("GET", "/api/personas/consultar-dni/" + encodeURIComponent(dni));
    if (!data || data.success === false) throw new Error(data?.message || "No se encontraron datos para ese DNI.");
    const d = data.data || data;
    if (!d.nombres) throw new Error("No se encontraron datos para ese DNI.");
    if (document.getElementById("empleado-documento").value.trim() !== dni) return;
    document.getElementById("empleado-nombre").value = d.nombres || "";
    document.getElementById("empleado-ap-paterno").value = d.apellido_paterno || "";
    document.getElementById("empleado-ap-materno").value = d.apellido_materno || "";
    document.getElementById("empleado-nacimiento").value = convertirFecha(d.fecha_nacimiento) || "";
    document.getElementById("empleado-genero").value = d.sexo || "";
    document.getElementById("empleado-direccion").value = d.direccion || "";

    const selectDistrito = document.getElementById("empleado-distrito");
    if (d.distrito) {
      const opcion = Array.from(selectDistrito.options).find((o) => o.textContent.toUpperCase().includes(d.distrito.toUpperCase()));
      if (opcion) selectDistrito.value = opcion.value;
    }
    limpiarError();
  } catch (err) {
    if (!irALogin(err)) mostrarError((err.mensaje || "No se pudo consultar el DNI.") + " Puede completar los datos manualmente.");
  } finally {
    btnConstatarDni.disabled = false;
    btnConstatarDni.innerHTML = textoOriginal;
  }
}

btnConstatarDni.addEventListener("click", constatarDni);

// Reorganiza los controles existentes, sin duplicar formularios ni perder campos históricos.
function organizarFormulario() {
  const contenido = modal.querySelector(".modal-content");
  const cabecera = modal.querySelector(".modal-header");
  const cuerpo = modal.querySelector(".modal-body");
  const pie = modal.querySelector(".modal-footer");
  const campos = new Map([...form.querySelectorAll("input,select")].map(el => [el.id, el.closest('[class*="col-md-"]')]));
  form.replaceChildren(alerta);
  function grupo(titulo, ids, destino = form) {
    const h = document.createElement("h6"); h.className = "fw-semibold mt-3"; h.textContent = titulo;
    const row = document.createElement("div"); row.className = "row g-3";
    ids.forEach(id => { const campo = campos.get(id); if (campo) row.append(campo); });
    destino.append(h, row); return row;
  }
  grupo("Identificación", ["empleado-tipo-doc","empleado-documento","empleado-nombre","empleado-ap-paterno","empleado-ap-materno"]);
  const doc = document.getElementById("empleado-documento");
  const etiqueta = document.createElement("label"); etiqueta.htmlFor = doc.id; etiqueta.className = "form-label"; etiqueta.textContent = "DNI / documento";
  doc.parentElement.className = "col-md-8";
  const bloque = doc.parentElement;
  const entrada = document.createElement("div"); entrada.className = "input-group"; entrada.append(doc,btnConstatarDni);
  bloque.append(etiqueta,entrada);
  btnConstatarDni.textContent = "Consultar DNI";
  const laboral = grupo("Información laboral", ["empleado-cargo","empleado-contrato","empleado-turno"]);
  const ingreso = document.createElement("div"); ingreso.className = "col-md-4";
  ingreso.innerHTML = '<label for="empleado-ingreso" class="form-label">Fecha de ingreso</label><input id="empleado-ingreso" type="date" class="form-control">';
  laboral.append(ingreso);
  const extra = document.createElement("details"); extra.className = "mt-3";
  const resumen = document.createElement("summary"); resumen.className = "fw-semibold"; resumen.textContent = "Información adicional (opcional)"; extra.append(resumen);
  grupo("", ["empleado-nacimiento","empleado-genero","empleado-celular","empleado-email","empleado-direccion","empleado-distrito","empleado-salario","empleado-fondo-pension","empleado-hps","empleado-essalud"], extra);
  form.append(extra);
  cuerpo.replaceChildren(...form.childNodes);
  contenido.replaceWith(form);
  form.className = "modal-content ui-modal-desplazable"; form.append(cabecera,cuerpo,pie);
  form.addEventListener("submit", e => { e.preventDefault(); guardarEmpleado(); });
}
organizarFormulario();
listarEmpleados(0);
