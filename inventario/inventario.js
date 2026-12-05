import { api, obtenerSesion } from "../login/login.js";
import { skeleton, estadoDesdeError, botonLimpiarFiltros } from "../assets/componentes-ui.js";
import { etiquetaSVG, capturarCamara } from "./codigos.js";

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
  productos: { titulo: "Productos", permiso: "inv:producto:crear", orden: ["nombre", "codigoInterno", "fisico", "precioVentaFinal"],
    columnas: [["imagen", "Imagen"], ["nombre", "Producto"], ["codigoInterno", "Código interno"], ["categoria", "Categoría"], ["marca", "Marca"], ["ultimoCostoBase", "Costo unitario", dinero], ["precioVentaFinal", "Precio de venta", dinero], ["fisico", "Existencias"], ["estado", "Estado", estado]] },
  categorias: { titulo: "Categorías", permiso: "inv:clasificacion:gestionar" },
  subcategorias: { titulo: "Subcategorías", permiso: "inv:clasificacion:gestionar" },
  familias: { titulo: "Familias de variantes", permiso: "inv:clasificacion:gestionar" },
  marcas: { titulo: "Marcas", permiso: "inv:clasificacion:gestionar" },
  unidades: { titulo: "Unidades", permiso: "inv:unidad:gestionar" },
  presentaciones: { titulo: "Presentaciones", permiso: "inv:presentacion:gestionar", orden: ["nombre", "version"],
    columnas: [["nombre", "Presentación"], ["producto", "Producto"], ["unidad", "Unidad"], ["factor", "Contenido"], ["precioVentaFinal", "Precio de venta (IGV incluido)", dinero], ["compra", "Compra"], ["venta", "Venta"], ["estado", "Estado", estado]] },
  existencias: { titulo: "Existencias", orden: ["producto", "fisico", "reservado"],
    columnas: [["producto", "Producto"], ["almacen", "Almacén"], ["fisico", "Físico"], ["reservado", "Reservado"], ["disponible", "Disponible"], ["estado", "Estado", estado]] },
  lotes: { titulo: "Lotes y vencimientos", orden: ["fechaVencimiento", "producto", "cantidadActual"],
    columnas: [["producto", "Producto"], ["idAlmacen", "Almacén ID"], ["codigoInterno", "Código interno"], ["codigoFabricante", "Fabricante"], ["codigoLegacy", "Código legado"], ["fechaProduccion", "Producción"], ["fechaVencimiento", "Vencimiento"], ["cantidadInicial", "Inicial"], ["cantidadActual", "Restante"], ["costoRealBase", "Costo", dinero], ["estado", "Estado", estado]] },
};
function columnas(r) {
  const config = recursos[r];
  return (config.columnas || [
    ["nombre", "Nombre"], ...(r === "subcategorias" ? [["categoria", "Categoría"]] : []),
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
  else {
    let timer;
    v.cancelarFiltros.push(() => clearTimeout(timer));
    input.addEventListener("input", () => {
      clearTimeout(timer); v.secuencia++; v.exportar.disabled = true;
      timer = setTimeout(() => { v.pagina = 0; cargar(v); }, 300);
    });
  }
}
function crearVista(clave, recurso, variantes) {
  const pane = document.getElementById(`pane-${clave}`);
  const v = { clave, pane, recurso, pagina: 0, filtros: new Map(), secuencia: 0, cancelarFiltros: [] };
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
  v.limpiar = botonLimpiarFiltros(async () => {
    v.pagina = 0; configurar(v); await cargar(v);
  }, { onError: e => mostrarError(e, v.mensaje) });
  v.toolbar.append(v.limpiar);
  if (recurso === "existencias" && puede(ver) && puede("inv:ajuste:registrar")) v.toolbar.append(boton("Ajuste · almacén operativo", () => ajuste(v)));
  v.controles = n("div", undefined, "inv-filters");
  v.mensaje = n("div"); v.mensaje.setAttribute("aria-live", "polite");
  v.contadores = n("div", "", "inv-kpis");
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
  cuerpo.append(v.toolbar, v.contadores, v.controles, v.mensaje, scroll, pie);
  card.append(cuerpo); pane.append(card); configurar(v); return v;
}
function configurar(v) {
  v.cancelarFiltros.forEach(cancelar => cancelar()); v.cancelarFiltros = [];
  v.secuencia++; v.datos = null; v.filtros.clear(); v.controles.replaceChildren();
  const r = v.recurso, config = recursos[r];
  v.titulo.textContent = config.titulo;
  v.limpiar.hidden = !["productos", "presentaciones", "categorias", "subcategorias", "marcas"].includes(r);
  v.nuevo.hidden = !config.permiso || !puede(config.permiso) || !puede(ver);
  v.exportar.hidden = r !== "productos" || !puede("inv:exportar") || !puede(ver);
  filtro(v, "q", "Buscar nombre o código");
  filtro(v, "estado", "Estado", estados, "ACTIVO");
  if (r === "productos") {
    [["idCategoria", "Categoría", "categorias"], ["idSubcategoria", "Subcategoría", "subcategorias"], ["idMarca", "Marca", "marcas"]].forEach(([k,t,r]) => {
      const input=control(v.controles,t); v.filtros.set(k,input);
      v.cancelarFiltros.push(agregarBuscador(input.parentElement,input,r,v.mensaje, v.filtros.get("idCategoria")));
      input.addEventListener("change",()=>{ v.pagina=0; cargar(v); });
    });
    filtro(v, "existencias", "Existencias", [["", "Todas"], ["SIN_STOCK", "Agotados"], ["CON_STOCK", "Con existencias"]]);
    filtro(v, "controlVencimiento", "Control de vencimiento", booleanos);
  }
  if (r==="presentaciones") {
    const input=control(v.controles,"Producto");v.filtros.set("idProducto",input);
    v.cancelarFiltros.push(agregarBuscador(input.parentElement,input,"productos",v.mensaje));
    input.addEventListener("change",()=>{v.pagina=0;cargar(v);});
  }
  if (["existencias", "lotes"].includes(r)) filtro(v, "idAlmacen", "Almacén ID");
  if (r === "subcategorias") {
    const input=control(v.controles,"Categoría"); v.filtros.set("idCategoria",input);
    v.cancelarFiltros.push(agregarBuscador(input.parentElement,input,"categorias",v.mensaje));
    input.addEventListener("change",()=>{v.pagina=0;cargar(v);});
  }
  if (r === "presentaciones") {
    filtro(v, "uso", "Uso", [["", "Todos"], ["COMPRA", "Compra"], ["VENTA", "Venta"], ["AMBAS", "Ambas"]]);
  }
  if (r === "lotes") {
    filtro(v, "agotados", "Agotados", booleanos);
    filtro(v, "estadoVencimiento", "Vencimiento", [["", "Todos"], ...["VENCIDO", "VIGENTE", "PROXIMO_7", "PROXIMO_30"].map(x => [x, x])]);
    ["desde", "hasta"].forEach(k => { filtro(v, k, k === "desde" ? "Vence desde" : "Vence hasta"); v.filtros.get(k).type = "date"; });
  }
  if (["productos", "lotes"].includes(r) && puede("inv:costo:ver")) filtro(v, "incluir", "Costos", [["", "No solicitar"], ["costos", "Incluir costos autorizados"]], "costos");
  const etiquetas={nombre:"Nombre",codigoInterno:"Código",fisico:"Existencias",precioVentaFinal:"Precio",version:"Registro"};
  filtro(v, "orden", "Orden", (config.orden || ["nombre"]).filter(k=>k!=="version").flatMap(k => [[`${k},asc`, `${etiquetas[k]||k} ↑`], [`${k},desc`, `${etiquetas[k]||k} ↓`]]), `${(config.orden || ["nombre"])[0]},asc`);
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
    columnas(r).forEach(([k, , formato]) => {
      const td=n("td");
      if(k==="imagen") td.append(miniatura(item.imagen,item.nombre));
      else if(k==="estado") td.append(n("span",estado(item[k]),`inv-badge ${estado(item[k])==="Activo"?"activo":"inactivo"}`));
      else if(k==="fisico") {
        const cantidad=Number(item.fisico), minimo=Number(item.minimo);
        const tipo=cantidad===0?"agotado":cantidad<minimo?"bajo":cantidad===minimo?"minimo":"suficiente";
        td.append(n("span",`${texto(item.fisico)} ${item.abreviaturaUnidad || item.unidad || "· unidad sin configurar"}`,`inv-badge ${tipo}`));
      } else td.textContent=formato?formato(k==="precioVentaFinal" && r==="productos"?(item[k]??item.precioVentaLegacy):item[k]):typeof item[k]==="boolean"?(item[k]?"Sí":"No"):texto(item[k]);
      fila.append(td);
    });
    const acciones = n("td");
    const permisoEditar = r === "productos" ? "inv:producto:editar" : recursos[r].permiso;
    if (permisoEditar && puede(permisoEditar)) acciones.append(boton("Editar", () => editar(v, item)));
    if (r === "productos" && puede("inv:precio:modificar")) acciones.append(boton("Precio", () => precio(v, item)));
    if (r === "productos" && puede("inv:ajuste:registrar") && estado(item.estado)==="Activo") acciones.append(boton("Ajustar",()=>ajusteProducto(v,item)));
    if(r==="productos") acciones.append(boton("Etiqueta",()=>etiqueta(item)));
    const permisoEstado=r==="productos"?"inv:producto:estado":recursos[r].permiso;
    if(permisoEstado && puede(permisoEstado)) acciones.append(boton(estado(item.estado)==="Activo"?"Desactivar":"Reactivar",()=>cambiarEstado(v,item)));
    fila.append(acciones); v.tbody.append(fila);
  });
  if (!data.items.length) {
    const tr = n("tr"), td = n("td", "Sin resultados.", "text-center text-muted py-4"); td.colSpan = columnas(r).length + 1; tr.append(td); v.tbody.append(tr);
  }
  // Contadores del conjunto filtrado completo; no sumar unidades heterogéneas.
  v.contadores.replaceChildren();
  const indicadores=r==="productos"?[["total","Productos"],["conStock","Con existencias"],["stockBajo","Stock bajo"],["sinStock","Agotados"]]:[["total","Registros"]];
  indicadores.forEach(([k,t])=>{ const card=n("div",undefined,"inv-kpi");card.append(n("span",t),n("strong",texto(data.contadores[k])));v.contadores.append(card); });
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
    ref("idMarca", "Marca (opcional)", "marcas"), ref("idUnidadBase", "Unidad base", "unidades", !item),
    campo("codigoComercial", "Código de barras del fabricante (opcional)", "text", { maxLength: 30 }),
    decimal("stockMinimo", "Stock mínimo", "0.001", true),
    campo("controlVencimiento", "Control de vencimiento", "checkbox")];
  if(puede("inv:precio:modificar")) campos.push(decimal("precioVentaFinal","Precio de venta con IGV incluido","0.01",false,"99999999.99"));
  if(puede("inv:inicial:registrar")) campos.push(decimal("costoUnitario","Precio de compra / costo unitario","0.01",false,"99999999.99"));
  if (!item) {
    if (puede("inv:inicial:registrar")) campos.push(decimal("cantidadBase","Stock inicial","0.001",false));
  }
  return campos;
}
function camposCatalogo(r, item) {
  const max = { familias: 100, categorias: 50, subcategorias: 50, marcas: 50, unidades: 30 }[r];
  const campos = [nombre(max)];
  if (["familias", "categorias", "marcas"].includes(r)) campos.push(campo("descripcion", "Descripción", "text", { maxLength: r === "familias" ? 200 : 100 }));
  if (r === "subcategorias") campos.push(ref("idCategoria", "Categoría", "categorias", true));
  if (r === "unidades") campos.push(campo("abreviatura", "Abreviatura", "text", { maxLength: 10 }), { ...decimal("pasoCantidad", "Paso de cantidad (no cambiar si está referenciada)", "0.001", !item), min: "0.001" });
  return campos;
}
function presentacionCampos() {
  return [ref("idProducto", "Producto", "productos", true), ref("idUnidadMedida", "Unidad de medida", "unidades", true), nombre(80),
    { ...decimal("factor", "Contenido de la presentación", "0.001", true), min: "0.001" },
    ...(puede("inv:precio:modificar") ? [decimal("precioVentaFinal", "Precio de venta (IGV incluido)", "0.01", false, "99999999.99")] : []),
    campo("compra", "Uso en compra", "checkbox"), campo("venta", "Uso en venta", "checkbox")];
}
function formulario(titulo, campos, valores, enviar) {
  const form = n("form"), grid = n("div", undefined, "inv-form"), inputs = new Map();
  const error = n("div"); error.setAttribute("aria-live", "polite");
  const guardar = n("button", "Guardar", "btn btn-primary mt-3"); guardar.type = "submit";
  const cerrar = n("p", "Completa los datos. Los campos opcionales pueden quedar vacíos.", "small text-muted");
  const grupos = new Map();
  const grupoDe = c => ["nombre","descripcion","codigoComercial"].includes(c.key)?"Identificación":
    ["idCategoria","idSubcategoria","idMarca","idUnidadBase"].includes(c.key)?"Clasificación":
    ["precioVentaFinal","costoUnitario"].includes(c.key)?"Precios":
    ["stockMinimo","cantidadBase","controlVencimiento"].includes(c.key)?"Existencias":"Datos";
  if(valores._producto) {
    grid.classList.add("inv-product-form");
    ["Identificación","Clasificación","Precios","Existencias"].forEach(t=>{
      const field=n("fieldset",undefined,"inv-form-group");
      field.append(n("legend",t));grupos.set(t,field);grid.append(field);
    });
  }
  campos.forEach(c => {
    const valor = valores[c.key] ?? (c.key === "estado" ? "ACTIVO" : "");
    const input = control(grupos.get(grupoDe(c))||grid, c.label, c.opciones, c.tipo === "checkbox" ? "" : valor);
    if (c.tipo !== "select") input.type = c.tipo;
    if (c.tipo === "checkbox") { input.className = "form-check-input d-block"; input.checked = valor === true; }
    ["required", "maxLength", "min", "max", "step", "disabled"].forEach(k => { if (c[k] !== undefined) input[k] = c[k]; });
    input.name = c.key; inputs.set(c.key, input);
    if (c.recurso) agregarBuscador(input.parentElement, input, c.recurso, error,
      c.recurso==="subcategorias"?inputs.get("idCategoria"):null, c.disabled);
    if(c.key==="codigoComercial") {
      const camara=n("div",undefined,"inv-camera");
      const leer=boton("Escanear con cámara",async()=>{
        try {
          const detener=await capturarCamara(input,camara);
          modal?.el.addEventListener("hidden.bs.modal",detener,{once:true});
        } catch(e) { mostrarError(e.name==="NotAllowedError"?new Error("Permite el acceso a la cámara para escanear."):e,error); }
      });
      input.parentElement.append(leer,camara);
      input.addEventListener("keydown",e=>{if(e.key==="Enter")e.preventDefault();});
    }
  });
  if (inputs.has("idUnidadBase")) {
    const unidad = inputs.get("idUnidadBase"), ayuda = n("p", "", "small text-muted");
    (grupos.get("Clasificación") || grid).append(ayuda); unidad.datoSeleccionado = valores.unidadBase || null;
    const actualizarUnidad = () => {
      const dato = unidad.datoSeleccionado;
      const sufijo = dato ? ` (${dato.abreviatura || dato.nombre})` : "";
      [["stockMinimo", "Stock mínimo"], ["cantidadBase", "Stock inicial"]].forEach(([key, label]) => {
        const input = inputs.get(key); if (!input) return;
        input.parentElement.firstChild.textContent = label + sufijo;
        input.step = dato?.pasoCantidad || "any";
      });
      ayuda.textContent = dato ? `Unidad base: ${dato.nombre}. Paso: ${dato.pasoCantidad ?? "sin configurar"}. No puede cambiarse con existencias o historia.` :
        "Selecciona explícitamente una unidad. Los productos históricos con saldos o documentos requieren revisión antes de asignarla.";
    };
    unidad.addEventListener("change", actualizarUnidad); actualizarUnidad();
  }
  if(valores._producto) {
    const foto=editorImagen(form,valores.imagen,error);
    form.append(foto);
  }
  form.append(cerrar, grid, error, guardar);
  // Mantener UUID mientras el payload no cambie, también tras fallo de red.
  let huella, uuid;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.reportValidity() || guardar.disabled || form.dataset.cargandoImagen==="si") return;
    const faltante=campos.find(c=>c.required && !inputs.get(c.key).value && c.tipo!=="checkbox");
    if(faltante) { error.textContent=`Selecciona ${faltante.label.toLowerCase()}.`; return; }
    const body = {};
    campos.forEach(c => {
      const input = inputs.get(c.key);
      body[c.key] = c.tipo === "checkbox" ? input.checked : input.value === "" ? null : c.tipo === "number" ? Number(input.value) : input.value;
    });
    const serial = JSON.stringify(body);
    if (serial !== huella) { uuid = crypto.randomUUID(); huella = serial; }
    guardar.disabled = true; guardar.textContent = "Guardando…"; error.replaceChildren();
    // Bloquear cambios durante el envío y salida por teclado/backdrop.
    const controles = [...form.querySelectorAll("input,select,button,textarea")].map(el => [el, el.disabled]);
    controles.forEach(([el]) => { el.disabled = true; });
    const elModal = modal?.el;
    const impedir = evento => evento.preventDefault();
    elModal?.addEventListener("hide.bs.modal", impedir);
    try { await enviar(body, uuid); }
    catch (ex) {
      mostrarError(ex, error);
      if (ex.status === 409) error.append(n("p", "Si otro usuario modificó el registro, cierra este formulario y vuelve a abrirlo.", "small"));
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
function agregarBuscador(label,input,recurso,error,padre=null,disabled=false) {
  input.type="hidden";input.required=false;
  const grupo=n("div",undefined,"inv-combobox"), q=n("input",undefined,"form-control"), lista=n("div",undefined,"inv-options");
  q.type="search";q.placeholder="Seleccionar…";q.disabled=disabled;
  q.setAttribute("aria-label",`Buscar ${recurso}`);q.setAttribute("role","combobox");q.setAttribute("aria-expanded","false");
  lista.setAttribute("role","listbox");lista.hidden=true;
  let pagina=0,turno=0,timer;
  async function buscar(append=false) {
    const actual=++turno;
    if(recurso==="subcategorias" && !padre?.value) {lista.textContent="Selecciona primero una categoría.";lista.hidden=false;return;}
    try {
      const p=new URLSearchParams({pagina,tamano:20,estado:"ACTIVO",q:q.value});
      if(recurso==="subcategorias")p.set("idCategoria",padre.value);
      const data=recurso==="unidades"
        ?{items:(await api("GET",`${base}/unidades/habituales`)).filter(x=>`${x.nombre} (${x.abreviatura || ""})`.toLocaleLowerCase().includes(q.value.toLocaleLowerCase())),totalPaginas:1}
        :await api("GET",`${base}/${recurso}?${p}`,undefined,{fresco:true});
      if(actual!==turno || !grupo.isConnected)return;
      if(!append)lista.replaceChildren();
      lista.hidden=false;q.setAttribute("aria-expanded","true");
      if(!data.items.length)lista.append(n("span","Sin coincidencias","small text-muted p-2"));
      data.items.forEach(item=>{
        const etiqueta=recurso==="unidades" && item.abreviatura?`${item.nombre} (${item.abreviatura})`:item.nombre;
        const op=boton(etiqueta,()=>{input.value=item.id;input.datoSeleccionado=item;q.value=etiqueta;lista.hidden=true;q.setAttribute("aria-expanded","false");input.dispatchEvent(new Event("change",{bubbles:true}));});
        op.setAttribute("role","option");lista.append(op);
      });
      if(pagina+1<data.totalPaginas) {
        const mas=boton("Más resultados",async()=>{mas.remove();pagina++;await buscar(true);});lista.append(mas);
      }
    } catch(e){if(actual===turno && grupo.isConnected)mostrarError(e,error);}
  }
  q.addEventListener("focus",()=>{if(!disabled){pagina=0;buscar();}});
  q.addEventListener("input",()=>{clearTimeout(timer);turno++;const tenia=input.value;input.value="";input.datoSeleccionado=null;if(tenia)input.dispatchEvent(new Event("change",{bubbles:true}));timer=setTimeout(()=>{pagina=0;buscar();},250);});
  q.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();lista.querySelector("button")?.focus();} if(e.key==="Escape")lista.hidden=true;});
  grupo.addEventListener("focusout",()=>setTimeout(()=>{if(!grupo.contains(document.activeElement))lista.hidden=true;},150));
  if(padre && recurso==="subcategorias") padre.addEventListener("change",()=>{turno++;input.value="";q.value="";lista.hidden=true;},{capture:true});
  grupo.append(q,lista);label.append(grupo);
  if(input.value) api("GET",`${base}/${recurso}/${encodeURIComponent(input.value)}`).then(item=>{if(grupo.isConnected)q.value=item.nombre;}).catch(e=>mostrarError(e,error));
  return () => { clearTimeout(timer); turno++; };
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
  const valores = {stockMinimo:0,cantidadBase:0,costoUnitario:0,compra:true,venta:true, ...item };
  if(r==="productos")valores._producto=true;
  if (r === "productos" && item) {
    valores.stockMinimo = item.minimo;
    valores.idUnidadBase = item.unidadBase?.id ?? null;
    valores.precioVentaFinal=item.precioVentaFinal??item.precioVentaLegacy;
    valores.costoUnitario=fila.ultimoCostoBase??null;
  }
  const campos = r === "productos" ? camposProducto(item) : r === "presentaciones" ? presentacionCampos() : camposCatalogo(r, item);
  if (r === "presentaciones" && item) campos.forEach(c => { if (["idProducto", "idUnidadMedida"].includes(c.key)) c.disabled = true; });
  const form = formulario(`${item ? "Editar" : "Registrar"} · ${recursos[r].titulo}`, campos, valores, async (body, uuid) => {
    if (r === "productos") {
      if (item) {
        body.versionEsperada = item.version;
        if(body.idUnidadBase==null || Number(body.idUnidadBase)===Number(item.unidadBase?.id)) delete body.idUnidadBase;
        if(body.precioVentaFinal==null || String(body.precioVentaFinal)===String(valores.precioVentaFinal))delete body.precioVentaFinal;
        if(body.costoUnitario==null || String(body.costoUnitario)===String(valores.costoUnitario))delete body.costoUnitario;
      }
      else {
        body.afectoIgv=true;
        if (body.precioVentaFinal === null) delete body.precioVentaFinal;
        if (body.cantidadBase > 0) {
          if (body.costoUnitario == null) throw new Error("Indica el costo unitario para registrar existencias.");
          body.inicial = { cantidadBase: body.cantidadBase, costoRealBase: body.costoUnitario };
        }
        delete body.cantidadBase;
        if(body.costoUnitario==null)delete body.costoUnitario;
      }
      if(form.dataset.imagenCambiada==="si")body.idImagen=form.dataset.idImagen?Number(form.dataset.idImagen):null;
    }
    if (r === "presentaciones" && (body.precioVentaFinal ?? null) === (item?.precioVentaFinal == null ? null : Number(item.precioVentaFinal))) delete body.precioVentaFinal;
    const ruta = `${base}/${r}${item ? `/${encodeURIComponent(item.id)}${r === "presentaciones" ? "/versiones" : ""}` : ""}`;
    await api(item && r !== "presentaciones" ? "PATCH" : "POST", ruta, body,
      { headers: r === "productos" && !item ? { "Idempotency-Key": uuid } : {} });
    await refrescar(v, form);
  });
}
async function precio(v, fila) {
  const item = await detalleRemoto("productos", fila);
  const form = formulario("Precio de venta (IGV incluido)", [decimal("precioVentaFinal", "Precio con IGV", "0.01", true, "99999999.99")], item, async (body, uuid) => {
    await api("POST", `${base}/productos/${encodeURIComponent(item.id)}/precios`, { ...body, versionEsperada: item.version }, { headers: { "Idempotency-Key": uuid } });
    await refrescar(v, form);
  });
}
async function cambiarEstado(v, fila) {
  const r = v.recurso, item = await detalleRemoto(r, fila);
  const nuevo=estado(item.estado)==="Activo"?"INACTIVO":"ACTIVO";
  if(!window.confirm(`${nuevo==="ACTIVO"?"Reactivar":"Desactivar"} ${item.nombre}?`))return;
  const body={estado:nuevo};
  if(r==="productos")body.versionEsperada=item.version;
  await api("PATCH",`${base}/${r}/${encodeURIComponent(item.id)}${["productos","presentaciones"].includes(r)?"/estado":""}`,body);
  await refrescar(v,{dataset:{}});
}
function ajusteProducto(v,item) {
  const form=formulario(`Ajustar existencias · ${item.nombre}`,[
    campo("signo","Movimiento","select",{opciones:[["+","Entrada"],["-","Salida"]]}),
    {...decimal("cantidadBase",`Cantidad (${item.abreviaturaUnidad || item.unidad || "unidad sin configurar"})`,item.pasoCantidad || "any",true),min:item.pasoCantidad || "0.001"},
    campo("motivo","Motivo del ajuste","text",{required:true,maxLength:200})
  ],{},async(body,uuid)=>{
    await api("POST",`${base}/productos/${encodeURIComponent(item.id)}/ajustes`,
      {...body,versionEsperada:item.version},{headers:{"Idempotency-Key":uuid}});
    await refrescar(v,form);
  });
}
function miniatura(url,nombre="Producto") {
  if(typeof url==="string" && /^https:\/\/res\.cloudinary\.com\//.test(url)) {
    const img=n("img");img.src=url;img.alt=nombre;img.loading="lazy";img.className="inv-thumb";
    img.addEventListener("error",()=>img.replaceWith(miniatura(null,nombre)),{once:true});
    return img;
  }
  const fondo=n("span",undefined,"inv-thumb inv-photo-placeholder");
  fondo.setAttribute("role","img");fondo.setAttribute("aria-label","Sin fotografía");
  fondo.append(n("i",undefined,"bi bi-image"));return fondo;
}
function editorImagen(form,url,error) {
  const box=n("section",undefined,"inv-photo-editor"),preview=n("div");
  preview.append(miniatura(url));
  const archivo=n("input",undefined,"form-control");archivo.type="file";archivo.accept="image/jpeg,image/png,image/webp";
  const biblioteca=n("div",undefined,"inv-library");
  let pagina=0,subida=0;
  const elegir=item=>{
    subida++;
    form.dataset.idImagen=item.id;form.dataset.imagenCambiada="si";
    preview.replaceChildren(miniatura(item.url));biblioteca.replaceChildren();error.textContent="Imagen seleccionada.";
  };
  archivo.addEventListener("change",async()=>{
    const file=archivo.files?.[0];if(!file)return;
    if(file.size>4*1024*1024 || !["image/jpeg","image/png","image/webp"].includes(file.type)){
      error.textContent="Selecciona JPG, PNG o WebP de hasta 4 MB.";
      archivo.value="";
      return;
    }
    const turno=++subida;form.dataset.cargandoImagen="si";archivo.disabled=true;
    const anterior=preview.firstChild;
    const local=URL.createObjectURL(file),foto=n("img");foto.className="inv-thumb";foto.alt="Vista previa";
    foto.src=local;foto.addEventListener("load",()=>URL.revokeObjectURL(local),{once:true});
    preview.replaceChildren(foto);
    error.textContent="Cargando imagen…";
    try {
      const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(",")[1]);reader.onerror=reject;reader.readAsDataURL(file);});
      const imagen=await api("POST",`${base}/imagenes`,{archivoBase64:encoded});
      if(turno===subida && box.isConnected){elegir(imagen);error.textContent="Imagen cargada. Guarda el producto para asociarla.";}
    } catch(e){if(turno===subida){if(anterior)preview.replaceChildren(anterior);mostrarError(e,error);}}
    finally{URL.revokeObjectURL(local);form.dataset.cargandoImagen="no";archivo.disabled=false;archivo.value="";}
  });
  async function listar() {
    const data=await api("GET",`${base}/imagenes?pagina=${pagina}`,undefined,{fresco:true});
    if(!box.isConnected)return;
    biblioteca.replaceChildren();
    data.items.forEach(item=>{const b=boton("Seleccionar imagen",()=>elegir(item));b.prepend(miniatura(item.url));biblioteca.append(b);});
    if(!data.items.length)biblioteca.append(n("p","Aún no hay imágenes en la biblioteca."));
    if(pagina>0)biblioteca.append(boton("Anterior",async()=>{pagina--;await listar();}));
    if(pagina+1<data.totalPaginas)biblioteca.append(boton("Siguiente",async()=>{pagina++;await listar();}));
  }
  box.append(n("h3","Imagen del producto","h6"),preview,archivo,
    boton("Elegir de la biblioteca",async()=>{pagina=0;await listar();}),
    boton("Sin fotografía",()=>{subida++;form.dataset.idImagen="";form.dataset.imagenCambiada="si";preview.replaceChildren(miniatura(null));error.textContent="El producto se guardará sin fotografía.";}),
    biblioteca);
  return box;
}
function etiqueta(item) {
  const box=n("div",undefined,"inv-label"), svg=etiquetaSVG(item.codigoInterno,item.nombre);
  box.append(svg,boton("Descargar SVG",()=>{
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml"}));
    const a=n("a");a.href=url;a.download=`${item.codigoInterno}.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }),boton("Imprimir",()=>{
    const ventana=window.open("","_blank","width=700,height=450");
    if(!ventana)throw new Error("Permite abrir la ventana de impresión.");
    ventana.opener=null;
    ventana.document.title=`Etiqueta ${item.codigoInterno}`;
    const copia=ventana.document.importNode(svg,true);copia.style.width="65mm";
    ventana.document.body.append(copia);
    ventana.print();
  }));
  abrirModal("Etiqueta del producto",box);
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
    vistas.set("presentaciones",crearVista("presentaciones","presentaciones"));
    vistas.set("categorias", crearVista("categorias", "categorias"));
    vistas.set("subcategorias",crearVista("subcategorias","subcategorias"));
    vistas.set("marcas", crearVista("marcas", "marcas"));
    window.addEventListener("hashchange", () => cargar(activa()));
    document.getElementById("inv-actualizar").addEventListener("click", () => cargar(activa()));
    await cargar(activa());
  } catch (e) { mostrarError(e, document.querySelector("main")); }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true });
else iniciar();
