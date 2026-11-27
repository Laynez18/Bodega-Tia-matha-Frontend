import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { mostrarSkeletonTabla } from "../assets/componentes-ui.js";
import { setBtnLoading } from "../assets/btn-loading.js";

const modal = document.getElementById("modalNuevoEmpleado");
const form = modal.querySelector("form");
const btnGuardar = modal.querySelector(".modal-footer .btn-primary");
const tbody = document.querySelector("#pane-empleados tbody");
const titulo = document.getElementById("modalNuevoEmpleadoLabel");
const btnNuevoEmpleado = document.querySelector("#pane-empleados .btn-primary");
let permisosSesion = [];

console.log("[Mantenimiento Empleados] JS cargado, modal encontrado:", !!modal);

function puede(permiso) {
  return permisosSesion.includes(permiso) || permisosSesion.includes("*");
}

async function obtenerSesion() {
  try {
    const sesion = await obtenerSesionRemota();
    permisosSesion = sesion.permisos || [];
  } catch (e) { permisosSesion = []; }
}

const CATALOGOS = [
  { ruta: "/api/tipos-identidad", select: "empleado-tipo-doc", id: ["idTipoIdentidad", "id"], texto: ["nTipoIdentidad", "nombre"] },
  { ruta: "/api/cargos", select: "empleado-cargo", id: ["idCargo", "id"], texto: ["nCargo", "nombre"] },
  { ruta: "/api/contratos", select: "empleado-contrato", id: ["idContrato", "id"], texto: ["nContrato", "nombre"] },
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
    console.warn("[MantEmpleados] Select no encontrado:", catalogo.select);
    return;
  }
  const placeholder = select.querySelector('option[value=""]');
  select.replaceChildren(placeholder);
  let tieneOpciones = false;
  items.forEach((item) => {
    const valorItem = leer(item, catalogo.id);
    const textoItem = aTexto(leer(item, catalogo.texto));
    if (valorItem !== undefined && valorItem !== null) {
      const opcion = document.createElement("option");
      opcion.value = valorItem;
      opcion.textContent = textoItem;
      select.appendChild(opcion);
      tieneOpciones = true;
    }
  });
  console.log("[MantEmpleados] Cargado", catalogo.select, "->", tieneOpciones ? "opciones" : "sin opciones");
  if (!tieneOpciones) {
    if (catalogo.select === "empleado-tipo-doc") {
      [{ id: 1, texto: "DNI" }, { id: 2, texto: "Carnet de Extranjería" }, { id: 3, texto: "Pasaporte" }].forEach((o) => {
        const opcion = document.createElement("option");
        opcion.value = o.id;
        opcion.textContent = o.texto;
        select.appendChild(opcion);
      });
    } else if (catalogo.select === "empleado-cargo") {
      ["ADMINISTRADOR", "CAJERO", "ALMACENERO"].forEach((nombre, i) => {
        const opcion = document.createElement("option");
        opcion.value = i + 1;
        opcion.textContent = nombre;
        select.appendChild(opcion);
      });
    } else if (catalogo.select === "empleado-contrato") {
      ["PLAZO FIJO", "PLAZO INDETERMINADO", "POR HORAS"].forEach((nombre, i) => {
        const opcion = document.createElement("option");
        opcion.value = i + 1;
        opcion.textContent = nombre;
        select.appendChild(opcion);
      });
    }
  }
}

async function cargarCatalogo(catalogo) {
  const select = document.getElementById(catalogo.select);
  try {
    console.log("[MantEmpleados] Solicitando", catalogo.ruta);
    // ✅ Usar obtenerURL en lugar de ruta directa
    const items = await api("GET", obtenerURL(catalogo.ruta));
    llenarSelect(select, items || [], catalogo);
    return true;
  } catch (err) {
    console.error("[MantEmpleados] Error cargando", catalogo.ruta, "status:", err.status, "mensaje:", err.mensaje);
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

async function cargarCatalogos() {
  if (catalogosCargados) return true;
  console.log("[MantEmpleados] Cargando catálogos...");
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

  tr.appendChild(celda(idEmp ?? indice + 1));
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
    '<button class="btn btn-outline-primary btn-sm" data-accion="editar" data-id="' + idEmp + '"><i class="bi bi-pencil"></i></button>' +
    (activo
      ? '<button class="btn btn-outline-primary btn-sm" data-accion="desactivar" data-id="' + idEmp + '" title="Desactivar"><i class="bi bi-toggle-on"></i></button>'
      : '<button class="btn btn-outline-secondary btn-sm" data-accion="activar" data-id="' + idEmp + '" title="Activar" disabled><i class="bi bi-toggle-off opacity-50"></i></button>') +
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

async function listarEmpleados() {
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    const empleados = await api("GET", "/api/empleados");
    if (!empleados || !empleados.length) {
      tbody.replaceChildren(filaMensaje("No hay empleados registrados."));
      return;
    }
    tbody.replaceChildren(...empleados.map(filaEmpleado));
  } catch (err) {
    if (!irALogin(err)) tbody.replaceChildren(filaMensaje(err.mensaje || "No se pudo cargar."));
  } finally {
    retirarSkeleton();
  }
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
  limpiarError();
  const payload = armarPayload();
  const errores = validar(payload);
  if (errores.length) { mostrarError(errores.join(" ")); return; }

  setBtnLoading(btnGuardar, true, "Guardando empleado...");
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
    await listarEmpleados();
  } catch (err) {
    if (!irALogin(err)) mostrarError(err.mensaje || "No se pudo guardar el empleado.");
  } finally {
    setBtnLoading(btnGuardar, false);
  }
}

async function desactivarEmpleado(idEmp) {
  if (!window.confirm("¿Desactivar al empleado #" + idEmp + "?")) return;
  try {
    if (!tieneCsrf()) await obtenerSesionRemota();
    await api("DELETE", "/api/empleados/" + idEmp);
    await listarEmpleados();
  } catch (err) {
    if (!irALogin(err)) alert(err.mensaje || "No se pudo desactivar el empleado.");
  }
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

function cargarDatosEdicion(emp) {
  console.log("[MantEmpleados] Cargando datos de edición:", emp);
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
}

modal.addEventListener("show.bs.modal", async () => {
  console.log("[MantEmpleados] Modal show.bs.modal, editando:", editando);
  limpiarError();
  await cargarCatalogos();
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
  }
});

modal.addEventListener("hidden.bs.modal", () => {
  editando = null;
  form.reset();
  limpiarError();
  titulo.textContent = "Nuevo Empleado";
  catalogosCargados = false;
});

btnGuardar.addEventListener("click", function(e) {
  if (!puede("MAN_EMPLEADO")) {
    e.preventDefault();
    e.stopPropagation();
    mostrarError("No tiene permiso para crear o editar empleados.");
    return;
  }
  guardarEmpleado();
});

tbody.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;
  const id = boton.dataset.id;
  if (boton.dataset.accion === "editar") {
    if (!puede("MAN_EMPLEADO")) {
      alert("No tiene permiso para editar empleados.");
      return;
    }
    editando = id;
    const modalInstance = bootstrap.Modal.getOrCreateInstance(modal);
    modalInstance.show();
  } else if (boton.dataset.accion === "desactivar") {
    if (!puede("MAN_EMPLEADO")) {
      alert("No tiene permiso para desactivar empleados.");
      return;
    }
    desactivarEmpleado(id);
  }
});

obtenerSesion().then(() => {
  listarEmpleados();

  if (btnNuevoEmpleado && !puede("MAN_EMPLEADO")) {
    btnNuevoEmpleado.style.display = "none";
  }
});
