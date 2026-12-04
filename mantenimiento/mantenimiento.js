import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { mostrarSkeletonTabla } from "../assets/componentes-ui.js";

const tabMantenimiento = document.getElementById("tabMantenimiento");
let permisosSesion = [];

function puede(permiso) {
  return permisosSesion.includes(permiso) || permisosSesion.includes("*");
}

async function obtenerSesion() {
  try {
    const sesion = await obtenerSesionRemota();
    permisosSesion = sesion.permisos || [];
  } catch (e) { permisosSesion = []; }
}

function fm(n) { return "S/ " + (n || 0).toFixed(2); }

function celdaTexto(texto) {
  const td = document.createElement("td");
  td.textContent = texto === null || texto === undefined ? "" : texto;
  return td;
}

function filaVacia(tablaId, columnas, mensaje) {
  const tbody = document.querySelector("#" + tablaId + " tbody");
  if (!tbody) return;
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = columnas;
  td.className = "text-center text-muted";
  td.textContent = mensaje;
  tr.appendChild(td);
  tbody.innerHTML = "";
  tbody.appendChild(tr);
}

/* ============ PRODUCTOS ============ */
async function cargarProductos() {
  const tbody = document.getElementById("tbody-productos");
  if (!tbody) return;
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    const productos = (await api("GET", "/api/productos")) || [];
    tbody.innerHTML = "";
    if (!productos.length) {
      filaVacia("productos", 8, "No hay productos registrados.");
      return;
    }
    productos.forEach((p, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(p.codigoBarras || ""));
      tr.appendChild(celdaTexto(p.nombre || ""));
      tr.appendChild(celdaTexto(p.categoria || p.idCategoriaProducto || ""));
      tr.appendChild(celdaTexto(fm(p.precioVenta || p.pVenta || 0)));
      tr.appendChild(celdaTexto((p.stockActual || 0) <= (p.stockMinimo || 0) ? "Bajo stock" : "Óptimo"));
      tr.appendChild(celdaTexto(p.estado !== "0" ? "Activo" : "Inactivo"));
      const tdAcciones = document.createElement("td");
      tdAcciones.className = "d-flex gap-1";
      tdAcciones.innerHTML =
        (puede("MAN_PRODUCTO")
          ? '<button class="btn btn-outline-primary btn-sm" data-accion="editar" data-id="' + (p.idProducto || p.id) + '"><i class="bi bi-pencil"></i></button>'
          : "") +
        (puede("MAN_PRODUCTO")
          ? '<button class="btn btn-outline-danger btn-sm" data-accion="desactivar" data-id="' + (p.idProducto || p.id) + '"><i class="bi bi-trash"></i></button>'
          : "");
      tr.appendChild(tdAcciones);
      tbody.appendChild(tr);
    });
  } catch (err) {
    tbody.innerHTML = "<tr><td colspan='8' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
  } finally {
    retirarSkeleton();
  }
}

/* ============ CLIENTES ============ */
async function cargarClientes() {
  const tbody = document.getElementById("tbody-clientes");
  if (!tbody) return;
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    const clientes = (await api("GET", "/api/clientes")) || [];
    tbody.innerHTML = "";
    if (!clientes.length) {
      filaVacia("clientes", 7, "No hay clientes registrados.");
      return;
    }
    clientes.forEach((c, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(c.nDocumento || c.numeroDocumento || ""));
      tr.appendChild(celdaTexto(c.nombrePersona || c.nombre || ""));
      tr.appendChild(celdaTexto(c.celular || ""));
      tr.appendChild(celdaTexto(c.direccion || ""));
      tr.appendChild(celdaTexto(c.estado !== "0" ? "Activo" : "Inactivo"));
      const tdAcciones = document.createElement("td");
      tdAcciones.className = "d-flex gap-1";
      tdAcciones.innerHTML =
        (puede("MAN_CLIENTE")
          ? '<button class="btn btn-outline-primary btn-sm" data-accion="editar" data-id="' + (c.idCliente || c.id) + '"><i class="bi bi-pencil"></i></button>'
          : "") +
        (puede("MAN_CLIENTE")
          ? '<button class="btn btn-outline-danger btn-sm" data-accion="desactivar" data-id="' + (c.idCliente || c.id) + '"><i class="bi bi-trash"></i></button>'
          : "");
      tr.appendChild(tdAcciones);
      tbody.appendChild(tr);
    });
  } catch (err) {
    tbody.innerHTML = "<tr><td colspan='7' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
  } finally {
    retirarSkeleton();
  }
}

/* ============ PROVEEDORES ============ */
async function cargarProveedores() {
  const tbody = document.getElementById("tbody-proveedores");
  if (!tbody) return;
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    const proveedores = (await api("GET", "/api/proveedores")) || [];
    tbody.innerHTML = "";
    if (!proveedores.length) {
      filaVacia("proveedores", 8, "No hay proveedores registrados.");
      return;
    }
    proveedores.forEach((p, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(p.nDocumento || p.numeroDocumento || ""));
      tr.appendChild(celdaTexto(p.razonSocial || p.nombrePersona || ""));
      tr.appendChild(celdaTexto(p.contacto || ""));
      tr.appendChild(celdaTexto(p.telefonoContacto || p.telefono || ""));
      tr.appendChild(celdaTexto(p.emailContacto || p.email || ""));
      tr.appendChild(celdaTexto(p.estado !== "0" ? "Activo" : "Inactivo"));
      const tdAcciones = document.createElement("td");
      tdAcciones.className = "d-flex gap-1";
      tdAcciones.innerHTML =
        (puede("MAN_PROVEEDOR")
          ? '<button class="btn btn-outline-primary btn-sm" data-accion="editar" data-id="' + (p.idProveedor || p.id) + '"><i class="bi bi-pencil"></i></button>'
          : "") +
        (puede("MAN_PROVEEDOR")
          ? '<button class="btn btn-outline-danger btn-sm" data-accion="desactivar" data-id="' + (p.idProveedor || p.id) + '"><i class="bi bi-trash"></i></button>'
          : "");
      tr.appendChild(tdAcciones);
      tbody.appendChild(tr);
    });
  } catch (err) {
    tbody.innerHTML = "<tr><td colspan='8' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
  } finally {
    retirarSkeleton();
  }
}

/* ============ CATEGORÍAS ============ */
async function cargarCategorias() {
  const tbody = document.getElementById("tbody-categorias");
  if (!tbody) return;
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    const categorias = (await api("GET", "/api/categorias")) || [];
    tbody.innerHTML = "";
    if (!categorias.length) {
      filaVacia("categorias", 4, "No hay categorías registradas.");
      return;
    }
    categorias.forEach((c, i) => {
      const tr = document.createElement("tr");
      tr.appendChild(celdaTexto(i + 1));
      tr.appendChild(celdaTexto(c.nCategoriaProducto || c.nombre || ""));
      tr.appendChild(celdaTexto(c.descripcion || ""));
      tr.appendChild(celdaTexto(c.estado !== "0" ? "Activo" : "Inactivo"));
      const tdAcciones = document.createElement("td");
      tdAcciones.className = "d-flex gap-1";
      if (puede("MAN_CATEGORIA")) {
        const editar = document.createElement("button");
        editar.className = "btn btn-outline-primary btn-sm";
        editar.dataset.accion = "editar";
        editar.dataset.id = c.idCategoriaProducto || c.id;
        const iconoEditar = document.createElement("i");
        iconoEditar.className = "bi bi-pencil";
        editar.appendChild(iconoEditar);

        const desactivar = document.createElement("button");
        desactivar.className = "btn btn-outline-danger btn-sm";
        desactivar.disabled = true;
        desactivar.title = "Desactivación no disponible: contrato de categorías pendiente.";
        desactivar.setAttribute("aria-label", desactivar.title);
        const iconoDesactivar = document.createElement("i");
        iconoDesactivar.className = "bi bi-trash";
        desactivar.appendChild(iconoDesactivar);
        tdAcciones.append(editar, desactivar);
      }
      tr.appendChild(tdAcciones);
      tbody.appendChild(tr);
    });
  } catch (err) {
    const tr = document.createElement("tr");
    const td = celdaTexto("Error: " + (err.mensaje || "No se pudo cargar."));
    td.colSpan = 4;
    td.className = "text-center text-danger";
    tr.appendChild(td);
    tbody.replaceChildren(tr);
  } finally {
    retirarSkeleton();
  }
}

/* ============ FILTRAR PESTAÑAS INTERNAS POR PERMISO ============ */
function filtrarPestanasMantenimiento() {
  const reglas = {
    "tab-productos": "MAN_PRODUCTO",
    "tab-clientes": "MAN_CLIENTE",
    "tab-proveedores": "MAN_PROVEEDOR",
    "tab-categorias": "MAN_CATEGORIA"
  };
  const permisos = new Set(permisosSesion || []);
  Object.keys(reglas).forEach(tabId => {
    const btn = document.getElementById(tabId);
    const li = btn ? btn.closest("li") : null;
    if (li && !permisos.has(reglas[tabId]) && !permisos.has("*")) {
      li.style.display = "none";
    }
  });
  const btnNuevoMap = {
    "#pane-productos .btn-primary": "MAN_PRODUCTO",
    "#pane-clientes .btn-primary": "MAN_CLIENTE",
    "#pane-proveedores .btn-primary": "MAN_PROVEEDOR",
    "#pane-categorias .btn-primary": "MAN_CATEGORIA"
  };
  Object.keys(btnNuevoMap).forEach(selector => {
    const btn = document.querySelector(selector);
    if (btn && !permisos.has(btnNuevoMap[selector]) && !permisos.has("*")) {
      btn.style.display = "none";
    }
  });
  const paneMap = {
    "#pane-productos": "MAN_PRODUCTO",
    "#pane-clientes": "MAN_CLIENTE",
    "#pane-proveedores": "MAN_PROVEEDOR",
    "#pane-categorias": "MAN_CATEGORIA"
  };
  Object.keys(paneMap).forEach(selector => {
    const pane = document.querySelector(selector);
    if (pane && !permisos.has(paneMap[selector]) && !permisos.has("*")) {
      pane.style.display = "none";
    }
  });
}

/* ============ ACCIONES GENÉRICAS (editar/desactivar) ============ */
document.addEventListener("click", async (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;
  const id = boton.dataset.id;

  if (boton.dataset.accion === "desactivar") {
    // Nunca deducir un recurso por defecto desde una tabla sin id.
    // Categorías queda excluida hasta disponer de su contrato de escritura.
    const recursos = {
      "tbody-productos": { ruta: "/api/productos", permiso: "MAN_PRODUCTO" },
      "tbody-clientes": { ruta: "/api/clientes", permiso: "MAN_CLIENTE" },
      "tbody-proveedores": { ruta: "/api/proveedores", permiso: "MAN_PROVEEDOR" },
    };
    const origen = boton.closest("tbody")?.id;
    const recurso = Object.hasOwn(recursos, origen) ? recursos[origen] : null;
    if (boton.disabled || !recurso) return;
    if (!puede(recurso.permiso)) {
      alert("No tiene permiso para desactivar.");
      return;
    }
    if (!window.confirm("¿Desactivar el registro #" + id + "?")) return;
    try {
      if (!tieneCsrf()) await obtenerSesionRemota();
      await api("DELETE", recurso.ruta + "/" + encodeURIComponent(id));
      location.reload();
    } catch (err) {
      alert(err.mensaje || "No se pudo desactivar.");
    }
  }
});

/* ============ INICIALIZACIÓN ============ */
obtenerSesion().then(() => {
  filtrarPestanasMantenimiento();

  const mapCarga = {
    "tab-productos": cargarProductos,
    "tab-clientes": cargarClientes,
    "tab-proveedores": cargarProveedores,
    "tab-categorias": cargarCategorias
  };

  tabMantenimiento.addEventListener("shown.bs.tab", (ev) => {
    const btnId = ev.target.id;
    const fn = mapCarga[btnId];
    if (fn) fn();
  });

  const btnActivo = tabMantenimiento.querySelector(".nav-link.active:not([style*='display: none'])");
  if (btnActivo && mapCarga[btnActivo.id]) {
    mapCarga[btnActivo.id]();
  } else {
    const firstVisible = tabMantenimiento.querySelector(".nav-link:not([style*='display: none'])");
    if (firstVisible) {
      firstVisible.classList.add("active");
      const targetId = firstVisible.getAttribute("data-bs-target").replace("#", "");
      if (mapCarga[targetId]) mapCarga[targetId]();
    }
  }

  document.querySelectorAll('#menuMovil [data-permiso]').forEach(function(item) {
    const p = item.getAttribute('data-permiso');
    if (!permisosSesion.includes(p) && !permisosSesion.includes('*')) {
      item.style.display = 'none';
    }
  });
});
