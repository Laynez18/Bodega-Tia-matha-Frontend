import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { confirmar, toast, skeleton, estadoInterfaz, estadoDesdeError,
  mostrarErroresFormulario, limpiarValidacion, conBotonCargando } from "../assets/componentes-ui.js";

let recargarVista = async () => {};
export function listarRoles() {
  return recargarVista();
}

function iniciarRoles() {
const tbody = document.getElementById("tbody-roles");
if (!tbody || tbody.dataset.uiInicializado) return;
tbody.dataset.uiInicializado = "true";
const modal = document.getElementById("modalNuevoRol");
const form = modal.querySelector("form");
const btnGuardar = modal.querySelector(".modal-footer .btn-primary");
const titulo = document.getElementById("modalNuevoRolLabel");
const inputNombre = document.getElementById("rol-nombre");
const inputDescripcion = document.getElementById("rol-descripcion");
const selectNivel = document.getElementById("rol-nivel");

const alerta = document.createElement("div");
alerta.className = "alert alert-danger d-none";
form.prepend(alerta);

let roles = [];
let editando = null;

function mostrarError(mensaje) {
  alerta.textContent = mensaje;
  alerta.classList.remove("d-none");
}

function limpiarError() {
  limpiarValidacion(form);
  alerta.textContent = "";
  alerta.classList.add("d-none");
}

function irALogin(err) {
  if (err.status === 401) {
    window.location.href = "../login/login.html";
    return true;
  }
  return false;
}

const TEXTO_NIVEL = { 1: "Superior", 2: "Operativo", 3: "Restringido" };

function celda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

function celdaNivel(nivel) {
  const td = document.createElement("td");
  if (nivel === null || nivel === undefined) {
    return td;
  }
  const contenedor = document.createElement("div");
  contenedor.className = "d-flex flex-column gap-1";

  const badge = document.createElement("span");
  badge.className =
    "badge align-self-start " +
    (nivel === 1 ? "text-bg-primary" : "text-bg-secondary");
  badge.textContent = "Nivel " + nivel;

  const detalle = document.createElement("small");
  detalle.className = "text-muted";
  detalle.textContent = TEXTO_NIVEL[nivel] || "";

  contenedor.append(badge, detalle);
  td.appendChild(contenedor);
  return td;
}

function celdaAcciones(rol, activo) {
  const td = document.createElement("td");
  td.innerHTML =
    '<div class="d-flex gap-1">' +
    '<button class="btn btn-sm btn-outline-primary" title="Editar" data-accion="editar"><i class="bi bi-pencil"></i></button>' +
    (activo
      ? '<button class="btn btn-sm btn-outline-primary" title="Desactivar" data-accion="estado"><i class="bi bi-toggle-on"></i></button>'
      : '<button class="btn btn-sm btn-outline-secondary" title="Activar" data-accion="estado"><i class="bi bi-toggle-off opacity-50"></i></button>') +
    "</div>";
  td.querySelectorAll("button").forEach((b) => {
    b.dataset.id = rol.idRol;
  });
  return td;
}

function filaRol(rol) {
  const activo = rol.estado !== false && rol.estado !== "0";
  const tr = document.createElement("tr");
  if (!activo) {
    tr.classList.add("text-muted", "opacity-75");
  }
  const tdNombre = celda(rol.nRol);
  if (!activo) {
    const insignia = document.createElement("span");
    insignia.className = "badge text-bg-secondary ms-2";
    insignia.textContent = "Inactivo";
    tdNombre.appendChild(insignia);
  }
  tr.append(
    celda(rol.idRol),
    tdNombre,
    celda(rol.descripcion || ""),
    celdaNivel(rol.nivel),
    celdaAcciones(rol, activo),
  );
  return tr;
}

async function listarRoles() {
  const mostrarEstado = nodo => {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.append(nodo);
    tr.append(td);
    tbody.replaceChildren(tr);
  };
  mostrarEstado(skeleton("tabla", { columnas: 5 }));
  try {
    roles = (await api("GET", "/api/roles", undefined, { fresco: true })) || [];
    if (!roles.length) {
      mostrarEstado(estadoInterfaz("vacio", { mensaje: "No hay roles registrados." }));
      return;
    }
    tbody.replaceChildren(...roles.map(filaRol));
  } catch (err) {
    if (!irALogin(err)) {
      mostrarEstado(estadoDesdeError(err, { reintentar: listarRoles }));
    }
  }
}

function prepararModo() {
  limpiarError();
  titulo.textContent = editando ? "Editar Rol" : "Nuevo Rol";
  if (editando) {
    inputNombre.value = editando.nRol || "";
    inputDescripcion.value = editando.descripcion || "";
    selectNivel.value = editando.nivel;
  } else {
    selectNivel.value = "2";
  }
}

async function guardarRol() {
  if (btnGuardar.disabled) return;
  limpiarError();
  const payload = {
    nRol: inputNombre.value.trim(),
    descripcion: inputDescripcion.value.trim(),
    nivel: Number(selectNivel.value),
  };
  const errores = {};
  if (!payload.nRol || payload.nRol.length > 50) {
    errores["rol-nombre"] = "El nombre es obligatorio (máximo 50 caracteres).";
  }
  if (payload.descripcion.length > 100) {
    errores["rol-descripcion"] = "La descripción admite máximo 100 caracteres.";
  }
  if (![1, 2, 3].includes(payload.nivel)) {
    errores["rol-nivel"] = "El nivel debe ser 1, 2 o 3.";
  }
  if (Object.keys(errores).length) {
    mostrarErroresFormulario(form, errores);
    return;
  }

  await conBotonCargando(btnGuardar, async () => {
    try {
      if (!tieneCsrf()) {
        await obtenerSesionRemota();
      }
      if (editando) {
        await api("PUT", "/api/roles/" + editando.idRol, payload);
      } else {
        await api("POST", "/api/roles", payload);
      }
      bootstrap.Modal.getInstance(modal).hide();
      toast("Rol guardado correctamente.", { tipo: "exito" });
      await listarRoles();
    } catch (err) {
      if (!irALogin(err)) {
        if (err.errores) mostrarErroresFormulario(form, err.errores, {
          campos: { nRol: "rol-nombre", descripcion: "rol-descripcion", nivel: "rol-nivel" },
        });
        mostrarError(err.mensaje || "No se pudo guardar el rol.");
      }
    }
  }, "Guardando…");
}

async function cambiarEstado(rol, boton) {
  await conBotonCargando(boton, async () => {
    const activo = rol.estado !== false && rol.estado !== "0";
    const accion = activo ? "desactivar" : "reactivar";
    try {
      if (!await confirmar({ mensaje: `¿Desea ${accion} el rol "${rol.nRol}"?`, sensible: activo })) {
        return;
      }
      if (!tieneCsrf()) {
        await obtenerSesionRemota();
      }
      await api("PATCH", `/api/roles/${rol.idRol}/estado`, {
        estado: activo ? "0" : "1",
      });
      await listarRoles();
    } catch (err) {
      if (!irALogin(err)) {
        toast(err.mensaje || `No se pudo ${accion} el rol.`, { tipo: "error" });
      }
    }
  });
}

modal.addEventListener("show.bs.modal", prepararModo);
modal.addEventListener("hidden.bs.modal", () => {
  editando = null;
  limpiarError();
  form.reset();
});
btnGuardar.addEventListener("click", guardarRol);
form.addEventListener("submit", e => {
  e.preventDefault();
  guardarRol();
});

tbody.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) {
    return;
  }
  const rol = roles.find((r) => String(r.idRol) === boton.dataset.id);
  if (!rol) {
    return;
  }
  if (boton.dataset.accion === "editar") {
    editando = rol;
    bootstrap.Modal.getOrCreateInstance(modal).show();
  } else {
    cambiarEstado(rol, boton);
  }
});

recargarVista = listarRoles;
listarRoles();
}

iniciarRoles();
window.addEventListener("navegacion-persistente-cambio", iniciarRoles);
