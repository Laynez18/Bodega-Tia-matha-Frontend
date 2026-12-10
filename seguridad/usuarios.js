import { api, tieneCsrf, puede, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { mostrarSkeletonTabla } from "../assets/componentes-ui.js";

const modal = document.getElementById("modalNuevoUsuario");
const form = modal.querySelector("form");
const btnGuardar = modal.querySelector(".modal-footer .btn-primary");
const tbody = document.getElementById("tbody-usuarios");
const selectTipo = document.getElementById("usuario-tipo");
const selectEmpleado = document.getElementById("usuario-empleado");
const contenedorRoles = document.getElementById("usuario-roles");

const alerta = document.createElement("div");
alerta.className = "alert alert-danger d-none";
form.prepend(alerta);

function leer(obj, claves) {
  if (!obj) {
    return undefined;
  }
  const clave = claves.find((c) => obj[c] !== undefined && obj[c] !== null);
  return clave === undefined ? undefined : obj[clave];
}

// Acepta texto o un objeto anidado ({ nRol: "..." }).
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
  if (err.status === 401) {
    window.location.href = "../login/login.html";
    return true;
  }
  return false;
}

function nombreEmpleado(e) {
  const persona = e.persona || e;
  return (
    leer(e, ["nombreCompleto"]) ||
    [
      leer(persona, ["nombre"]),
      leer(persona, ["apPaterno"]),
      leer(persona, ["apMaterno"]),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

/* ---------- Listado ---------- */

function celda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

function badge(texto, clase) {
  const span = document.createElement("span");
  span.className = "badge " + clase;
  span.textContent = texto;
  return span;
}

function filaUsuario(u, indice) {
  const idUsuario = leer(u, ["idUsuario", "id"]);
  const tr = document.createElement("tr");
  const estado = leer(u, ["estado"]);
  const activo = estado !== "0" && estado !== false;
  if (!activo) {
    tr.classList.add("text-muted", "opacity-75");
  }
  tr.appendChild(celda(leer(u, ["idUsuario", "id"]) ?? indice + 1));
  tr.appendChild(celda(aTexto(leer(u, ["logeo"]))));

  const empleado = leer(u, ["empleado"]);
  tr.appendChild(
    celda(
      leer(u, ["nombreEmpleado"]) ||
        (empleado && typeof empleado === "object"
          ? nombreEmpleado(empleado)
          : aTexto(empleado)),
    ),
  );

  const tdRoles = document.createElement("td");
  (leer(u, ["roles"]) || []).forEach((rol) => {
    tdRoles.appendChild(badge(aTexto(rol), "text-bg-info me-1"));
  });
  tr.appendChild(tdRoles);

  const tdEstado = document.createElement("td");
  tdEstado.appendChild(
    badge(
      activo ? "Activo" : "Inactivo",
      activo ? "text-bg-success" : "text-bg-secondary",
    ),
  );
  tr.appendChild(tdEstado);

  const fecha = leer(u, ["fecCre"]);
  tr.appendChild(
    celda(fecha ? new Date(fecha).toLocaleDateString("es-PE") : ""),
  );

  const tdAcciones = document.createElement("td");
  tdAcciones.innerHTML =
    '<div class="d-flex gap-1">' +
    (activo
      ? '<button class="btn btn-sm btn-outline-primary" title="Editar" data-accion="editar"><i class="bi bi-pencil"></i></button>' +
        '<button class="btn btn-sm btn-outline-primary" title="Desactivar" data-accion="desactivar"><i class="bi bi-toggle-on"></i></button>'
      : '<button class="btn btn-sm btn-outline-secondary" title="Activar" data-accion="activar"><i class="bi bi-toggle-off"></i></button>') +
    '<button class="btn btn-sm btn-outline-secondary" title="Restablecer contraseña" data-accion="clave"><i class="bi bi-key"></i></button>' +
    "</div>";
  tdAcciones.querySelectorAll("button").forEach((b) => {
    b.dataset.id = idUsuario;
  });
  tr.appendChild(tdAcciones);
  return tr;
}

function filaMensaje(texto) {
  const tr = document.createElement("tr");
  const td = celda(texto);
  td.colSpan = 7;
  td.className = "text-center text-muted";
  tr.appendChild(td);
  return tr;
}

let usuarios = [];
let editando = null;
let restableciendo = false;
let revisionBusqueda = 0;
let permisosSesion = [];
// El backend deja de listar los desactivados; se conservan hasta recargar la página.
const desactivados = [];

async function listarUsuarios() {
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    usuarios = (await api("GET", "/api/usuarios", undefined, { fresco: true })) || [];
    const idDe = (x) => leer(x, ["idUsuario", "id"]);
    const vigentes = new Set(usuarios.map(idDe));
    const visibles = [
      ...usuarios,
      ...desactivados.filter((d) => !vigentes.has(idDe(d))),
    ].sort((a, b) => idDe(a) - idDe(b));
    if (!visibles.length) {
      tbody.replaceChildren(filaMensaje("No hay usuarios registrados."));
      return;
    }
    tbody.replaceChildren(...visibles.map(filaUsuario));
  } catch (err) {
    if (!irALogin(err)) {
      tbody.replaceChildren(filaMensaje(err.mensaje || "No se pudo cargar."));
    }
  } finally {
    retirarSkeleton();
  }
}

/* ---------- Catálogos del modal ---------- */

function llenarSelect(select, items, claveId, textoDe) {
  const placeholder = select.querySelector('option[value=""]');
  select.replaceChildren(placeholder);
  items.forEach((item) => {
    const opcion = document.createElement("option");
    opcion.value = leer(item, claveId);
    opcion.textContent = textoDe(item);
    select.appendChild(opcion);
  });
}

function llenarRoles(roles) {
  contenedorRoles.replaceChildren(
    ...roles.map((rol) => {
      const id = leer(rol, ["idRol", "id"]);
      const div = document.createElement("div");
      div.className = "form-check form-switch";

      const input = document.createElement("input");
      input.className = "form-check-input";
      input.type = "checkbox";
      input.role = "switch";
      input.id = "usuario-rol-" + id;
      input.value = id;
      input.disabled = !puede("SEG_ROL", permisosSesion) || rol.asignable === false;
      if (rol.asignable === false) div.title = "Su autorización o jerarquía no permite modificar esta asignación.";

      const label = document.createElement("label");
      label.className = "form-check-label";
      label.htmlFor = input.id;
      label.textContent = aTexto(leer(rol, ["nRol", "nombre"]));

      div.append(input, label);
      return div;
    }),
  );
}

// Solo se ofrecen empleados que todavía no tienen usuario (salvo el del usuario editado).
function idsEmpleadosConUsuario() {
  return new Set(
    usuarios
      .filter((u) => u !== editando)
      .map((u) => leer(u, ["idEmpleado"]) ?? leer(u.empleado, ["idEmpleado"]))
      .filter((id) => id !== undefined),
  );
}

async function cargarCatalogos() {
  try {
    const sesion = await obtenerSesionRemota({ forzar: true });
    permisosSesion = sesion.permisos || [];
    const [tipos, roles] = await Promise.all([
      api("GET", "/api/usuarios/tipos", undefined, { fresco: true }),
      api("GET", "/api/usuarios/roles", undefined, { fresco: true }),
    ]);
    llenarSelect(selectTipo, tipos || [], ["idTipoUsuario", "id"], (t) =>
      aTexto(leer(t, ["nTipoUsuario", "nombre"])),
    );
    llenarRoles(roles || []);
    await buscarEmpleados("");
    return true;
  } catch (err) {
    if (!irALogin(err)) {
      mostrarError(err.mensaje || "No se pudieron cargar los catálogos.");
    }
    return false;
  }
}

/* ---------- Alta ---------- */

function armarPayload() {
  const empleado = selectEmpleado.value;
  return {
    idTipoUsuario: Number(selectTipo.value),
    idEmpleado: empleado === "" ? null : Number(empleado),
    logeo: document.getElementById("usuario-logeo").value.trim(),
    clave: document.getElementById("usuario-clave").value,
    idsRol: Array.from(
      contenedorRoles.querySelectorAll("input:checked"),
      (input) => Number(input.value),
    ),
  };
}

function validar(payload, clave2) {
  const errores = [];
  if (!payload.logeo) {
    errores.push("El usuario es obligatorio.");
  }
  if (!selectTipo.value) {
    errores.push("El tipo de usuario es obligatorio.");
  }
  if (editando && !payload.clave) {
    // Se mantiene la contraseña actual.
    if (clave2) errores.push("Ingrese también la nueva contraseña.");
  } else if (payload.clave.length < 8 || payload.clave.length > 100) {
    errores.push("La contraseña debe tener entre 8 y 100 caracteres.");
  } else if (payload.clave !== clave2) {
    errores.push("Las contraseñas no coinciden.");
  }
  return errores;
}

async function guardarUsuario() {
  if (btnGuardar.disabled || !form.reportValidity()) return;
  limpiarError();
  const payload = armarPayload();
  const clave2 = document.getElementById("usuario-clave2").value;
  const errores = validar(payload, clave2);
  if (restableciendo) {
    errores.length = 0;
    if (payload.clave.length < 8 || payload.clave.length > 100 || payload.clave !== clave2)
      errores.push("Ingrese y confirme una contraseña nueva de 8 a 100 caracteres.");
  }
  if (errores.length) {
    mostrarError(errores.join(" "));
    return;
  }

  btnGuardar.disabled = true;
  try {
    if (!tieneCsrf()) {
      await obtenerSesionRemota();
    }
    if (restableciendo) {
      await api("PUT", `/api/usuarios/${editando.idUsuario}/clave`, { clave: payload.clave });
    } else if (editando) {
      if (!payload.clave) {
        delete payload.clave;
      }
      if (!puede("SEG_ROL", permisosSesion)) delete payload.idsRol;
      await api(
        "PUT",
        "/api/usuarios/" + leer(editando, ["idUsuario", "id"]),
        payload,
      );
    } else {
      if (!puede("SEG_ROL", permisosSesion)) delete payload.idsRol;
      await api("POST", "/api/usuarios", payload);
    }
    form.reset();
    bootstrap.Modal.getInstance(modal).hide();
    await listarUsuarios();
  } catch (err) {
    if (!irALogin(err)) {
      mostrarError(err.mensaje || "No se pudo guardar el usuario.");
    }
  } finally {
    btnGuardar.disabled = false;
  }
}

const titulo = document.getElementById("modalNuevoUsuarioLabel");
const inputClave = document.getElementById("usuario-clave");
const inputClave2 = document.getElementById("usuario-clave2");

function prepararModo() {
  const edicion = editando !== null;
  titulo.textContent = edicion ? "Editar Usuario" : "Nuevo Usuario";
  if (restableciendo) titulo.textContent = "Restablecer contraseña";
  inputClave.required = restableciendo || !edicion;
  inputClave2.required = restableciendo || !edicion;
  inputClave.value = ""; inputClave2.value = "";
  form.querySelectorAll(".row > div").forEach(campo => {
    campo.hidden = restableciendo && !campo.contains(inputClave) && !campo.contains(inputClave2);
    campo.querySelectorAll("input,select").forEach(el => {
      if (el !== inputClave && el !== inputClave2) el.disabled = restableciendo;
    });
  });
  inputClave.placeholder = restableciendo ? "Crear una contraseña nueva" : edicion
    ? "Dejar vacío para mantener la actual"
    : "Crear contraseña";
}

function cargarDatosEdicion() {
  document.getElementById("usuario-logeo").value =
    leer(editando, ["logeo"]) || "";
  selectTipo.value = leer(editando, ["idTipoUsuario"]) ?? "";
  selectEmpleado.value = leer(editando, ["idEmpleado"]) ?? "";
  const ids = new Set(
    (leer(editando, ["roles"]) || []).map((r) =>
      Number(leer(r, ["idRol", "id"])),
    ),
  );
  contenedorRoles.querySelectorAll("input").forEach((input) => {
    input.checked = ids.has(Number(input.value));
  });
}

modal.addEventListener("show.bs.modal", async () => {
  limpiarError();
  form.reset();
  prepararModo();
  btnGuardar.disabled = true;
  const ok = restableciendo || await cargarCatalogos();
  btnGuardar.disabled = !ok;
  if (restableciendo) return;
  if (ok && editando) {
    // El empleado actual puede no estar en la lista filtrada.
    const idEmp = leer(editando, ["idEmpleado"]);
    if (
      idEmp != null &&
      !selectEmpleado.querySelector(`option[value="${idEmp}"]`)
    ) {
      const op = document.createElement("option");
      op.value = idEmp;
      op.textContent =
        leer(editando, ["nombreEmpleado"]) || "Empleado " + idEmp;
      selectEmpleado.appendChild(op);
    }
    cargarDatosEdicion();
  }
});

modal.addEventListener("hidden.bs.modal", () => {
  revisionBusqueda++;
  clearTimeout(espera);
  editando = null;
  restableciendo = false;
  form.reset();
});

btnGuardar.addEventListener("click", guardarUsuario);

async function desactivarUsuario(u) {
  const nombre = leer(u, ["logeo"]);
  if (!window.confirm(`¿Desactivar al usuario "${nombre}"?`)) {
    return;
  }
  try {
    if (!tieneCsrf()) {
      await obtenerSesionRemota();
    }
    await api("DELETE", "/api/usuarios/" + leer(u, ["idUsuario", "id"]));
    desactivados.push({ ...u, estado: false });
    await listarUsuarios();
  } catch (err) {
    if (!irALogin(err)) {
      window.alert(err.mensaje || "No se pudo desactivar el usuario.");
    }
  }
}

tbody.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) {
    return;
  }
  const u = usuarios.find(
    (x) => String(leer(x, ["idUsuario", "id"])) === boton.dataset.id,
  );
  if (!u) {
    return;
  }
  if (boton.dataset.accion === "editar") {
    editando = u;
    bootstrap.Modal.getOrCreateInstance(modal).show();
  } else if (boton.dataset.accion === "clave") {
    editando = u; restableciendo = true;
    bootstrap.Modal.getOrCreateInstance(modal).show();
  } else if (boton.dataset.accion === "activar") {
    api("PATCH", `/api/usuarios/${u.idUsuario}/activacion`).then(listarUsuarios)
      .catch(err => { if (!irALogin(err)) window.alert(err.mensaje || "No se pudo activar."); });
  } else {
    desactivarUsuario(u);
  }
});

const buscador = document.createElement("input");
buscador.className = "form-control mb-2"; buscador.type = "search";
buscador.placeholder = "Buscar empleado por DNI o nombre"; buscador.autocomplete = "off";
buscador.setAttribute("aria-label","Buscar empleado por DNI o nombre");
selectEmpleado.before(buscador);
let espera;
buscador.addEventListener("input", () => {
  revisionBusqueda++;
  clearTimeout(espera);
  espera = setTimeout(() => buscarEmpleados(buscador.value).catch(err => mostrarError(err.mensaje || "No se pudieron buscar empleados.")),250);
});
async function buscarEmpleados(texto) {
  const revision = ++revisionBusqueda;
  const respuesta = await api("GET", `/api/empleados?estado=1&busqueda=${encodeURIComponent(texto)}&size=30`, undefined, { fresco: true });
  if (revision !== revisionBusqueda) return;
  const ocupados = idsEmpleadosConUsuario();
  llenarSelect(selectEmpleado,(respuesta.content || []).filter(e => !ocupados.has(e.idEmpleado)),
    ["idEmpleado"], e => `${e.persona.nDocumento} · ${nombreEmpleado(e)}`);
  if (editando?.idEmpleado != null) {
    if (![...selectEmpleado.options].some(o => o.value === String(editando.idEmpleado))) {
      const op = new Option(editando.nombreEmpleado,editando.idEmpleado); selectEmpleado.append(op);
    }
    selectEmpleado.value = String(editando.idEmpleado);
  }
}
function organizarFormulario() {
  form.autocomplete = "off";
  document.getElementById("usuario-logeo").autocomplete = "off";
  document.getElementById("usuario-logeo").maxLength = 30;
  [inputClave,inputClave2].forEach(el => { el.autocomplete = "new-password"; el.maxLength = 100; });
  const row = form.querySelector(".row");
  row.prepend(selectEmpleado.closest(".col-md-12"));
  const contenido = modal.querySelector(".modal-content");
  const cabecera = modal.querySelector(".modal-header"), cuerpo = modal.querySelector(".modal-body"), pie = modal.querySelector(".modal-footer");
  cuerpo.replaceChildren(...form.childNodes);
  contenido.replaceWith(form);
  form.className = "modal-content ui-modal-desplazable"; form.append(cabecera,cuerpo,pie);
  modal.querySelector(".modal-dialog").classList.add("modal-dialog-scrollable");
  form.addEventListener("submit", e => { e.preventDefault(); guardarUsuario(); });
}
organizarFormulario();
window.addEventListener("focus", async () => {
  if (!modal.classList.contains("show") || btnGuardar.disabled || restableciendo) return;
  const seleccionados = new Set([...contenedorRoles.querySelectorAll("input:checked")].map(i => i.value));
  try {
    const sesion = await obtenerSesionRemota({ forzar: true });
    permisosSesion = sesion.permisos || [];
    llenarRoles(await api("GET","/api/usuarios/roles",undefined,{fresco:true}));
    contenedorRoles.querySelectorAll("input").forEach(i => { i.checked=seleccionados.has(i.value); });
  } catch (err) { if (!irALogin(err)) mostrarError(err.mensaje || "No se pudieron actualizar los roles."); }
});
listarUsuarios();
