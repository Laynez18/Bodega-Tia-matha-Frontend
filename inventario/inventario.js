import { api, obtenerSesion } from "../login/login.js";
import { skeleton, estadoDesdeError } from "../assets/componentes-ui.js";

// Solo proyección de campos/rutas ya consumidos por el frontend heredado.
// No hay DTO confirmado para escrituras, costos, stock disponible o páginas.
const configuracion = {
  stock: {
    titulo: "Productos", permiso: "INV_STOCK", fuente: "productos", nuevo: "Nuevo producto",
    columnas: ["Imagen", "Código de barras", "Producto", "Clasificación", "Unidad", "Costo", "Precio de venta", "Stock reportado", "Estado administrativo", "Acciones"],
    indicadores: ["Productos activos", "En stock", "Stock bajo", "Sin stock"],
    campos: ["Nombre", "Código de barras", "Categoría", "Subcategoría", "Marca", "Unidad", "Presentación", "Precio de venta", "Estado administrativo"],
  },
  categorias: {
    titulo: "Categorías y subcategorías", permiso: "MAN_CATEGORIA", fuente: "categorias", nuevo: "Nueva categoría",
    columnas: ["Categoría", "Descripción", "Categoría superior", "Estado", "Acciones"],
    campos: ["Nombre", "Descripción", "Categoría superior", "Estado administrativo"],
  },
  marcas: {
    titulo: "Marcas", permiso: "INV_STOCK", nuevo: "Nueva marca",
    columnas: ["Marca", "Estado", "Acciones"], campos: ["Nombre", "Estado administrativo"],
  },
  unidades: {
    titulo: "Unidades y presentaciones", permiso: "INV_STOCK", nuevo: "Nueva unidad / presentación",
    columnas: ["Unidad / presentación", "Unidad base", "Factor de conversión", "Estado", "Acciones"],
    campos: ["Nombre", "Unidad base", "Presentación", "Factor de conversión", "Estado administrativo"],
  },
  existencias: {
    titulo: "Existencias", permiso: "INV_STOCK", fuente: "productos",
    columnas: ["Producto", "Stock reportado (legado)", "Físico", "Disponible para venta", "Mínimo", "Máximo", "Disponibilidad", "Almacén", "Acciones"],
    campos: ["Producto", "Almacén", "Tipo de ajuste", "Cantidad del movimiento", "Motivo obligatorio"],
  },
  lotes: {
    titulo: "Lotes y vencimientos", permiso: "INV_STOCK", fuente: "lotes",
    columnas: ["Producto", "Código de lote", "Ingreso", "Vencimiento", "Cantidad inicial", "Cantidad restante", "Costo unitario", "Días restantes", "Estado de vencimiento", "Acciones"],
    indicadores: ["Lotes activos", "Próximos a vencer · 30 días", "Próximos a vencer · 7 días", "Vencidos"],
    campos: ["Producto", "Código de lote", "Fecha de ingreso", "Fecha de vencimiento", "Motivo de corrección o baja"],
  },
};
const rutas = { productos: "/api/productos", categorias: "/api/categorias", lotes: "/api/lotes" };
const datos = new Map();
const pendientes = new Map();
const vistas = new Map();
let permisos = [];
let modal;
const desconocido = "No informado";
const pendiente = "Pendiente de contrato";

function nodo(tag, texto, clase) {
  const elemento = document.createElement(tag);
  if (texto !== undefined) elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}
function puede(permiso) { return permisos.includes("*") || permisos.includes(permiso); }
function texto(valor) { return valor === null || valor === undefined || valor === "" ? desconocido : String(valor); }
function numero(valor) {
  if (valor === null || valor === undefined || valor === "" || typeof valor === "boolean") return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}
function moneda(valor) {
  const n = numero(valor);
  return n === null ? desconocido : `S/ ${n.toFixed(2)}`;
}
function estadoAdministrativo(valor) {
  // No convertir un estado no reconocido en Activo.
  const clave = String(valor ?? "").trim().toLowerCase();
  if (["activo", "activa", "a", "1", "true"].includes(clave)) return "Activo";
  if (["inactivo", "inactiva", "i", "0", "false"].includes(clave)) return "Inactivo";
  return desconocido;
}
function stock(p) {
  // No escoger silenciosamente entre los campos incompatibles documentados.
  const a = numero(p.stock);
  const b = numero(p.stockActual);
  if (a !== null && b !== null && a !== b) return null;
  return a ?? b;
}
function disponibilidad(p) {
  const cantidad = stock(p);
  const minimo = numero(p.stockMinimo);
  if (cantidad === null) return "Sin confirmar";
  if (cantidad <= 0) return "Sin stock";
  if (minimo === null) return "Con stock · mínimo no informado";
  return cantidad <= minimo ? "Stock bajo" : "En stock";
}
function diasRestantes(valor) {
  if (typeof valor !== "string") return null;
  const partes = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(valor);
  if (!partes) return null;
  const [, ano, mes, dia] = partes.map(Number);
  const fecha = new Date(Date.UTC(ano, mes - 1, dia));
  if (fecha.getUTCFullYear() !== ano || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== dia) return null;
  const hoy = new Date();
  return Math.round((fecha.getTime() - Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 86400000);
}
function vencimiento(lote) {
  const dias = diasRestantes(lote.fVencimiento);
  if (dias === null) return "Fecha no informada o inválida";
  if (dias < 0) return "Vencido";
  if (dias <= 7) return "Vence en 7 días";
  if (dias <= 30) return "Vence en 30 días";
  return "Fuera de alerta";
}
function boton(textoBoton, accion, deshabilitado = false) {
  const b = nodo("button", textoBoton, "btn btn-outline-primary btn-sm");
  b.type = "button";
  b.disabled = deshabilitado;
  if (accion) b.addEventListener("click", accion);
  return b;
}
function aviso(textoAviso) { return nodo("p", textoAviso, "inv-note small"); }
function filtro(vista, nombre, opciones) {
  const etiqueta = nodo("label", nombre);
  const control = nodo(opciones ? "select" : "input", undefined, opciones ? "form-select" : "form-control");
  control.id = `inv-${vista.clave}-${vista.filtros.size}`;
  etiqueta.htmlFor = control.id;
  if (opciones) {
    opciones.forEach(([valor, nombreOpcion]) => {
      const op = nodo("option", nombreOpcion);
      op.value = valor;
      control.append(op);
    });
  } else {
    control.type = "search";
    control.placeholder = "Nombre o código";
  }
  control.addEventListener(opciones ? "change" : "input", () => renderizar(vista));
  vista.filtros.set(nombre, control);
  etiqueta.append(control);
  vista.controles.append(etiqueta);
  return control;
}
function filtroPendiente(vista, nombre) {
  const c = filtro(vista, nombre, [["", pendiente]]);
  c.disabled = true;
  c.title = "Sin campo, catálogo o filtro confirmado por backend.";
}
function tablaMensaje(vista, mensaje) {
  const tr = nodo("tr");
  const td = nodo("td", mensaje, "text-center text-muted py-4");
  td.colSpan = vista.config.columnas.length;
  tr.append(td);
  vista.tbody.replaceChildren(tr);
}
function crearVista(clave) {
  const config = configuracion[clave];
  const pane = document.getElementById(`pane-${clave}`);
  const vista = { clave, config, pane, filtros: new Map(), indicadores: [] };
  const card = nodo("div", undefined, "card");
  const cuerpo = nodo("div", undefined, "card-body");
  const toolbar = nodo("div", undefined, "inv-toolbar");
  toolbar.append(nodo("h2", config.titulo));
  if (config.nuevo) {
    // Abre una vista previa, no representa una operación de registro habilitada.
    const nuevo = boton(`${config.nuevo} · vista previa`, () => formulario(vista));
    nuevo.className = "btn btn-primary btn-sm";
    if (clave === "stock") nuevo.hidden = !puede("MAN_PRODUCTO");
    toolbar.append(nuevo);
  }
  if (clave === "existencias") toolbar.append(boton("Preparación de ajuste", () => formulario(vista)));
  if (config.indicadores) {
    const kpis = nodo("div", undefined, "inv-kpis");
    config.indicadores.forEach(titulo => {
      const kpi = nodo("div", undefined, "inv-kpi");
      const valor = nodo("strong", "—");
      valor.title = "Indicador global pendiente de contrato";
      kpi.append(nodo("span", titulo, "small text-muted"), valor);
      vista.indicadores.push(valor);
      kpis.append(kpi);
    });
    pane.append(kpis);
  }
  vista.controles = nodo("div", undefined, "inv-filters");
  if (config.fuente) filtro(vista, "Buscar");
  if (clave === "stock") {
    filtro(vista, "Categoría", [["", "Todas (datos recibidos)"]]);
    filtroPendiente(vista, "Subcategoría");
    filtroPendiente(vista, "Marca");
    const estado = filtro(vista, "Estado", [["activos", "Activos y sin estado informado"], ["todos", "Todos"], ["inactivos", "Inactivos"]]);
    estado.value = "activos";
    filtro(vista, "Disponibilidad", [["", "Todas"], ["En stock", "En stock"], ["Stock bajo", "Stock bajo"], ["Sin stock", "Sin stock"], ["Sin confirmar", "Sin confirmar"]]);
  }
  if (clave === "lotes") {
    filtro(vista, "Vencimiento", [["", "Todos"], ["Vence en 7 días", "Vence en 7 días"], ["30", "Vence en 30 días (incluye 7)"], ["Vencido", "Vencidos"], ["Fecha no informada o inválida", "Sin fecha válida"]]);
  }
  if (clave === "existencias") filtroPendiente(vista, "Almacén");
  const tabla = nodo("table", undefined, "table table-hover align-middle mb-0");
  const cabecera = nodo("thead");
  const fila = nodo("tr");
  config.columnas.forEach(titulo => {
    const th = nodo("th", titulo);
    th.scope = "col";
    fila.append(th);
  });
  cabecera.append(fila);
  vista.tbody = nodo("tbody");
  tabla.append(cabecera, vista.tbody);
  const scroll = nodo("div", undefined, "table-responsive");
  scroll.tabIndex = 0;
  scroll.setAttribute("role", "region");
  scroll.setAttribute("aria-label", `Tabla de ${config.titulo}`);
  scroll.append(tabla);
  vista.estado = nodo("div");
  vista.estado.setAttribute("aria-live", "polite");
  const nota = config.fuente
    ? "Consulta heredada sin paginación confirmada. Búsqueda y filtros solo sobre la lista recibida; no garantizan el universo completo. Los datos desconocidos no equivalen a cero."
    : "Interfaz preparada. Catálogo sin endpoint, DTO ni permisos de administración confirmados; no hay registros simulados ni guardado local.";
  cuerpo.append(toolbar, aviso(nota), vista.controles, vista.estado, scroll);
  if (clave === "stock") {
    cuerpo.append(aviso("Indicadores globales, imágenes, unidades y costos pendientes. Precio de venta visible solo con MAN_PRODUCTO; costo no expuesto hasta confirmar permiso y contrato. El stock legado no acredita disponibilidad para venta."));
    const pie = nodo("div", undefined, "inv-pager");
    pie.append(nodo("span", "20 por página · paginación remota pendiente", "small text-muted"));
    const acciones = nodo("div", undefined, "d-flex gap-2");
    acciones.append(boton("Anterior", null, true), boton("Siguiente", null, true), boton("Exportar todos los filtrados · pendiente", null, true));
    pie.append(acciones);
    cuerpo.append(pie);
  }
  if (clave === "existencias") cuerpo.append(aviso("Físico, disponible, máximo, almacén e historial por producto requieren contrato. No se edita el saldo ni se deduce el stock disponible."));
  if (clave === "lotes") cuerpo.append(aviso("Alertas de calendario calculadas sobre la lista recibida: 30 y 7 días incluyen hoy. No certifican el estado administrativo del lote ni su posibilidad de venta. Las ventas no requieren selección manual de lote aquí."));
  vista.resumen = nodo("p", "", "small text-muted mt-2 mb-0");
  cuerpo.append(vista.resumen);
  card.append(cuerpo);
  pane.append(card);
  tablaMensaje(vista, config.fuente ? "Seleccione esta sección para consultar." : "Pendiente de integración backend.");
  return vista;
}
function clasificacion(p) {
  const valor = p.categoria ?? p.idCategoriaProducto;
  // El legado puede enviar un objeto no documentado; no imprimir [object Object].
  return typeof valor === "string" || typeof valor === "number" ? String(valor) : desconocido;
}
function pares(vista, item) {
  if (vista.clave === "stock") return [
    ["Código de barras", texto(item.codigoBarras)], ["Producto", texto(item.nombre)], ["Clasificación", clasificacion(item)],
    ["Unidad", pendiente], ["Costo", "No disponible sin contrato/permisos"],
    ["Precio de venta", puede("MAN_PRODUCTO") ? moneda(item.precioVenta ?? item.pVenta) : "Restringido"],
    ["Stock reportado (legado)", texto(stock(item))], ["Estado administrativo", estadoAdministrativo(item.estado)],
  ];
  if (vista.clave === "categorias") return [
    ["Categoría", texto(item.nCategoriaProducto ?? item.nombre)], ["Descripción", texto(item.descripcion)],
    ["Categoría superior", pendiente], ["Estado", estadoAdministrativo(item.estado)],
  ];
  if (vista.clave === "existencias") return [
    ["Producto", texto(item.nombre)], ["Stock reportado (legado)", texto(stock(item))],
    ["Físico", pendiente], ["Disponible para venta", pendiente], ["Mínimo", texto(item.stockMinimo)],
    ["Máximo", pendiente], ["Disponibilidad", disponibilidad(item)], ["Almacén", pendiente],
  ];
  return [
    ["Producto", texto(item.nombreProducto)], ["Código de lote", texto(item.nLote)], ["Fecha de ingreso", pendiente],
    ["Vencimiento", texto(item.fVencimiento)], ["Cantidad inicial", pendiente], ["Cantidad restante", texto(item.cantidadActual)],
    ["Costo unitario", "No disponible sin contrato/permisos"], ["Días restantes", texto(diasRestantes(item.fVencimiento))], ["Estado de vencimiento", vencimiento(item)],
  ];
}
function filtrados(vista) {
  const lista = datos.get(vista.config.fuente) || [];
  const valor = clave => vista.filtros.get(clave)?.value ?? "";
  const busqueda = valor("Buscar").trim().toLocaleLowerCase("es");
  return lista.filter(item => {
    const nombre = item.nombre ?? item.nCategoriaProducto ?? item.nombreProducto ?? "";
    const codigo = item.codigoBarras ?? item.nLote ?? "";
    if (busqueda && !`${nombre} ${codigo}`.toLocaleLowerCase("es").includes(busqueda)) return false;
    if (vista.clave === "stock") {
      const estado = estadoAdministrativo(item.estado);
      if (valor("Estado") === "activos" && estado === "Inactivo") return false;
      if (valor("Estado") === "inactivos" && estado !== "Inactivo") return false;
      if (valor("Categoría") && clasificacion(item) !== valor("Categoría")) return false;
      if (valor("Disponibilidad") && disponibilidad(item) !== valor("Disponibilidad")) return false;
    }
    if (vista.clave === "lotes" && valor("Vencimiento")) {
      const dias = diasRestantes(item.fVencimiento);
      if (valor("Vencimiento") === "30") return dias !== null && dias >= 0 && dias <= 30;
      return vencimiento(item) === valor("Vencimiento");
    }
    return true;
  });
}
function renderizar(vista) {
  if (!vista.config.fuente || !datos.has(vista.config.fuente)) return;
  const lista = datos.get(vista.config.fuente);
  if (vista.clave === "stock") {
    const select = vista.filtros.get("Categoría");
    const valorAnterior = select.value;
    while (select.options.length > 1) select.remove(1);
    [...new Set(lista.map(clasificacion).filter(c => c !== desconocido))].sort().forEach(c => {
      const op = nodo("option", c);
      op.value = c;
      select.append(op);
    });
    select.value = [...select.options].some(o => o.value === valorAnterior) ? valorAnterior : "";
  }
  if (vista.clave === "lotes") {
    // Activo requiere estado administrativo no presente en el contrato legado.
    vista.indicadores[0].textContent = "—";
    [30, 7, -1].forEach((limite, i) => {
      vista.indicadores[i + 1].textContent = lista.filter(l => {
        const dias = diasRestantes(l.fVencimiento);
        return dias !== null && (limite < 0 ? dias < 0 : dias >= 0 && dias <= limite);
      }).length;
      vista.indicadores[i + 1].title = "Conteo de fechas en la lista recibida, sin filtro de actividad/saldo.";
    });
  }
  const resultados = filtrados(vista);
  vista.tbody.replaceChildren();
  resultados.forEach(item => {
    const tr = nodo("tr");
    if (vista.clave === "stock") {
      const td = nodo("td");
      const imagen = nodo("span", "—", "inv-image");
      imagen.title = "Imagen pendiente de integración multimedia";
      td.append(imagen);
      tr.append(td);
    }
    pares(vista, item).forEach(([, valor]) => tr.append(nodo("td", valor)));
    const acciones = nodo("td");
    acciones.append(boton("Consultar", () => detalle(vista, item)));
    if (vista.clave === "stock" && puede("MAN_PRODUCTO")) acciones.append(boton("Editar · vista previa", () => formulario(vista, item)));
    if (vista.clave === "categorias") acciones.append(boton("Editar · vista previa", () => formulario(vista, item)));
    if (vista.clave === "lotes") acciones.append(boton("Corregir / baja · pendiente", null, true));
    tr.append(acciones);
    vista.tbody.append(tr);
  });
  if (!resultados.length) tablaMensaje(vista, !lista.length
    ? (vista.clave === "lotes" ? "No existen lotes registrados en la respuesta recibida. Los vencimientos aparecerán cuando se registren mediante operaciones autorizadas." : "No hay registros en la respuesta recibida.")
    : "Sin coincidencias en la lista recibida.");
  vista.resumen.textContent = `${resultados.length} coincidencias de ${lista.length} registros recibidos. Sin total global confirmado.`;
}
function abrirModal(titulo, contenido) {
  if (modal) {
    modal.instancia.dispose();
    modal.elemento.remove();
  }
  const elemento = nodo("div", undefined, "modal fade");
  elemento.tabIndex = -1;
  elemento.id = "inv-modal";
  elemento.setAttribute("aria-labelledby", "inv-modal-titulo");
  const dialogo = nodo("div", undefined, "modal-dialog modal-lg modal-dialog-scrollable");
  const caja = nodo("div", undefined, "modal-content");
  const encabezado = nodo("div", undefined, "modal-header");
  const h = nodo("h2", titulo, "modal-title fs-5");
  h.id = "inv-modal-titulo";
  const cerrar = boton("Cerrar", null);
  cerrar.setAttribute("data-bs-dismiss", "modal");
  encabezado.append(h, cerrar);
  const cuerpo = nodo("div", undefined, "modal-body");
  cuerpo.append(contenido);
  caja.append(encabezado, cuerpo);
  dialogo.append(caja);
  elemento.append(dialogo);
  document.body.append(elemento);
  const origen = document.activeElement;
  const instancia = new bootstrap.Modal(elemento);
  modal = { instancia, elemento };
  elemento.addEventListener("hidden.bs.modal", () => origen?.isConnected && origen.focus(), { once: true });
  instancia.show();
}
function detalle(vista, item) {
  const contenido = nodo("div");
  const dl = nodo("dl", undefined, "inv-detail");
  pares(vista, item).forEach(([campo, valor]) => dl.append(nodo("dt", campo), nodo("dd", valor)));
  contenido.append(dl);
  if (vista.clave === "stock" || vista.clave === "existencias") {
    contenido.append(nodo("h3", "Historial resumido", "fs-6"), aviso("Pendiente de relación estable por ID y contrato de movimientos por producto. No se filtran movimientos por nombre ni se generan registros."));
    contenido.append(nodo("h3", "Variantes, imágenes y códigos", "fs-6"), aviso("Preparado para variantes, imagen principal y Cloudinary firmado. Biblioteca, etiquetas y lectura de códigos pendientes de contrato. Sin URL externa, fotos ni QR remoto."));
  }
  abrirModal(`Consulta · ${vista.config.titulo}`, contenido);
}
function formulario(vista, item) {
  const contenido = nodo("div");
  contenido.append(aviso("Vista previa no operativa. Campos orientativos sujetos al DTO definitivo. No se enviará ni almacenará información; registro, edición y permisos de escritura pendientes de contrato."));
  const form = nodo("form");
  form.addEventListener("submit", e => e.preventDefault());
  const campos = nodo("fieldset", undefined, "inv-form");
  campos.disabled = true;
  campos.append(nodo("legend", item ? "Preparación de edición" : "Preparación de registro", "fs-6"));
  const conocidos = item ? new Map(pares(vista, item)) : new Map();
  vista.config.campos.forEach((campo, i) => {
    const etiqueta = nodo("label", campo);
    const input = nodo(campo.includes("Motivo") || campo === "Descripción" ? "textarea" : "input", undefined, "form-control");
    input.id = `inv-campo-${i}`;
    etiqueta.htmlFor = input.id;
    input.value = campo === "Nombre" && item ? texto(item.nombre ?? item.nCategoriaProducto) : conocidos.get(campo) ?? "";
    input.placeholder = pendiente;
    etiqueta.append(input);
    campos.append(etiqueta);
  });
  form.append(campos, boton("Guardar · pendiente de backend", null, true));
  contenido.append(form);
  abrirModal(`${vista.config.titulo} · ${item ? "Editar" : "Nuevo"}`, contenido);
}
async function cargar(vista, fresco = false) {
  if (!vista || !puede(vista.config.permiso) || !vista.config.fuente) return;
  const fuente = vista.config.fuente;
  vista.estado.replaceChildren();
  if (datos.has(fuente) && !fresco) { renderizar(vista); return; }
  const hayDatos = datos.has(fuente);
  vista.pane.setAttribute("aria-busy", "true");
  if (!hayDatos) {
    const tr = nodo("tr");
    const td = nodo("td");
    td.colSpan = vista.config.columnas.length;
    td.append(skeleton("tabla", { filas: 6, columnas: vista.config.columnas.length }));
    tr.append(td);
    vista.tbody.replaceChildren(tr);
    vista.indicadores.forEach(kpi => kpi.replaceChildren(skeleton("indicador")));
  } else {
    vista.estado.append(nodo("p", "Actualizando; se conservan los últimos datos recibidos.", "small text-muted"));
  }
  try {
    if (!pendientes.has(fuente)) {
      const solicitud = api("GET", rutas[fuente], undefined, { fresco }).then(respuesta => {
        if (!Array.isArray(respuesta) || respuesta.some(item => !item || typeof item !== "object" || Array.isArray(item))) {
          throw new Error("Respuesta incompatible: se esperaba la lista heredada. No se interpretan páginas sin contrato.");
        }
        datos.set(fuente, respuesta);
      }).finally(() => pendientes.delete(fuente));
      pendientes.set(fuente, solicitud);
    }
    await pendientes.get(fuente);
    vista.estado.replaceChildren();
    // Las vistas ocultas se repintarán al activarse, sin cargar otras fuentes.
    renderizar(vista);
  } catch (error) {
    if (error.status === 401) { location.href = "../login/login.html"; return; }
    if (error.status === 403) {
      datos.delete(fuente);
      tablaMensaje(vista, "Acceso denegado. Los datos anteriores se han retirado.");
      vista.resumen.textContent = "";
    } else if (!hayDatos) tablaMensaje(vista, "No se pudo consultar la información.");
    vista.estado.replaceChildren(estadoDesdeError(error, { mensaje: error.mensaje || error.message, reintentar: () => cargar(vista, true) }));
  } finally {
    vista.pane.removeAttribute("aria-busy");
    // Productos no tiene agregados globales confirmados.
    if (vista.clave === "stock" || !datos.has(fuente)) vista.indicadores.forEach(kpi => { kpi.textContent = "—"; });
  }
}
function activa() {
  const clave = location.hash.replace("#pane-", "") || "stock";
  return vistas.get(clave);
}
async function iniciar() {
  try {
    const sesion = await obtenerSesion();
    permisos = sesion.permisos || [];
    Object.keys(configuracion).forEach(clave => vistas.set(clave, crearVista(clave)));
    window.addEventListener("hashchange", () => cargar(activa()));
    document.getElementById("inv-actualizar").addEventListener("click", async event => {
      event.currentTarget.disabled = true;
      try { await cargar(activa(), true); }
      finally { document.getElementById("inv-actualizar").disabled = false; }
    });
    await cargar(activa());
  } catch (error) {
    if (error.status === 401) location.href = "../login/login.html";
    else document.querySelector("main").append(estadoDesdeError(error, { reintentar: () => location.reload() }));
  }
}
document.addEventListener("DOMContentLoaded", iniciar, { once: true });
