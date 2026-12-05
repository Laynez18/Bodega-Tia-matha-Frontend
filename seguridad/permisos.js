import { api, tieneCsrf, obtenerSesion } from "../login/login.js";
import { mostrarSkeletonTabla, toast, estadoDesdeError } from "../assets/componentes-ui.js";

const tabla = document.getElementById("tablaPermisos");
const btnGuardar = document.getElementById("btnGuardarPermisos");
const encabezado = tabla.tHead.rows[0];
const tbody = tabla.tBodies[0];
const panelSuperadmin = document.getElementById("seg-superadmin");
const formSuperadmin = document.getElementById("form-superadmin");
const selectUsuario = document.getElementById("superadmin-usuario");
const claveActor = document.getElementById("superadmin-clave");
const tablaSuperadmin = document.querySelector("#tabla-superadmin tbody");
const estadoSuperadmin = document.getElementById("estado-superadmin");
let sesion;
let cambiandoPrivilegio = false;

function celda(tag, texto, clase) {
  const el = document.createElement(tag);
  el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}
function errorVisible(error, contenedor, reintentar) {
  if (error.status === 401) { location.href = "../login/login.html"; return; }
  contenedor.replaceChildren(estadoDesdeError(error, { mensaje: error.mensaje || error.message, reintentar }));
}
function filaMensaje(texto, columnas) {
  const tr = document.createElement("tr");
  const td = celda("td", texto, "text-center text-muted");
  td.colSpan = columnas;
  tr.append(td);
  return tr;
}
function celdaSwitch(idRol, permiso) {
  const td = celda("td", "", "text-center");
  const contenedor = document.createElement("div");
  contenedor.className = "form-check form-switch d-inline-flex";
  const input = document.createElement("input");
  input.className = "form-check-input";
  input.type = "checkbox";
  input.role = "switch";
  input.checked = Boolean(permiso.concedidoPorRol[String(idRol)]);
  input.dataset.idRol = idRol;
  input.dataset.idPermiso = permiso.idPermiso;
  input.dataset.original = String(input.checked);
  input.setAttribute("aria-label", `${permiso.clave} · rol ${idRol}`);
  contenedor.append(input);
  td.append(contenedor);
  return td;
}
function pintar(matriz) {
  const roles = matriz.roles || [];
  const columnas = roles.length + 1;
  encabezado.replaceChildren(celda("th", "Permiso / Rol"),
    ...roles.map(rol => celda("th", rol.nRol, "text-center")));
  const filas = [];
  (matriz.modulos || []).forEach(modulo => {
    const tr = celda("tr", "", "table-secondary");
    const td = celda("td", modulo.nModulo);
    td.colSpan = columnas;
    tr.append(td);
    filas.push(tr);
    (modulo.permisos || []).forEach(permiso => {
      const fila = document.createElement("tr");
      const descripcion = document.createElement("td");
      const clave = celda("span", permiso.clave, "text-muted small");
      descripcion.append(clave, ` ${permiso.nPermiso}`);
      fila.append(descripcion, ...roles.map(rol => celdaSwitch(rol.idRol, permiso)));
      filas.push(fila);
    });
  });
  tbody.replaceChildren(...(filas.length ? filas : [filaMensaje("No hay permisos.", columnas)]));
}
export async function cargarMatriz() {
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  if (btnGuardar) btnGuardar.disabled = true;
  try {
    pintar(await api("GET", "/api/permisos/matriz", undefined, { fresco: true }));
  } catch (error) {
    if (error.status === 401) { location.href = "../login/login.html"; return; }
    tbody.replaceChildren(filaMensaje(error.mensaje || "No se pudo cargar.", encabezado.cells.length));
  } finally {
    retirarSkeleton();
    if (btnGuardar) btnGuardar.disabled = false;
  }
}
async function guardarMatriz() {
  if (btnGuardar.disabled) return;
  const cambios = [];
  tbody.querySelectorAll("input[data-original]").forEach(input => {
    const concedido = input.checked;
    if (String(concedido) !== input.dataset.original) {
      cambios.push({ idRol: Number(input.dataset.idRol), idPermiso: Number(input.dataset.idPermiso), concedido });
    }
  });
  if (!cambios.length) { toast("No hay cambios por guardar."); return; }
  btnGuardar.disabled = true;
  tbody.querySelectorAll("input").forEach(input => { input.disabled = true; });
  try {
    if (!tieneCsrf()) await obtenerSesion({ forzar: true });
    await api("PUT", "/api/permisos/matriz", { cambios });
    toast("Permisos guardados correctamente.", { tipo: "exito" });
    await cargarMatriz();
  } catch (error) {
    if (error.status === 401) { location.href = "../login/login.html"; return; }
    toast(error.mensaje || "No se pudo guardar; la matriz no se recarga para no perder tus cambios.", { tipo: "error" });
  } finally {
    tbody.querySelectorAll("input").forEach(input => { input.disabled = false; });
    btnGuardar.disabled = false;
  }
}
async function cargarSuperadministradores() {
  if (!sesion?.superadministrador || !sesion.permisos?.includes("*")) return;
  try {
    const [usuarios, privilegios] = await Promise.all([
      api("GET", "/api/usuarios", undefined, { fresco: true }),
      api("GET", "/api/superadministradores", undefined, { fresco: true }),
    ]);
    const activos = new Set(privilegios.filter(p => p.activo).map(p => p.idUsuario));
    selectUsuario.replaceChildren();
    usuarios.filter(u => !activos.has(u.idUsuario) && u.idUsuario !== sesion.idUsuario).forEach(usuario => {
      const opcion = celda("option", usuario.logeo);
      opcion.value = usuario.idUsuario;
      selectUsuario.append(opcion);
    });
    document.getElementById("btn-conceder-superadmin").disabled = !selectUsuario.options.length;
    const filas = privilegios.map(privilegio => {
      const tr = document.createElement("tr");
      tr.append(celda("td", privilegio.logeo), celda("td", privilegio.activo ? "Activo" : "Revocado"));
      const acciones = document.createElement("td");
      if (privilegio.activo && privilegio.idUsuario !== sesion.idUsuario) {
        const boton = celda("button", "Revocar", "btn btn-outline-primary btn-sm");
        boton.type = "button";
        boton.addEventListener("click", () => revocarPrivilegio(privilegio));
        acciones.append(boton);
      }
      tr.append(acciones);
      return tr;
    });
    tablaSuperadmin.replaceChildren(...(filas.length ? filas : [filaMensaje("Sin designaciones.", 3)]));
    estadoSuperadmin.replaceChildren();
  } catch (error) {
    errorVisible(error, estadoSuperadmin, cargarSuperadministradores);
  }
}
async function cambiarPrivilegio(metodo, ruta, idUsuario) {
  if (cambiandoPrivilegio) return;
  if (!claveActor.value) { toast("Confirma tu contraseña actual.", { tipo: "error" }); return; }
  cambiandoPrivilegio = true;
  const botones = panelSuperadmin.querySelectorAll("button,input,select");
  botones.forEach(el => { el.disabled = true; });
  try {
    if (!tieneCsrf()) await obtenerSesion({ forzar: true });
    await api(metodo, ruta, { idUsuario, claveActual: claveActor.value });
    toast("Privilegio actualizado; la revocación se aplica en la siguiente solicitud del afectado.", { tipo: "exito" });
    await cargarSuperadministradores();
  } catch (error) {
    errorVisible(error, estadoSuperadmin);
  } finally {
    claveActor.value = "";
    cambiandoPrivilegio = false;
    botones.forEach(el => { el.disabled = false; });
    document.getElementById("btn-conceder-superadmin").disabled = !selectUsuario.options.length;
  }
}
function revocarPrivilegio(privilegio) {
  if (!window.confirm(`¿Revocar el privilegio de ${privilegio.logeo}?`)) return;
  cambiarPrivilegio("PUT", `/api/superadministradores/${encodeURIComponent(privilegio.idUsuario)}/revocacion`, privilegio.idUsuario);
}
formSuperadmin.addEventListener("submit", event => {
  event.preventDefault();
  if (!formSuperadmin.reportValidity()) return;
  cambiarPrivilegio("POST", "/api/superadministradores", Number(selectUsuario.value));
});
btnGuardar?.addEventListener("click", guardarMatriz);
async function iniciar() {
  try {
    sesion = await obtenerSesion();
    panelSuperadmin.hidden = !(sesion.superadministrador && sesion.permisos?.includes("*"));
    await Promise.all([cargarMatriz(), panelSuperadmin.hidden ? Promise.resolve() : cargarSuperadministradores()]);
  } catch (error) {
    if (error.status === 401) location.href = "../login/login.html";
    else toast(error.mensaje || "No se pudo iniciar Seguridad.", { tipo: "error" });
  }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true });
else iniciar();
