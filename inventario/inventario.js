import { api, obtenerSesion } from "../login/login.js";
import { skeleton, estadoDesdeError } from "../assets/componentes-ui.js";

// Contrato efectivo backend INV-03/04, secciones 19/20. Sin escrituras legacy.
const base = "/api/inventario/v2";
const ver = "inv:producto:ver";
const vistas = new Map();
let permisos = [];
let modal;
const n = (tag, texto, clase) => {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  if (clase) el.className = clase;
  return el;
};
const puede = p => permisos.includes("*") || permisos.includes(p);
const texto = v => v === null || v === undefined || v === "" ? "No informado" : String(v);
const estado = v => ["1", "ACTIVO"].includes(String(v)) ? "Activo" : ["0", "INACTIVO"].includes(String(v)) ? "Inactivo" : texto(v);
const dinero = v => v == null ? "No informado" : `S/ ${Number(v).toFixed(2)}`;
const estados = [["ACTIVO", "Activos"], ["INACTIVO", "Inactivos"], ["TODOS", "Todos"]];
const booleanos = [["", "Todos"], ["true", "Sí"], ["false", "No"]];
const recursos = {
  productos: { titulo: "Productos", permiso: "inv:producto:crear", orden: ["nombre", "codigoInterno", "fisico", "disponible", "precioVentaFinal"],
    columnas: [["codigoInterno", "Código interno"], ["codigoComercial", "Código comercial"], ["nombre", "Producto"], ["categoria", "Categoría"], ["subcategoria", "Subcategoría"], ["marca", "Marca"], ["familia", "Familia"], ["ultimoCostoBase", "Costo / compra legacy", dinero], ["origenCosto", "Origen costo"], ["precioVentaFinal", "Precio final", dinero], ["precioVentaLegacy", "Precio comercial legado", dinero], ["fisico", "Físico / legado"], ["disponible", "Disponible"], ["origenExistencias", "Origen"], ["ventaHabilitada", "Venta habilitada V2"], ["estado", "Estado", estado]] },
  categorias: { titulo: "Categorías", permiso: "inv:clasificacion:gestionar" },
  subcategorias: { titulo: "Subcategorías", permiso: "inv:clasificacion:gestionar" },
  familias: { titulo: "Familias de variantes", permiso: "inv:clasificacion:gestionar" },
  marcas: { titulo: "Marcas", permiso: "inv:clasificacion:gestionar" },
  unidades: { titulo: "Unidades", permiso: "inv:unidad:gestionar" },
  presentaciones: { titulo: "Presentaciones", permiso: "inv:presentacion:gestionar", orden: ["nombre", "version"],
    columnas: [["nombre", "Presentación"], ["idProducto", "Producto ID"], ["idUnidadMedida", "Unidad ID"], ["factor", "Factor"], ["version", "Versión"], ["compra", "Compra"], ["venta", "Venta"], ["estado", "Estado", estado]] },
  existencias: { titulo: "Existencias", orden: ["producto", "fisico", "reservado"],
    columnas: [["producto", "Producto"], ["almacen", "Almacén"], ["fisico", "Físico"], ["reservado", "Reservado"], ["disponible", "Disponible"], ["estado", "Estado", estado]] },
  lotes: { titulo: "Lotes y vencimientos", orden: ["fechaVencimiento", "producto", "cantidadActual"],
    columnas: [["producto", "Producto"], ["idAlmacen", "Almacén ID"], ["codigoInterno", "Código interno"], ["codigoFabricante", "Fabricante"], ["codigoLegacy", "Código legado"], ["fechaProduccion", "Producción"], ["fechaVencimiento", "Vencimiento"], ["cantidadInicial", "Inicial"], ["cantidadActual", "Restante"], ["costoRealBase", "Costo", dinero], ["estado", "Estado", estado]] },
};
function columnas(r) {
  const config = recursos[r];
  return (config.columnas || [
    ["nombre", "Nombre"], ...(r === "subcategorias" ? [["idCategoria", "Categoría ID"]] : []),
    ...(["familias", "categorias", "marcas"].includes(r) ? [["descripcion", "Descripción"]] : []),
    ...(r === "unidades" ? [["abreviatura", "Abreviatura"], ["pasoCantidad", "Paso de cantidad"]] : []),
    ["estado", "Estado", estado],
  ]).filter(([campo]) => !["ultimoCostoBase", "costoRealBase", "origenCosto"].includes(campo) || puede("inv:costo:ver"));
}
function boton(titulo, accion, disabled = false) {
  const b = n("button", titulo, "btn btn-outline-primary btn-sm");
  b.type = "button"; b.disabled = disabled;
  b.addEventListener("click", async () => {
    b.disabled = true;
    try { await accion(); }
    catch (e) { mostrarError(e, activa()?.mensaje); }
    finally { if (b.isConnected && !b.dataset.gestionado) b.disabled = disabled; }
  });
  return b;
}
function mostrarError(e, destino) {
  if (e.status === 401) { location.href = "../login/login.html"; return; }
  destino?.replaceChildren(estadoDesdeError(e, { mensaje: e.mensaje || e.message }));
}
function control(contenedor, etiqueta, opciones, valor = "") {
  const label = n("label", etiqueta);
  const input = n(opciones ? "select" : "input", undefined, opciones ? "form-select" : "form-control");
  if (opciones) opciones.forEach(([v, t]) => { const op = n("option", t); op.value = v; input.append(op); });
  else input.type = "search";
  input.value = valor;
  label.append(input); contenedor.append(label);
  return input;
}
function parametros(v, pagina = v.pagina) {
  const p = new URLSearchParams({ pagina, tamano: 20 });
  v.filtros.forEach((input, clave) => { if (input.value !== "") p.set(clave, input.value); });
  return p;
}
function filtro(v, clave, titulo, opciones, valor = "") {
  const input = control(v.controles, titulo, opciones, valor);
  v.filtros.set(clave, input);
  if (opciones) input.addEventListener("change", () => { v.pagina = 0; cargar(v); });
}
function crearVista(clave, recurso, variantes) {
  const pane = document.getElementById(`pane-${clave}`);
  const v = { clave, pane, recurso, pagina: 0, filtros: new Map(), secuencia: 0 };
  const card = n("div", undefined, "card");
  const cuerpo = n("div", undefined, "card-body");
  v.toolbar = n("div", undefined, "inv-toolbar");
  v.titulo = n("h2");
  v.toolbar.append(v.titulo);
  if (variantes) {
    const selector = control(v.toolbar, "Catálogo", variantes.map(r => [r, recursos[r].titulo]), recurso);
    selector.addEventListener("change", () => { v.recurso = selector.value; v.pagina = 0; configurar(v); cargar(v); });
  }
  v.nuevo = boton("Registrar", () => editar(v));
  v.nuevo.classList.add("btn-primary");
  v.toolbar.append(v.nuevo);
  if (recurso === "existencias" && puede(ver) && puede("inv:ajuste:registrar")) v.toolbar.append(boton("Ajuste · almacén operativo", () => ajuste(v)));
  v.controles = n("div", undefined, "inv-filters");
  v.mensaje = n("div"); v.mensaje.setAttribute("aria-live", "polite");
  v.contadores = n("p", "", "small text-muted");
  v.contadores.setAttribute("aria-live", "polite");
  const scroll = n("div", undefined, "table-responsive");
  scroll.tabIndex = 0; scroll.setAttribute("role", "region"); scroll.setAttribute("aria-label", recursos[recurso].titulo);
  const tabla = n("table", undefined, "table table-hover align-middle mb-0");
  v.thead = n("thead"); v.tbody = n("tbody"); tabla.append(v.thead, v.tbody); scroll.append(tabla);
  const pie = n("div", undefined, "inv-pager");
  v.resumen = n("span", "", "small");
  v.anterior = boton("Anterior", async () => { if (v.pagina > 0) { v.pagina--; await cargar(v); } });
  v.siguiente = boton("Siguiente", async () => { if (v.datos && v.pagina + 1 < v.datos.totalPaginas) { v.pagina++; await cargar(v); } });
  v.exportar = boton("Exportar todos los filtrados", () => exportar(v));
  [v.anterior, v.siguiente].forEach(b => { b.dataset.gestionado = "si"; });
  pie.append(v.resumen, v.anterior, v.siguiente, v.exportar);
  cuerpo.append(v.toolbar,
    n("p", "Catálogo operativo sin activar el motor. Alta con stock cero, edición, clasificación, precios y estados no mueven existencias. Inicial y ajustes requieren motor autorizado.", "inv-note small"),
    v.controles, v.mensaje, v.contadores, scroll, pie);
  if (clave === "stock") cuerpo.append(n("p", "Precio final V2 incluye IGV; no modifica todavía p_venta ni el cálculo comercial legacy. Sin precio, el alta no queda habilitada para venta. Multimedia e historial de movimientos pendientes.", "small text-muted mt-2"));
  if (clave === "unidades") cuerpo.append(n("p", "Las versiones conservan factores históricos. Administrar presentaciones no habilita todavía conversiones o fracciones nuevas en Compras/Ventas.", "small text-muted mt-2"));
  if (clave === "existencias" || clave === "lotes") cuerpo.append(n("p", "Disponible no informado no significa cero. Lotes: solo consulta; FEFO, correcciones y bajas pendientes. No se editan saldos.", "small text-muted mt-2"));
  card.append(cuerpo); pane.append(card); configurar(v); return v;
}
function configurar(v) {
  v.secuencia++; v.datos = null; v.filtros.clear(); v.controles.replaceChildren();
  const r = v.recurso, config = recursos[r];
  v.titulo.textContent = config.titulo;
  v.nuevo.hidden = !config.permiso || !puede(config.permiso) || !puede(ver);
  v.exportar.hidden = r !== "productos" || !puede("inv:exportar") || !puede(ver);
  filtro(v, "q", "Buscar nombre o código");
  filtro(v, "estado", "Estado", estados, "ACTIVO");
  if (r === "productos") {
    [["idCategoria", "Categoría ID"], ["idSubcategoria", "Subcategoría ID"], ["idMarca", "Marca ID"], ["idFamilia", "Familia ID"], ["idAlmacen", "Almacén ID (solo tras corte)"]].forEach(([k, t]) => filtro(v, k, t));
    filtro(v, "existencias", "Stock (global antes del corte)", [["", "Todas"], ["SIN_STOCK", "Sin stock"], ["CON_STOCK", "Con stock"], ["SIN_DISPONIBLE", "Sin disponible (solo motor)"]]);
    filtro(v, "controlVencimiento", "Control de vencimiento", booleanos);
    filtro(v, "alertaVencimientoDias", "Alerta vencimiento", [["", "Todas"], ["7", "7 días"], ["30", "30 días"]]);
  }
  if (["existencias", "lotes", "presentaciones"].includes(r)) filtro(v, "idProducto", "Producto ID");
  if (["existencias", "lotes"].includes(r)) filtro(v, "idAlmacen", "Almacén ID");
  if (r === "subcategorias") filtro(v, "idCategoria", "Categoría ID");
  if (r === "presentaciones") {
    filtro(v, "idProveedor", "Proveedor ID");
    filtro(v, "uso", "Uso", [["", "Todos"], ["COMPRA", "Compra"], ["VENTA", "Venta"], ["AMBAS", "Ambas"]]);
  }
  if (r === "lotes") {
    filtro(v, "agotados", "Agotados", booleanos);
    filtro(v, "estadoVencimiento", "Vencimiento", [["", "Todos"], ...["VENCIDO", "VIGENTE", "PROXIMO_7", "PROXIMO_30"].map(x => [x, x])]);
    ["desde", "hasta"].forEach(k => { filtro(v, k, k === "desde" ? "Vence desde" : "Vence hasta"); v.filtros.get(k).type = "date"; });
  }
  if (["productos", "lotes"].includes(r) && puede("inv:costo:ver")) filtro(v, "incluir", "Costos", [["", "No solicitar"], ["costos", "Incluir costos autorizados"]], "costos");
  filtro(v, "orden", "Orden", (config.orden || ["nombre"]).flatMap(k => [[`${k},asc`, `${k} ↑`], [`${k},desc`, `${k} ↓`]]), `${(config.orden || ["nombre"])[0]},asc`);
  v.controles.append(boton("Aplicar búsqueda / filtros", async () => { v.pagina = 0; await cargar(v); }));
  v.controles.querySelectorAll("input").forEach(el => el.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); v.pagina = 0; cargar(v); }
  }));
  v.controles.querySelectorAll("input").forEach(el => el.addEventListener("input", () => {
    // No exportar ni navegar con criterios escritos aún sin aplicar.
    v.secuencia++;
    v.pane.removeAttribute("aria-busy");
    v.exportar.disabled = true; v.anterior.disabled = true; v.siguiente.disabled = true;
    v.mensaje.textContent = "Criterios modificados. Aplica los filtros para actualizar resultados y exportación.";
  }));
  const fila = n("tr");
  columnas(r).forEach(([, t]) => fila.append(n("th", t)));
  fila.append(n("th", "Acciones")); v.thead.replaceChildren(fila);
  v.tbody.replaceChildren(); v.contadores.textContent = ""; v.resumen.textContent = "";
  v.anterior.disabled = true; v.siguiente.disabled = true; v.exportar.disabled = true;
}
async function cargar(v) {
  if (!v) return;
  const turno = ++v.secuencia, r = v.recurso, p = parametros(v);
  v.anterior.disabled = true; v.siguiente.disabled = true; v.exportar.disabled = true;
  if (!puede(ver)) { v.mensaje.textContent = `Acceso requiere ${ver}.`; return; }
  v.pane.setAttribute("aria-busy", "true");
  v.mensaje.textContent = v.datos ? "Actualizando; las filas anteriores aún no corresponden a los nuevos criterios." : "Consultando…";
  if (!v.datos) {
    const fila = n("tr"), celda = n("td"); celda.colSpan = columnas(r).length + 1;
    celda.append(skeleton("tabla", { filas: 6, columnas: columnas(r).length + 1 })); fila.append(celda); v.tbody.replaceChildren(fila);
  }
  try {
    const data = await api("GET", `${base}/${r}?${p}`, undefined, { fresco: true });
    if (turno !== v.secuencia) return;
    if (!Array.isArray(data?.items) || !Number.isInteger(data.pagina) || !Number.isInteger(data.totalPaginas) || !Number.isFinite(data.totalElementos) || !data.contadores) throw new Error("Respuesta V2 incompatible.");
    // Si el conjunto se reduce, consultar la última página válida, no simularla.
    if (data.totalPaginas > 0 && data.pagina >= data.totalPaginas) { v.pagina = data.totalPaginas - 1; await cargar(v); return; }
    v.datos = data; v.aplicados = p.toString(); v.pagina = data.pagina;
    v.mensaje.replaceChildren(); renderizar(v);
  } catch (e) {
    if (turno !== v.secuencia) return;
    v.datos = null; v.aplicados = null; v.tbody.replaceChildren(); v.contadores.textContent = ""; v.resumen.textContent = "";
    mostrarError(e, v.mensaje);
  } finally {
    if (turno === v.secuencia) {
      v.pane.removeAttribute("aria-busy");
      v.anterior.disabled = !v.datos || v.pagina <= 0;
      v.siguiente.disabled = !v.datos || v.pagina + 1 >= v.datos.totalPaginas;
      v.exportar.disabled = !v.datos;
    }
  }
}
function renderizar(v) {
  const r = v.recurso, data = v.datos;
  v.tbody.replaceChildren();
  data.items.forEach(item => {
    const fila = n("tr");
    columnas(r).forEach(([k, , formato]) => fila.append(n("td", formato ? formato(item[k]) : typeof item[k] === "boolean" ? (item[k] ? "Sí" : "No") : texto(item[k]))));
    const acciones = n("td");
    acciones.append(boton("Consultar", () => consultar(v, item)));
    const permisoEditar = r === "productos" ? "inv:producto:editar" : recursos[r].permiso;
    if (permisoEditar && puede(permisoEditar)) acciones.append(boton(r === "presentaciones" ? "Nueva versión" : "Editar", () => editar(v, item)));
    if (r === "productos" && puede("inv:precio:modificar")) acciones.append(boton("Precio", () => precio(v, item)));
    if (r === "productos" && puede("inv:producto:estado") || r === "presentaciones" && puede("inv:presentacion:gestionar")) acciones.append(boton("Cambiar estado", () => cambiarEstado(v, item)));
    fila.append(acciones); v.tbody.append(fila);
  });
  if (!data.items.length) {
    const tr = n("tr"), td = n("td", "Sin resultados.", "text-center text-muted py-4"); td.colSpan = columnas(r).length + 1; tr.append(td); v.tbody.append(tr);
  }
  // Contadores del conjunto filtrado completo; no sumar unidades heterogéneas.
  v.contadores.textContent = `Conjunto filtrado: ${Object.entries(data.contadores).filter(([k]) => r !== "existencias" || k === "total").map(([k, valor]) => `${k}: ${texto(valor)}`).join(" · ")}`;
  v.resumen.textContent = `${data.totalElementos} resultados · página ${data.totalPaginas ? data.pagina + 1 : 0} de ${data.totalPaginas} · 20 por página`;
}
async function exportar(v) {
  if (!v.datos || v.aplicados !== parametros(v).toString() || !puede(ver) || !puede("inv:exportar")) return;
  // Instantánea de los criterios efectivamente mostrados, no del DOM/una página.
  const filtros = v.aplicados;
  const blob = await api("GET", `${base}/productos/exportacion?${filtros}`, undefined, { fresco: true, respuesta: "blob" });
  const url = URL.createObjectURL(blob), a = n("a");
  a.href = url; a.download = "productos.csv"; document.body.append(a); a.click(); a.remove();
  // El enlace ya inició la descarga; liberar fuera del evento actual.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function abrirModal(titulo, contenido) {
  if (modal) return; // No superponer modales ni descartar formularios abiertos.
  const el = n("div", undefined, "modal fade"); el.tabIndex = -1;
  el.setAttribute("aria-labelledby", "inv-modal-titulo");
  const dialogo = n("div", undefined, "modal-dialog modal-lg modal-dialog-scrollable");
  const caja = n("div", undefined, "modal-content"), header = n("div", undefined, "modal-header");
  const h = n("h2", titulo, "modal-title fs-5"); h.id = "inv-modal-titulo";
  const cerrar = n("button", "Cerrar", "btn btn-outline-secondary btn-sm"); cerrar.type = "button"; cerrar.dataset.bsDismiss = "modal";
  header.append(h, cerrar);
  const body = n("div", undefined, "modal-body"); body.append(contenido);
  caja.append(header, body); dialogo.append(caja); el.append(dialogo); document.body.append(el);
  const origen = document.activeElement, instancia = new bootstrap.Modal(el);
  modal = { instancia, el };
  el.addEventListener("hidden.bs.modal", () => { instancia.dispose(); el.remove(); modal = null; if (origen?.isConnected) origen.focus(); }, { once: true });
  instancia.show();
}
async function detalleRemoto(r, item) {
  return ["existencias", "lotes"].includes(r) ? item : api("GET", `${base}/${r}/${encodeURIComponent(item.id)}`, undefined, { fresco: true });
}
async function consultar(v, item) {
  const r = v.recurso, data = await detalleRemoto(r, item), dl = n("dl", undefined, "inv-detail");
  Object.entries(data).forEach(([campo, valor]) => dl.append(n("dt", campo), n("dd", valor && typeof valor === "object" ? JSON.stringify(valor) : texto(valor))));
  abrirModal(`Consulta · ${recursos[r].titulo}`, dl);
}
// Campos declarativos con whitelist: nunca reenviar la proyección del listado.
const campo = (key, label, tipo = "text", extra = {}) => ({ key, label, tipo, ...extra });
const ref = (key, label, recurso, required = false) => campo(key, label, "number", { recurso, required, min: 1, step: 1 });
const decimal = (key, label, step = "0.001", required = false, max = "999999999.999") => campo(key, label, "number", { step, min: 0, max, required });
const nombre = max => campo("nombre", "Nombre", "text", { required: true, maxLength: max });
function camposProducto(item) {
  const campos = [nombre(50), campo("descripcion", "Descripción", "text", { maxLength: 100 }),
    ref("idCategoria", "Categoría", "categorias", true), ref("idSubcategoria", "Subcategoría", "subcategorias"),
    ref("idMarca", "Marca", "marcas"), ref("idFamilia", "Familia de variantes", "familias"),
    campo("codigoComercial", "Código comercial (conserva ceros)", "text", { maxLength: 30 }),
    decimal("stockMinimo", "Stock mínimo", "0.001", true), decimal("stockMaximo", "Stock máximo (vacío: sin límite)"),
    campo("controlVencimiento", "Control de vencimiento", "checkbox")];
  if (!item) {
    campos.push(ref("idUnidadBase", "Unidad base", "unidades", true), campo("afectoIgv", "Afecto a IGV", "checkbox"));
    if (puede("inv:precio:modificar")) campos.push(decimal("precioVentaFinal", "Precio final con IGV (opcional)", "0.01", false, "99999999.99"));
    if (puede("inv:inicial:registrar")) campos.push(
      { ...decimal("cantidadBase", "Inicial sin lotes: cantidad (opcional)"), min: "0.001" },
      decimal("costoRealBase", "Inicial: costo explícito", "0.000001", false, "999999999999.999999"));
  }
  return campos;
}
function camposCatalogo(r, item) {
  const max = { familias: 100, categorias: 50, subcategorias: 50, marcas: 50, unidades: 30 }[r];
  const campos = [nombre(max)];
  if (["familias", "categorias", "marcas"].includes(r)) campos.push(campo("descripcion", "Descripción", "text", { maxLength: r === "familias" ? 200 : 100 }));
  if (r === "subcategorias") campos.push(ref("idCategoria", "Categoría", "categorias", true));
  if (r === "unidades") campos.push(campo("abreviatura", "Abreviatura", "text", { maxLength: 10 }), { ...decimal("pasoCantidad", "Paso de cantidad (no cambiar si está referenciada)", "0.001", !item), min: "0.001" });
  campos.push(campo("estado", "Estado", "select", { opciones: estados.slice(0, 2) }));
  return campos;
}
function presentacionCampos() {
  return [ref("idProducto", "Producto", "productos", true), ref("idUnidadMedida", "Unidad", "unidades", true), nombre(80),
    { ...decimal("factor", "Factor", "0.001", true), min: "0.001" }, campo("compra", "Uso en compra", "checkbox"), campo("venta", "Uso en venta", "checkbox")];
}
function formulario(titulo, campos, valores, enviar) {
  const form = n("form"), grid = n("div", undefined, "inv-form"), inputs = new Map();
  const error = n("div"); error.setAttribute("aria-live", "polite");
  const guardar = n("button", "Guardar", "btn btn-primary mt-3"); guardar.type = "submit";
  const cerrar = n("p", "El servidor valida referencias, permisos, activación y versiones. Un conflicto requiere consultar de nuevo; no se reintenta con una versión nueva automáticamente.", "inv-note small");
  campos.forEach(c => {
    const valor = valores[c.key] ?? (c.key === "estado" ? "ACTIVO" : "");
    const input = control(grid, c.label, c.opciones, c.tipo === "checkbox" ? "" : valor);
    if (c.tipo !== "select") input.type = c.tipo;
    if (c.tipo === "checkbox") { input.className = "form-check-input d-block"; input.checked = valor === true; }
    ["required", "maxLength", "min", "max", "step", "disabled"].forEach(k => { if (c[k] !== undefined) input[k] = c[k]; });
    input.name = c.key; inputs.set(c.key, input);
    if (c.recurso && !c.disabled) agregarBuscador(input.parentElement, input, c.recurso, error);
  });
  form.append(cerrar, grid, error, guardar);
  // Mantener UUID mientras el payload no cambie, también tras fallo de red.
  let huella, uuid;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.reportValidity() || guardar.disabled) return;
    const body = {};
    campos.forEach(c => {
      const input = inputs.get(c.key);
      body[c.key] = c.tipo === "checkbox" ? input.checked : input.value === "" ? null : c.tipo === "number" ? Number(input.value) : input.value;
    });
    const serial = JSON.stringify(body);
    if (serial !== huella) { uuid = crypto.randomUUID(); huella = serial; }
    guardar.disabled = true; guardar.textContent = "Guardando…"; error.replaceChildren();
    // Bloquear cambios durante el envío y salida por teclado/backdrop.
    const controles = [...form.querySelectorAll("input,select,button")].map(el => [el, el.disabled]);
    controles.forEach(([el]) => { el.disabled = true; });
    const elModal = modal?.el;
    const impedir = evento => evento.preventDefault();
    elModal?.addEventListener("hide.bs.modal", impedir);
    try { await enviar(body, uuid); }
    catch (ex) {
      mostrarError(ex, error);
      if (ex.status === 409) error.append(n("p", "No se aplicó una sustitución legacy. Revisa el conflicto/activación; para una versión obsoleta cierra y vuelve a consultar.", "small"));
    } finally {
      elModal?.removeEventListener("hide.bs.modal", impedir);
      controles.forEach(([el, disabled]) => { el.disabled = disabled; });
      guardar.disabled = false; guardar.textContent = "Guardar";
    }
    // hide durante el envío fue impedido: cerrar solo tras éxito confirmado.
    if (form.dataset.guardado === "si") modal?.instancia.hide();
  });
  abrirModal(titulo, form);
  return form;
}
function agregarBuscador(label, input, recurso, error) {
  const grupo = n("div", undefined, "mt-2");
  const q = n("input", undefined, "form-control"); q.type = "search"; q.placeholder = "Buscar referencia por nombre"; q.setAttribute("aria-label", `Buscar ${recurso}`);
  const select = n("select", undefined, "form-select mt-1"); select.setAttribute("aria-label", `Resultados de ${recurso}`);
  const info = n("span", "", "small");
  let pagina = 0, turno = 0, totalPaginas = 0;
  const prev = boton("←", async () => { if (pagina > 0) { pagina--; await buscar(); } });
  const next = boton("→", async () => { if (pagina + 1 < totalPaginas) { pagina++; await buscar(); } });
  [prev, next].forEach(b => { b.dataset.gestionado = "si"; b.disabled = true; });
  async function buscar() {
    const actual = ++turno;
    try {
      const p = new URLSearchParams({ pagina, tamano: 20, estado: "ACTIVO", q: q.value });
      const data = await api("GET", `${base}/${recurso}?${p}`, undefined, { fresco: true });
      if (actual !== turno || !grupo.isConnected) return;
      select.replaceChildren(n("option", "Seleccionar referencia…"));
      select.firstChild.value = "";
      data.items.forEach(item => { const op = n("option", `${item.nombre} · ID ${item.id}`); op.value = item.id; select.append(op); });
      totalPaginas = data.totalPaginas;
      info.textContent = `${data.totalElementos} resultados · página ${totalPaginas ? pagina + 1 : 0}/${totalPaginas}`;
      prev.disabled = pagina === 0; next.disabled = pagina + 1 >= totalPaginas;
    } catch (e) { mostrarError(e, error); }
  }
  select.addEventListener("change", () => { if (select.value) input.value = select.value; });
  q.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); pagina = 0; buscar(); } });
  grupo.append(q, boton("Buscar referencias", async () => { pagina = 0; await buscar(); }), select, prev, next, info);
  label.append(grupo);
}
async function refrescar(v, form) {
  form.dataset.guardado = "si";
  // Invalidar todas las vistas relacionadas; solo cargar la activa.
  vistas.forEach(otra => { otra.secuencia++; otra.datos = null; otra.aplicados = null; });
  await cargar(v);
}
async function editar(v, fila) {
  const r = v.recurso;
  if (!puede(ver) || !puede(r === "productos" && fila ? "inv:producto:editar" : recursos[r].permiso)) return;
  const item = fila ? await detalleRemoto(r, fila) : null;
  const valores = { ...item };
  if (r === "productos" && item) { valores.stockMinimo = item.minimo; valores.stockMaximo = item.maximo; }
  const campos = r === "productos" ? camposProducto(item) : r === "presentaciones" ? presentacionCampos() : camposCatalogo(r, item);
  if (r === "presentaciones" && item) campos.forEach(c => { if (["idProducto", "idUnidadMedida"].includes(c.key)) c.disabled = true; });
  const form = formulario(`${item ? r === "presentaciones" ? "Nueva versión" : "Editar" : "Registrar"} · ${recursos[r].titulo}`, campos, valores, async (body, uuid) => {
    if (r === "productos") {
      if (item) body.versionEsperada = item.version;
      else {
        if (body.precioVentaFinal === null) delete body.precioVentaFinal;
        if (body.cantidadBase != null || body.costoRealBase != null) {
          if (body.cantidadBase == null || body.costoRealBase == null) throw new Error("Inicial requiere cantidad positiva y costo explícito.");
          body.inicial = { cantidadBase: body.cantidadBase, costoRealBase: body.costoRealBase };
        }
        delete body.cantidadBase; delete body.costoRealBase;
      }
    }
    const ruta = `${base}/${r}${item ? `/${encodeURIComponent(item.id)}${r === "presentaciones" ? "/versiones" : ""}` : ""}`;
    await api(item && r !== "presentaciones" ? "PATCH" : "POST", ruta, body,
      { headers: r === "productos" && !item ? { "Idempotency-Key": uuid } : {} });
    await refrescar(v, form);
  });
}
async function precio(v, fila) {
  const item = await detalleRemoto("productos", fila);
  const form = formulario("Precio final con IGV · habilitación comercial", [decimal("precioVentaFinal", "Precio final con IGV", "0.01", true, "99999999.99")], item, async (body, uuid) => {
    await api("POST", `${base}/productos/${encodeURIComponent(item.id)}/precios`, { ...body, versionEsperada: item.version }, { headers: { "Idempotency-Key": uuid } });
    await refrescar(v, form);
  });
}
async function cambiarEstado(v, fila) {
  const r = v.recurso, item = await detalleRemoto(r, fila);
  const form = formulario("Cambio de estado administrativo", [campo("estado", "Estado", "select", { opciones: estados.slice(0, 2) })], item, async body => {
    if (r === "productos") body.versionEsperada = item.version;
    await api("PATCH", `${base}/${r}/${encodeURIComponent(item.id)}/estado`, body);
    await refrescar(v, form);
  });
}
function ajuste(v) {
  const form = formulario("Ajuste con motivo · solo almacén operativo configurado", [
    ref("idProducto", "Producto (sin lotes; almacén resuelto por el servidor)", "productos", true),
    campo("signo", "Movimiento", "select", { opciones: [["+", "Entrada"], ["-", "Salida"]] }),
    { ...decimal("cantidadBase", "Cantidad del movimiento", "any", true), min: "0.000001" },
    campo("motivo", "Motivo obligatorio", "text", { required: true, maxLength: 200 }),
  ], {}, async (body, uuid) => {
    // El comando usa almacén operativo configurado; no acepta almacén del cliente.
    await api("POST", `${base}/ajustes`, body, { headers: { "Idempotency-Key": uuid } });
    await refrescar(v, form);
  });
}
function activa() { return vistas.get(location.hash.replace("#pane-", "") || "stock"); }
async function iniciar() {
  try {
    permisos = (await obtenerSesion()).permisos || [];
    vistas.set("stock", crearVista("stock", "productos"));
    vistas.set("categorias", crearVista("categorias", "categorias", ["categorias", "subcategorias", "familias"]));
    vistas.set("marcas", crearVista("marcas", "marcas"));
    vistas.set("unidades", crearVista("unidades", "unidades", ["unidades", "presentaciones"]));
    vistas.set("existencias", crearVista("existencias", "existencias"));
    vistas.set("lotes", crearVista("lotes", "lotes"));
    window.addEventListener("hashchange", () => cargar(activa()));
    document.getElementById("inv-actualizar").addEventListener("click", () => cargar(activa()));
    await cargar(activa());
  } catch (e) { mostrarError(e, document.querySelector("main")); }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true });
else iniciar();
