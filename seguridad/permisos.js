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
let matrizActual;
let rolSeleccionado = "";
const selectorRol = document.createElement("select");
selectorRol.className = "form-select mb-3"; selectorRol.setAttribute("aria-label","Rol a configurar");
tabla.parentElement.before(selectorRol);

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
const recursos = {
  producto:["Inventario","Productos"], categoria:["Inventario","Categorías"],
  subcategoria:["Inventario","Subcategorías"], marca:["Inventario","Marcas"],
  unidad:["Inventario","Unidades"], presentacion:["Inventario","Presentaciones"],
  "presentacion-producto":["Inventario","Presentaciones heredadas"], inventario:["Inventario","Inventarios heredados"],
  lote:["Inventario","Lotes"], proveedor:["Compras","Proveedores"], compra:["Compras","Compras heredadas"],
  venta:["Ventas","Ventas heredadas"], cliente:["Ventas","Clientes"], persona:["Seguridad","Personas"],
  caja:["Caja","Cajas físicas"], "tipo-usuario":["Seguridad","Tipos de usuario"],
  "concepto-caja":["Caja","Conceptos"], "metodo-pago":["Caja","Métodos de pago"],
  almacen:["Inventario","Almacenes"], departamento:["Catálogos","Departamentos"],
  provincia:["Catálogos","Provincias"], distrito:["Catálogos","Distritos"],
  "tipo-movimiento":["Caja","Tipos de movimiento"], "tipo-movimiento-inv":["Inventario","Tipos de movimiento"],
  "tipo-movimiento-caja":["Caja","Tipos de movimiento"], "unidad-medida":["Inventario","Unidades heredadas"],
  empresa:["Catálogos","Empresas"], orden:["Compras","Órdenes de compra"],
};
const especiales = {
  SEG_USUARIO:["Seguridad","Usuarios y empleados"], SEG_ROL:["Seguridad","Administrar roles y permisos"],
  SEG_AUDITORIA:["Auditoría","Consultar registros"], CAJ_APERTURAR:["Caja","Apertura y consulta de turno"],
  CAJ_CERRAR:["Caja","Cierre de turno"], CAJ_MOVIMIENTO:["Caja","Movimientos de caja"],
  "cuenta-cobrar:generar":["Créditos","Autorizar crédito / venta a cuenta"],
  "cuenta-cobrar:ver":["Créditos","Consultar cuentas"], "pago-cuenta:registrar":["Créditos","Registrar abonos"],
  "pago-cuenta:ver":["Créditos","Consultar abonos"], "inv:costo:ver":["Inventario","Consultar costos"],
  "inv:precio:modificar":["Inventario","Modificar precios"], "inv:inicial:registrar":["Inventario","Existencias iniciales"],
  "inv:ajuste:registrar":["Inventario","Ajustar existencias"], "inv:exportar":["Inventario","Exportar"],
  "inv:clasificacion:gestionar":["Inventario","Administrar clasificación"],
  "inv:unidad:gestionar":["Inventario","Administrar unidades"],
  "inv:presentacion:gestionar":["Inventario","Administrar presentaciones"],
  "inv:producto:estado":["Inventario","Activar / desactivar productos"],
  "com:orden:recibir":["Compras","Recibir órdenes"],"com:orden:cancelar":["Compras","Cancelar órdenes"],
  "com:documento:gestionar":["Compras","Gestionar comprobantes de compra"],
  "com:proveedor:gestionar":["Compras","Administrar proveedores y asociaciones"],
  "com:exportar":["Compras","Exportar compras"],
  MAN_EMPLEADO:["Seguridad","Acceso heredado a empleados"],MAN_CLIENTE:["Ventas","Acceso heredado a clientes"],
  MAN_PROVEEDOR:["Compras","Acceso heredado a proveedores"],MAN_PRODUCTO:["Inventario","Acceso heredado a productos"],
  MAN_CATEGORIA:["Inventario","Acceso heredado a categorías"],
  VEN_REGISTRAR:["Ventas","Acceso a registro de ventas"],COM_REGISTRAR:["Compras","Acceso heredado a compras"],
  CRE_REGISTRAR:["Créditos","Acceso heredado a cuentas"],CRE_COBRAR:["Créditos","Acceso heredado a cobros"],
  INV_STOCK:["Inventario","Acceso heredado a existencias"],INV_KARDEX:["Inventario","Acceso heredado a Kardex"],
};
const operaciones = {ver:"Ver",crear:"Crear",editar:"Editar",eliminar:"Eliminar"};
function clasificar(p, modulo) {
  if (especiales[p.clave]) return {modulo:especiales[p.clave][0],nombre:especiales[p.clave][1],especial:true};
  const partes = p.clave.split(":");
  const recurso = ["inv","com"].includes(partes[0]) ? partes[1] : partes[0];
  const op = partes.at(-1);
  if (recursos[recurso] && operaciones[op]) return {
    modulo:recursos[recurso][0], nombre:recursos[recurso][1] + (partes[0] !== "inv" && recurso === "producto" ? " (compatibilidad)" : ""),op:operaciones[op],
  };
  const nombres = {ver:"Consultar",registrar:"Registrar",recibir:"Recibir órdenes",cancelar:"Cancelar órdenes",emitir:"Emitir comprobantes",
    crear:"Registrar",editar:"Editar",estado:"Activar / desactivar",exportar:"Exportar",gestionar:"Administrar"};
  const m = partes[0] === "com" ? "Compras" : /boleta|factura/.test(recurso) ? "Ventas" :
    p.clave.startsWith("REP_") ? "Reportes" : /mantenimiento/i.test(modulo) ? "Compatibilidad" : modulo;
  return {modulo:m,nombre: partes.length>1 ? `${nombres[op] || op} · ${partes.slice(0,-1).join(" ")}` : p.nPermiso || p.clave,especial:true};
}
function pintar(matriz) {
  matrizActual = matriz;
  const roles = matriz.roles || [];
  if (!roles.some(r => String(r.idRol) === rolSeleccionado)) rolSeleccionado = roles.length ? String(roles[0].idRol) : "";
  selectorRol.replaceChildren(...roles.map(r => new Option(r.nRol,r.idRol)));
  selectorRol.value = rolSeleccionado;
  encabezado.replaceChildren(...["Funcionalidad","Todos","Ver","Crear","Editar","Eliminar"].map(t => celda("th",t)));
  const grupos = new Map();
  for (const m of matriz.modulos || []) for (const p of m.permisos || []) {
    const info = clasificar(p,m.nModulo);
    const key = info.modulo+"|"+info.nombre;
    if (!grupos.has(key)) grupos.set(key,{...info,permisos:[]});
    grupos.get(key).permisos.push({...p,op:info.op});
  }
  const filas = [];
  let anterior;
  for (const g of [...grupos.values()].sort((a,b) => a.modulo.localeCompare(b.modulo)||a.nombre.localeCompare(b.nombre))) {
    if (anterior !== g.modulo) {
      const tr = document.createElement("tr"), td = celda("th",g.modulo,"table-secondary"); td.colSpan=6; tr.append(td); filas.push(tr); anterior=g.modulo;
    }
    const tr = document.createElement("tr"); tr.append(celda("td",g.nombre));
    const general = document.createElement("input"); general.type="checkbox"; general.className="form-check-input";
    general.setAttribute("aria-label",`Todos: ${g.nombre}`);
    const tdTodos = document.createElement("td"); tdTodos.append(general); tr.append(tdTodos);
    const inputs = [];
    const agregar = p => {
      const td = celdaSwitch(rolSeleccionado,p), input=td.querySelector("input");
      input.title=p.clave; input.setAttribute("aria-label",`${g.nombre}: ${p.op || p.nPermiso}`);
      inputs.push(input); return td;
    };
    if (g.especial) {
      const td=document.createElement("td"); td.colSpan=4;
      for (const p of g.permisos) { const c=agregar(p); const label=document.createElement("label"); label.className="d-flex gap-2 align-items-center"; label.append(c.firstChild,document.createTextNode(g.nombre)); label.title=p.clave; td.append(label); }
      tr.append(td);
    } else for (const op of ["Ver","Crear","Editar","Eliminar"]) {
      const ps=g.permisos.filter(p => p.op===op);
      const td=document.createElement("td");
      if (!ps.length) td.textContent="—";
      for (const p of ps) td.append(...agregar(p).childNodes);
      tr.append(td);
    }
    const actualizar = () => { const n=inputs.filter(i => i.checked).length; general.checked=n===inputs.length && n>0; general.indeterminate=n>0 && n<inputs.length; };
    general.addEventListener("change",() => { inputs.forEach(i => {i.checked=general.checked;}); actualizar(); });
    inputs.forEach(i => i.addEventListener("change",actualizar)); actualizar(); filas.push(tr);
  }
  tbody.replaceChildren(...(filas.length ? filas : [filaMensaje("No hay permisos.",6)]));
}
selectorRol.addEventListener("change",() => {
  const pendiente=[...tbody.querySelectorAll("input[data-original]")].some(i => String(i.checked)!==i.dataset.original);
  if (pendiente && !window.confirm("¿Descartar los cambios sin guardar del rol anterior?")) {selectorRol.value=rolSeleccionado;return;}
  rolSeleccionado=selectorRol.value; pintar(matrizActual);
});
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
  selectorRol.disabled = true;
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
    selectorRol.disabled = false;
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
    usuarios.filter(u => u.estado !== "0" && !activos.has(u.idUsuario) && u.idUsuario !== sesion.idUsuario).forEach(usuario => {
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
window.addEventListener("focus", () => {
  if (!matrizActual || btnGuardar.disabled || cambiandoPrivilegio) return;
  if ([...tbody.querySelectorAll("input[data-original]")].some(i => String(i.checked)!==i.dataset.original)) return;
  cargarMatriz();
});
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
