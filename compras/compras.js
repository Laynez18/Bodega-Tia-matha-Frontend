import { api, obtenerSesion } from "../login/login.js";
import { skeleton, estadoDesdeError, botonLimpiarFiltros, conBotonCargando, confirmar, toast } from "../assets/componentes-ui.js";

const base = "/api/compras/gestion";
const vistas = new Map();
let sesion, modal;
const n = (tag, texto, clase) => {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  if (clase) el.className = clase;
  return el;
};
const puede = p => sesion?.permisos?.includes("*") || sesion?.permisos?.includes(p);
const dinero = v => v == null ? "No informado" : `S/ ${Number(v).toFixed(2)}`;
const texto = v => v == null || v === "" ? "No informado" : String(v);
const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const get = ruta => api("GET", base + ruta, undefined, { fresco: true });
function error(e, destino) {
  if (e.status === 401) { location.href = "../login/login.html"; return; }
  destino.replaceChildren(estadoDesdeError(e, { mensaje: e.mensaje || e.message }));
}
function boton(titulo, icono, accion, clase = "btn-outline-secondary") {
  const b = n("button", undefined, `btn ${clase} btn-sm`);
  b.type = "button"; b.title = titulo; b.setAttribute("aria-label", titulo);
  if (icono) { const i = n("i", undefined, `bi bi-${icono}`); i.setAttribute("aria-hidden", "true"); b.append(i); }
  else b.textContent = titulo;
  b.addEventListener("click", async () => {
    try { await conBotonCargando(b, accion); }
    catch (e) { error(e, modal?.error || activa()?.mensaje); }
    finally { b.actualizarEstado?.(); }
  });
  return b;
}
function campo(contenedor, etiqueta, tipo = "text", valor = "", opciones) {
  const label = n("label", etiqueta, "form-label");
  const input = n(opciones ? "select" : "input", undefined, opciones ? "form-select" : "form-control");
  if (opciones) opciones.forEach(([v, t]) => { const op = n("option", t); op.value = v; input.append(op); });
  else input.type = tipo;
  input.value = valor ?? "";
  label.append(input); contenedor.append(label);
  return input;
}
function grupo(form, titulo) {
  const g = n("fieldset", undefined, "com-group");
  g.append(n("legend", titulo)); form.append(g); return g;
}
function foto(item) {
  if (typeof item.imagen !== "string" || !/^https:\/\/res\.cloudinary\.com\//.test(item.imagen)) return n("span", "Sin imagen", "small text-muted");
  const img = n("img", undefined, "com-thumb"); img.src = item.imagen; img.alt = item.nombre; img.loading = "lazy"; return img;
}
const etiquetasEstado = { PENDIENTE: ["Pendiente", "warning"], RECIBIDA: ["Recibida", "success"], CANCELADA: ["Cancelada", "danger"], ACTIVO: ["Activo", "success"], INACTIVO: ["Inactivo", "secondary"] };
function badge(estado) {
  const [t, c] = etiquetasEstado[estado] || [texto(estado), "secondary"];
  return n("span", t, `badge text-bg-${c}`);
}
function parametros(v) {
  const p = new URLSearchParams({ pagina: v.pagina });
  v.filtros.forEach((input, key) => { if (input.value !== "") p.set(key, input.value); });
  return p;
}
function filtrar(v, key, titulo, tipo, valor = "", opciones) {
  const input = campo(v.controles, titulo, tipo, valor, opciones); v.filtros.set(key, input);
  if (tipo === "search") {
    let timer;
    v.cancelar.push(() => clearTimeout(timer));
    input.addEventListener("input", () => {
      clearTimeout(timer); v.turno++; v.exportar.disabled = true;
      timer = setTimeout(() => { v.pagina = 0; cargar(v); }, 300);
    });
  } else input.addEventListener("change", () => { v.pagina = 0; cargar(v); });
  return input;
}
function crearVista(recurso, panel, permiso) {
  const v = { recurso, panel: document.getElementById(panel), permiso, pagina: 0, turno: 0, filtros: new Map(), cancelar: [] };
  const card = n("div", undefined, "card"), body = n("div", undefined, "card-body");
  const toolbar = n("div", undefined, "com-toolbar");
  toolbar.append(n("h2", recurso === "ordenes" ? "Órdenes de compra" : "Proveedores", "fs-5"));
  const registrar = boton(recurso === "ordenes" ? "Nueva orden" : "Nuevo proveedor", null, () => recurso === "ordenes" ? editarOrden(v) : editarProveedor(v), "btn-primary");
  registrar.hidden = !puede(recurso === "ordenes" ? "com:orden:crear" : "com:proveedor:gestionar");
  toolbar.append(registrar, botonLimpiarFiltros(async () => { v.pagina = 0; configurar(v); await cargar(v); }, { onError: e => error(e, v.mensaje) }));
  v.kpis = n("div", undefined, "com-kpis"); v.kpis.setAttribute("aria-live", "polite");
  v.controles = n("div", undefined, "com-filtros");
  v.mensaje = n("div"); v.mensaje.setAttribute("aria-live", "polite");
  const scroll = n("div", undefined, "table-responsive"); scroll.tabIndex = 0;
  const table = n("table", undefined, "table table-hover align-middle"); v.head = n("thead"); v.body = n("tbody"); table.append(v.head, v.body); scroll.append(table);
  const pie = n("div", undefined, "com-toolbar mt-3");
  v.resumen = n("span", "", "small");
  v.anterior = boton("Anterior", null, async () => { if (v.pagina > 0) { v.pagina--; await cargar(v); } });
  v.siguiente = boton("Siguiente", null, async () => { if (v.data && v.pagina + 1 < v.data.totalPaginas) { v.pagina++; await cargar(v); } });
  v.exportar = boton("Exportar todos los filtrados", null, () => exportar(v));
  v.exportar.hidden = !puede("com:exportar");
  v.anterior.actualizarEstado = () => { v.anterior.disabled = !v.data || v.pagina === 0; };
  v.siguiente.actualizarEstado = () => { v.siguiente.disabled = !v.data || v.pagina + 1 >= v.data.totalPaginas; };
  v.exportar.actualizarEstado = () => { v.exportar.disabled = !v.data || v.aplicados !== parametros(v).toString(); };
  pie.append(v.resumen, v.anterior, v.siguiente, v.exportar);
  body.append(toolbar, v.kpis, v.controles, v.mensaje, scroll, pie); card.append(body); v.panel.append(card);
  configurar(v); vistas.set(recurso, v); return v;
}
function configurar(v) {
  v.cancelar.forEach(fn => fn()); v.cancelar = []; v.turno++; v.data = null; v.aplicados = null; v.filtros.clear(); v.controles.replaceChildren();
  const prov = v.recurso === "proveedores";
  filtrar(v, "q", prov ? "Buscar RUC, razón social o contacto" : "Buscar orden, proveedor o referencia", "search");
  filtrar(v, "estado", "Estado", "select", prov ? "ACTIVO" : "TODOS", prov ?
    [["TODOS", "Todos"], ["ACTIVO", "Activos"], ["INACTIVO", "Inactivos"]] :
    [["TODOS", "Todos"], ["PENDIENTE", "Pendientes"], ["RECIBIDA", "Recibidas"], ["CANCELADA", "Canceladas"]]);
  if (!prov) {
    const hidden = campo(v.controles, "Proveedor", "hidden"); v.filtros.set("idProveedor", hidden);
    v.cancelar.push(autocomplete(hidden.parentElement, hidden, q => `/ordenes/proveedores?${q}`, v.mensaje));
    hidden.addEventListener("change", () => { v.pagina = 0; cargar(v); });
    filtrar(v, "desde", "Emisión desde", "date"); filtrar(v, "hasta", "Emisión hasta", "date");
  }
  filtrar(v, "orden", "Ordenar", "select", prov ? "nombre,asc" : "fecha,desc", prov ?
    [["nombre,asc", "Nombre ↑"], ["nombre,desc", "Nombre ↓"], ["documento,asc", "Documento ↑"]] :
    [["fecha,desc", "Más recientes"], ["fecha,asc", "Más antiguas"], ["numero,desc", "Número ↓"], ["total,asc", "Importe ↑"], ["total,desc", "Importe ↓"], ["proveedor,asc", "Proveedor ↑"]]);
  const row = n("tr");
  v.columnas = prov ? 7 : 8;
  (prov ? ["RUC / documento histórico", "Nombre o razón social", "Contacto", "Teléfono", "Productos asociados", "Estado", "Acciones"] :
    ["Número de orden", "Proveedor", "Emisión", "Entrega estimada", "Productos", "Importe total", "Estado", "Acciones"]).forEach(t => row.append(n("th", t)));
  v.head.replaceChildren(row); v.body.replaceChildren(); v.kpis.replaceChildren();
  v.anterior.disabled = v.siguiente.disabled = v.exportar.disabled = true;
}
async function cargar(v) {
  if (!puede(v.permiso)) return;
  const turno = ++v.turno, p = parametros(v);
  v.anterior.disabled = v.siguiente.disabled = v.exportar.disabled = true;
  v.panel.setAttribute("aria-busy", "true"); v.mensaje.textContent = v.data ? "Actualizando resultados…" : "Consultando…";
  if (!v.data) {
    const tr = n("tr"), td = n("td"); td.colSpan = v.columnas; td.append(skeleton("tabla", { filas: 6, columnas: v.columnas })); tr.append(td); v.body.replaceChildren(tr);
    v.kpis.replaceChildren(...Array.from({ length: 4 }, () => skeleton("indicador")));
  }
  try {
    const data = await get(`/${v.recurso}?${p}`);
    if (turno !== v.turno) return;
    if (!Array.isArray(data.items) || !data.contadores) throw new Error("Respuesta de Compras incompatible.");
    if (data.totalPaginas > 0 && data.pagina >= data.totalPaginas) { v.pagina = data.totalPaginas - 1; await cargar(v); return; }
    v.data = data; v.aplicados = p.toString(); v.mensaje.replaceChildren(); render(v);
  } catch (e) {
    if (turno !== v.turno) return;
    v.data = null; v.body.replaceChildren(); v.kpis.replaceChildren(); v.resumen.textContent = ""; error(e, v.mensaje);
  } finally {
    if (turno === v.turno) {
      v.panel.removeAttribute("aria-busy"); v.anterior.disabled = !v.data || v.pagina === 0;
      v.siguiente.disabled = !v.data || v.pagina + 1 >= v.data.totalPaginas; v.exportar.disabled = !v.data;
    }
  }
}
function render(v) {
  const prov = v.recurso === "proveedores"; v.body.replaceChildren();
  v.data.items.forEach(item => {
    const tr = n("tr");
    const valores = prov ? [item.documento, item.nombre, item.contacto, item.telefono, item.productos] :
      [item.numero, item.proveedor, item.fechaEmision, item.fechaEntregaEstimada, item.productos, dinero(item.total)];
    valores.forEach(valor => tr.append(n("td", texto(valor)))); const estado = n("td"); estado.append(badge(item.estado)); tr.append(estado);
    const acciones = n("td", undefined, "com-acciones");
    acciones.append(boton("Ver detalle", "eye", () => detalle(v, item.id)));
    if (prov && puede("com:proveedor:gestionar")) {
      acciones.append(boton("Editar", "pencil", () => editarProveedor(v, item.id)), boton("Productos asociados", "box-seam", () => asociaciones(v, item.id)));
      acciones.append(boton(item.estado === "ACTIVO" ? "Desactivar" : "Reactivar", "power", async () => {
        if (!await confirmar({ titulo: "Estado del proveedor", mensaje: `${item.estado === "ACTIVO" ? "Desactivar" : "Reactivar"} a ${item.nombre}?` })) return;
        await api("PATCH", `${base}/proveedores/${item.id}/estado`, { estado: item.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO", versionEsperada: item.version }); await recargar(v);
      }));
    }
    if (!prov && item.editable && item.estado === "PENDIENTE") {
      if (puede("com:orden:editar")) acciones.append(boton("Editar orden", "pencil", () => editarOrden(v, item.id)));
      if (puede("com:orden:recibir")) acciones.append(boton("Confirmar recepción", "box-arrow-in-down", () => recibir(v, item.id)));
      if (puede("com:orden:cancelar")) acciones.append(boton("Cancelar orden", "x-circle", () => cancelar(v, item.id), "btn-outline-danger"));
    }
    if (!prov && item.estado === "RECIBIDA" && puede("com:documento:gestionar")) acciones.append(boton("Gestionar comprobante", "paperclip", () => adjuntar(v, item.id)));
    tr.append(acciones); v.body.append(tr);
  });
  if (!v.data.items.length) { const tr = n("tr"), td = n("td", "Sin resultados.", "text-center text-muted"); td.colSpan = v.columnas; tr.append(td); v.body.append(tr); }
  const indicadores = prov ? [["total", "Proveedores"], ["activos", "Activos"], ["inactivos", "Inactivos"], ["pendientes", "Con órdenes pendientes"]] :
    [["total", "Órdenes"], ["pendientes", "Pendientes"], ["recibidas", "Recibidas"], ["canceladas", "Canceladas"]];
  v.kpis.replaceChildren(...indicadores.map(([k, label]) => { const div = n("div", undefined, "com-kpi"); div.append(n("span", label), n("strong", texto(v.data.contadores[k]))); return div; }));
  v.resumen.textContent = `${v.data.totalElementos} resultados · Página ${v.data.totalPaginas ? v.pagina + 1 : 0} de ${v.data.totalPaginas} · 20 por página`;
}
function activa() { return [...vistas.values()].find(v => v.panel.classList.contains("active")); }
async function recargar(v) { vistas.forEach(otra => { otra.turno++; otra.data = null; }); await cargar(v); }
async function exportar(v) {
  if (!v.data || v.aplicados !== parametros(v).toString()) return;
  const blob = await api("GET", `${base}/${v.recurso}/exportacion?${v.aplicados}`, undefined, { fresco: true, respuesta: "blob" });
  descargar(blob, `${v.recurso}.csv`);
}
function descargar(blob, nombre) {
  const url = URL.createObjectURL(blob), a = n("a"); a.href = url; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function abrir(titulo, ancho = "xl") {
  if (modal) throw new Error("Cierra la ventana actual antes de continuar.");
  const origen = document.activeElement;
  const el = n("div", undefined, "modal fade"); el.tabIndex = -1; el.setAttribute("aria-labelledby", "com-modal-titulo");
  const dialog = n("div", undefined, `modal-dialog modal-${ancho} modal-dialog-scrollable`), head = n("div", undefined, "modal-header");
  const h = n("h2", titulo, "modal-title fs-5"); h.id = "com-modal-titulo";
  const cerrar = n("button", undefined, "btn-close"); cerrar.type = "button"; cerrar.setAttribute("data-bs-dismiss", "modal"); cerrar.setAttribute("aria-label", "Cerrar");
  head.append(h, cerrar);
  const body = n("div", undefined, "modal-body"), form = n("form", undefined, "modal-content ui-modal-desplazable"), mensaje = n("div"), pie = n("div", undefined, "modal-footer");
  mensaje.setAttribute("aria-live", "polite");
  const cancelar = n("button", "Cancelar", "btn btn-secondary"); cancelar.type = "button"; cancelar.setAttribute("data-bs-dismiss", "modal");
  const guardar = n("button", "Guardar", "btn btn-primary"); guardar.type = "submit";
  pie.append(cancelar, guardar); body.append(mensaje); form.append(head, body, pie); dialog.append(form); el.append(dialog); document.body.append(el);
  const instancia = new bootstrap.Modal(el, { backdrop: "static" });
  const actual = { el, form, body, guardar, instancia, error: mensaje, limpiar: [] }; modal = actual;
  el.addEventListener("hidden.bs.modal", () => { actual.limpiar.forEach(fn => fn()); instancia.dispose(); el.remove(); if (modal === actual) modal = null; if (origen?.isConnected) origen.focus(); }, { once: true });
  instancia.show(); return actual;
}
function guardarFormulario(m, enviar, titulo = "Guardar") {
  m.guardar.textContent = titulo;
  let huella, clave;
  m.form.addEventListener("submit", async e => {
    e.preventDefault(); if (!m.form.reportValidity() || m.guardar.disabled) return;
    m.error.replaceChildren();
    const controles = [...m.form.querySelectorAll("input,select,textarea,button")].map(el => [el, el.disabled]);
    const impedir = e => e.preventDefault();
    try {
      await conBotonCargando(m.guardar, async () => {
        controles.forEach(([el]) => { el.disabled = true; }); m.el.addEventListener("hide.bs.modal", impedir);
        await enviar(body => { const serial = JSON.stringify(body); if (serial !== huella) { clave = crypto.randomUUID(); huella = serial; } return clave; });
        m.el.removeEventListener("hide.bs.modal", impedir); m.instancia.hide();
        toast("Operación confirmada por el servidor.", { tipo: "exito" });
      }, "Guardando…");
    } catch (e) { error(e, m.error); }
    finally { m.el.removeEventListener("hide.bs.modal", impedir); controles.forEach(([el, disabled]) => { el.disabled = disabled; }); }
  });
}
/** Autocomplete remoto, 20 por página, sin seleccionar por coincidencias ambiguas. */
function autocomplete(label, hidden, ruta, destino, seleccionado, inicial, opciones = {}) {
  hidden.type = "hidden"; const q = n("input", undefined, "form-control"), lista = n("div", undefined, "com-opciones");
  q.type = "search"; q.placeholder = "Buscar y seleccionar…"; q.value = inicial?.nombre || ""; hidden.value = inicial?.id ?? "";
  q.setAttribute("role", "combobox"); q.setAttribute("aria-expanded", "false"); q.setAttribute("aria-label", label.firstChild?.textContent || "Buscar");
  lista.setAttribute("role", "listbox"); lista.hidden = true; label.append(q, lista); label.classList.add("com-autocomplete");
  let turno = 0, timer, pagina = 0;
  async function buscar(append = false) {
    if (q.disabled) return;
    const actual = ++turno, params = new URLSearchParams({ q: q.value, pagina });
    try {
      const data = await get(ruta(params));
      if (actual !== turno || !q.isConnected) return;
      if (!append) lista.replaceChildren();
      lista.hidden = false; q.setAttribute("aria-expanded", "true");
      if (!data.items.length) lista.append(n("p", "Sin coincidencias", "small text-muted"));
      data.items.forEach(item => {
        const b = boton(item.nombre, null, async () => {
          if (opciones.antesSeleccionar && !await opciones.antesSeleccionar(item)) return;
          turno++; clearTimeout(timer); hidden.value = item.id; q.value = item.nombre; lista.hidden = true; q.setAttribute("aria-expanded", "false");
          q.setCustomValidity("");
          hidden.dispatchEvent(new Event("change", { bubbles: true })); await seleccionado?.(item);
        });
        b.setAttribute("role", "option"); lista.append(b);
      });
      if (pagina + 1 < data.totalPaginas) lista.append(boton("Más resultados", null, async () => { pagina++; await buscar(true); }));
    } catch (e) { if (actual === turno && q.isConnected) error(e, destino); }
  }
  q.addEventListener("focus", () => { pagina = 0; buscar(); });
  q.addEventListener("input", () => {
    clearTimeout(timer); turno++;
    if (opciones.conservarSeleccion) { q.setCustomValidity("Selecciona un proveedor de los resultados."); opciones.alEscribir?.(); }
    else {
      const habia = hidden.value; hidden.value = ""; seleccionado?.(null);
      if (habia) hidden.dispatchEvent(new Event("change", { bubbles: true }));
    }
    timer = setTimeout(() => { pagina = 0; buscar(); }, 300);
  });
  q.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); lista.querySelector("button")?.focus(); }
    if (e.key === "Escape") { lista.hidden = true; q.setAttribute("aria-expanded", "false"); }
  });
  label.addEventListener("focusout", () => setTimeout(() => { if (!label.contains(document.activeElement)) { lista.hidden = true; q.setAttribute("aria-expanded", "false"); } }, 150));
  const limpiar = () => { clearTimeout(timer); turno++; };
  limpiar.habilitar = habilitado => { limpiar(); q.disabled = !habilitado; lista.hidden = true; q.setAttribute("aria-expanded","false"); };
  limpiar.establecer = item => {
    limpiar(); hidden.value=item?.id??"";q.value=item?.nombre??"";q.setCustomValidity("");
    lista.replaceChildren();lista.hidden=true;q.setAttribute("aria-expanded","false");
  };
  return limpiar;
}
function documentoCampos(m) {
  const g = grupo(m.body, "Comprobante opcional"), tipo = campo(g, "Tipo", "select", "FACTURA", [["BOLETA", "Boleta"], ["FACTURA", "Factura"], ["GUIA_REMISION", "Guía de remisión"], ["DOCUMENTO_ENTREGA", "Documento de entrega"], ["OTRO", "Otro"]]);
  const numero = campo(g, "Número de documento (opcional)"); numero.maxLength = 50;
  const archivo = campo(g, "Fotografía JPG, PNG o WebP (hasta 4 MB)", "file"); archivo.accept = "image/jpeg,image/png,image/webp";
  const preview = n("div"); g.append(preview); let url;
  m.limpiar.push(() => { if (url) URL.revokeObjectURL(url); });
  archivo.addEventListener("change", () => {
    if (url) URL.revokeObjectURL(url); preview.replaceChildren(); const file = archivo.files[0]; if (!file) return;
    if (file.size > 4 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { archivo.value = ""; m.error.textContent = "Utiliza JPG, PNG o WebP de hasta 4 MB."; return; }
    url = URL.createObjectURL(file); const img = n("img", undefined, "com-documento"); img.src = url; img.alt = "Vista previa del comprobante"; preview.append(img);
  });
  g.append(n("p", "Al sustituir se conserva la versión anterior. Acceso autenticado, fuera de la biblioteca comercial.", "small text-muted"));
  return async () => {
    const file = archivo.files[0]; if (!file) return undefined;
    const contenido = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1]); reader.onerror = () => reject(new Error("No se pudo leer el archivo.")); reader.readAsDataURL(file); });
    return { tipo: tipo.value, numero: numero.value.trim() || null, archivoBase64: contenido };
  };
}
function tablaProductos(contenedor, detalles) {
  const scroll = n("div", undefined, "table-responsive"), table = n("table", undefined, "table align-middle"), head = n("thead"), tr = n("tr"), body = n("tbody");
  ["Imagen", "Producto", "Unidad base", "Cantidad", "Costo unitario", "Subtotal"].forEach(t => tr.append(n("th", t))); head.append(tr);
  detalles.forEach(d => {
    const row = n("tr"), img = n("td"); img.append(foto(d)); row.append(img);
    [d.nombre, d.unidad, d.cantidad, dinero(d.costoUnitario), dinero(d.subtotal ?? Number(d.cantidad) * Number(d.costoUnitario))].forEach(v => row.append(n("td", texto(v)))); body.append(row);
  });
  table.append(head, body); scroll.append(table); contenedor.append(scroll);
}
async function editarOrden(v, id) {
  const item = id ? await get(`/ordenes/${id}`) : null, m = abrir(item ? `Editar ${item.numero}` : "Nueva orden de compra");
  const g = grupo(m.body, "Información general");
  const proveedor = campo(g, "Proveedor", "hidden"); proveedor.required = true;
  let proveedorActual=item?{id:item.idProveedor,nombre:item.proveedor}:null, buscandoProveedor=false;
  let productosProveedor, proveedorBuscador;
  const confirmarCambio = nuevo => {
    if(!detalles.length || String(nuevo.id)===String(proveedorActual?.id))return Promise.resolve(true);
    buscandoProveedor=true;proveedorBuscador.habilitar(false);habilitarProductos(false);m.guardar.disabled=true;
    return new Promise(resolve=>{
      const aviso=n("div",undefined,"alert alert-warning");aviso.setAttribute("role","alert");
      aviso.append(n("p","Cambiar de proveedor retirará los productos agregados. ¿Deseas continuar?"));
      const resolver=aceptar=>{
        aviso.remove();buscandoProveedor=false;proveedorBuscador.habilitar(true);m.guardar.disabled=false;
        if(!aceptar){proveedorBuscador.establecer(proveedorActual);habilitarProductos(!!proveedorActual);}
        resolve(aceptar);
      };
      aviso.append(boton("Conservar proveedor",null,()=>resolver(false)),
        boton("Cambiar proveedor y retirar productos",null,()=>resolver(true),"btn-outline-danger"));
      g.append(aviso);m.limpiar.push(()=>{aviso.remove();resolve(false);});
    });
  };
  proveedorBuscador=autocomplete(proveedor.parentElement,proveedor,q=>`/ordenes/proveedores?${q}`,m.error,async nuevo=>{
    if(String(nuevo.id)!==String(proveedorActual?.id)){detalles=[];renderDetalle();}
    proveedorActual=nuevo;await cargarAsociados();
  },proveedorActual,{conservarSeleccion:true,antesSeleccionar:confirmarCambio,alEscribir:()=>{consultaProveedor++;habilitarProductos(false);}});
  m.limpiar.push(proveedorBuscador);
  const emision = campo(g, "Fecha de emisión", "date", item?.fechaEmision || hoy()); emision.required = true; emision.max = hoy();
  const entrega = campo(g, "Entrega estimada (opcional)", "date", item?.fechaEntregaEstimada);
  campo(g, "Responsable", "text", sesion.logeo || sesion.usuario || "Sesión autenticada").disabled = true;
  const referencia = campo(g, "Documento de referencia (opcional)", "text", item?.referencia); referencia.maxLength = 50;
  const observaciones = campo(g, "Observaciones", "text", item?.observaciones); observaciones.maxLength = 200;
  const productos = grupo(m.body, "Productos de la orden"), selector = campo(productos, "Buscar producto base", "hidden");
  let elegido, detalles = (item?.detalles || []).map(d => ({ ...d, id: d.idProducto }));
  productosProveedor=autocomplete(selector.parentElement, selector, q => `/productos?${q}&asociados=true&idProveedor=${encodeURIComponent(proveedor.value)}`, m.error, p => {
    elegido = p; if (p) { costo.value = p.costo ?? ""; cantidad.step = "1"; cantidad.value = 1; }
  });
  m.limpiar.push(productosProveedor);
  const ayudaProveedor=n("p","Selecciona primero un proveedor.","small text-muted");productos.append(ayudaProveedor);
  const cantidad = campo(productos, "Cantidad (unidades)", "number", 1); cantidad.min = "1"; cantidad.step = "1";
  const costo = campo(productos, "Costo unitario de adquisición", "number"); costo.min = 0; costo.step = "0.01"; costo.max = "99999999.99";
  const agregarProducto=boton("Agregar producto", null, () => {
    if(!proveedorActual || buscandoProveedor)throw new Error("Selecciona un proveedor confirmado.");
    if (!elegido || !cantidad.reportValidity() || !costo.reportValidity() || !cantidad.value || costo.value === "") throw new Error("Selecciona producto, cantidad y costo válidos.");
    if (detalles.some(d => d.id === elegido.id)) throw new Error("El producto ya está en la orden; modifica su cantidad en la tabla.");
    detalles.push({ ...elegido, cantidad: Number(cantidad.value), costoUnitario: Number(costo.value) }); renderDetalle();
  });
  const lista = n("div");productos.append(agregarProducto,lista);
  function habilitarProductos(habilitado) {
    productosProveedor?.habilitar(habilitado);cantidad.disabled=costo.disabled=agregarProducto.disabled=!habilitado;
    elegido=null;productosProveedor?.establecer(null);
  }
  let consultaProveedor=0;
  m.limpiar.push(()=>consultaProveedor++);
  async function cargarAsociados() {
    const turno=++consultaProveedor;habilitarProductos(false);
    if(!proveedorActual){ayudaProveedor.textContent="Selecciona primero un proveedor.";return;}
    ayudaProveedor.textContent="Consultando productos asociados…";
    try {
      const data=await get(`/productos?asociados=true&q=&idProveedor=${encodeURIComponent(proveedorActual.id)}&pagina=0`);
      if(turno!==consultaProveedor || !m.el.isConnected)return;
      const tiene=data.totalElementos>0;habilitarProductos(tiene);
      ayudaProveedor.textContent=tiene?"Solo productos activos asociados al proveedor. Costos finales de adquisición, sin recargo automático de IGV.":
        "El proveedor no tiene productos activos asociados aptos para la orden. Configura las asociaciones antes de continuar.";
    }catch(e){if(turno===consultaProveedor){error(e,m.error);ayudaProveedor.textContent="No se pudo verificar la asociación; vuelve a seleccionar el proveedor.";}}
  }
  const resumen = grupo(m.body, "Resumen"), total = n("p"), unidades = n("p"); resumen.append(total, unidades, n("p", "Registrar la orden no modifica existencias, costos, lotes ni Caja.", "small text-muted"));
  function renderDetalle() {
    lista.replaceChildren();
    detalles.forEach(d => {
      const row = n("div", undefined, "com-linea"); row.append(foto(d), n("strong", d.nombre), n("span", d.unidad));
      const q = campo(row, "Cantidad (unidades)", "number", d.cantidad); q.min = "1"; q.step = "1"; q.required = true;
      const c = campo(row, "Costo unitario", "number", d.costoUnitario); c.min = 0; c.max = "99999999.99"; c.step = "0.01"; c.required = true;
      const sub = n("span", dinero(d.cantidad * d.costoUnitario));
      const actualizar = () => { d.cantidad = Number(q.value); d.costoUnitario = Number(c.value); sub.textContent = dinero(d.cantidad * d.costoUnitario); resumenOrden(); };
      q.addEventListener("input", actualizar); c.addEventListener("input", actualizar);
      row.append(sub, boton("Retirar producto", "trash", () => { detalles = detalles.filter(x => x !== d); renderDetalle(); }, "btn-outline-danger")); lista.append(row);
    });
    resumenOrden();
  }
  function resumenOrden() {
    total.textContent = `${detalles.length} productos diferentes · Total estimado: ${dinero(detalles.reduce((s, d) => s + Math.round(d.cantidad * d.costoUnitario * 100) / 100, 0))}`;
    const grupos = new Map(); detalles.forEach(d => grupos.set(d.unidad, (grupos.get(d.unidad) || 0) + d.cantidad));
    unidades.textContent = [...grupos].map(([u, q]) => `${q} ${u}`).join(" · ");
  }
  renderDetalle(); await cargarAsociados(); const documento = puede("com:documento:gestionar") ? documentoCampos(m) : null;
  guardarFormulario(m, async uuid => {
    if (buscandoProveedor || !proveedorActual || String(proveedor.value)!==String(proveedorActual.id) || !detalles.length) throw new Error("Selecciona proveedor confirmado y al menos un producto.");
    const body = { idProveedor: Number(proveedor.value), fechaEmision: emision.value, fechaEntregaEstimada: entrega.value || null, referencia: referencia.value.trim() || null, observaciones: observaciones.value.trim() || null,
      detalles: detalles.map(d => ({ idProducto: d.id, cantidad: d.cantidad, costoUnitario: d.costoUnitario })), ...(item ? { versionEsperada: item.version } : {}), documento: await documento?.() };
    await api(item ? "PUT" : "POST", `${base}/ordenes${item ? `/${item.id}` : ""}`, body, item ? {} : { headers: { "Idempotency-Key": uuid(body) } }); await recargar(v);
  }, item ? "Guardar orden pendiente" : "Registrar orden");
}
async function recibir(v, id) {
  const item = await get(`/ordenes/${id}`), almacenes = await get("/almacenes"), m = abrir(`Confirmar recepción · ${item.numero}`);
  const g = grupo(m.body, "Recepción conforme"); g.append(n("p", `Proveedor: ${item.proveedor}`));
  const fecha = campo(g, "Fecha de recepción", "date", hoy()); fecha.required = true; fecha.max = hoy(); fecha.min = item.fechaEmision;
  const almacen = campo(g, "Almacén de recepción", "select", almacenes.length === 1 ? almacenes[0].id : "", [["", "Seleccionar"], ...almacenes.map(a => [a.id, a.nombre])]); almacen.required = true;
  tablaProductos(g, item.detalles); g.append(n("strong", `Total de adquisición: ${dinero(item.total)}`), n("p", "Si existen diferencias, cancela esta ventana y corrige la orden pendiente antes de recibir.", "small text-muted"));
  const partidas = new Map();
  item.detalles.filter(d => d.controlVencimiento).forEach(d => {
    const grupoLotes = grupo(m.body, `Lotes y vencimientos · ${d.nombre}`), lista = n("div"), registros = []; partidas.set(d.idProducto, registros);
    function agregar() {
      const row = n("div", undefined, "com-linea"), cantidad = campo(row, "Cantidad", "number", registros.length ? "" : d.cantidad);
      cantidad.required = true; cantidad.min = "1"; cantidad.step = "1";
      const vencimiento = campo(row, "Vencimiento", "date"); vencimiento.required = true; vencimiento.min = fecha.value;
      const fabricante = campo(row, "Lote del fabricante (opcional)"); fabricante.maxLength = 30;
      const registro = { cantidad, vencimiento, fabricante }; registros.push(registro);
      row.append(boton("Retirar lote", "trash", () => { registros.splice(registros.indexOf(registro), 1); row.remove(); }, "btn-outline-danger")); lista.append(row);
    }
    grupoLotes.append(n("p", `La suma debe ser ${d.cantidad} ${d.unidad}. Sin recepciones parciales.`), lista, boton("Agregar lote", null, agregar)); agregar();
  });
  const documento = puede("com:documento:gestionar") ? documentoCampos(m) : null;
  const conforme = campo(m.body, "Confirmo que se recibió conforme la totalidad de productos, cantidades y costos", "checkbox"); conforme.className = "form-check-input ms-2"; conforme.required = true;
  guardarFormulario(m, async uuid => {
    const lotes = [];
    partidas.forEach((registros, producto) => {
      const d = item.detalles.find(d => d.idProducto === producto);
      if (registros.some(r => !Number.isSafeInteger(Number(r.cantidad.value))) ||
          registros.reduce((s, r) => s + Number(r.cantidad.value), 0) !== Number(d.cantidad)) throw new Error(`Revisa las cantidades enteras y la suma de lotes de ${d.nombre}.`);
      registros.forEach(r => lotes.push({ idProducto: producto, cantidad: Number(r.cantidad.value), vencimiento: r.vencimiento.value, fabricante: r.fabricante.value.trim() || null }));
    });
    const body = { versionEsperada: item.version, idAlmacen: Number(almacen.value), fechaRecepcion: fecha.value, conforme: conforme.checked, lotes, documento: await documento?.() };
    await api("POST", `${base}/ordenes/${id}/recepcion`, body, { headers: { "Idempotency-Key": uuid(body) } }); await recargar(v);
  }, "Confirmar recepción");
}
async function cancelar(v, id) {
  const item = await get(`/ordenes/${id}`), m = abrir(`Cancelar ${item.numero}`);
  m.body.append(n("p", "La orden conservará su historial. No se modificarán existencias ni Caja."));
  const motivo = campo(m.body, "Motivo de cancelación"); motivo.required = true; motivo.maxLength = 200;
  guardarFormulario(m, async () => { await api("POST", `${base}/ordenes/${id}/cancelacion`, { versionEsperada: item.version, motivo: motivo.value.trim() }); await recargar(v); }, "Confirmar cancelación");
}
async function adjuntar(v, id) {
  const item = await get(`/ordenes/${id}`), m = abrir(`Comprobante · ${item.numero}`);
  m.body.append(n("p", "Esta operación no modifica importes, productos ni existencias."));
  const documento = documentoCampos(m);
  guardarFormulario(m, async () => {
    const archivo = await documento(); if (!archivo) throw new Error("Selecciona una fotografía.");
    await api("POST", `${base}/ordenes/${id}/documentos`, { versionEsperada: item.version, documento: archivo }); await recargar(v);
  }, "Guardar comprobante");
}
function informacion(contenedor, datos) {
  const dl = n("dl", undefined, "com-detalle");
  Object.entries(datos).forEach(([k, v]) => dl.append(n("dt", k), n("dd", texto(v)))); contenedor.append(dl);
}
async function detalle(v, id) {
  const item = await get(`/${v.recurso}/${id}`), prov = v.recurso === "proveedores", m = abrir(prov ? `Proveedor · ${item.nombre}` : item.numero);
  m.guardar.hidden = true; m.form.addEventListener("submit", e => e.preventDefault());
  if (prov) {
    informacion(m.body, { "RUC / documento histórico": item.documento, "Nombre o razón social": item.nombre, Contacto: item.contacto, Teléfono: item.telefono, Correo: item.email,
      "Dirección fiscal": item.direccionFiscal, Estado: etiquetasEstado[item.estado]?.[0], "Productos asociados": item.productos,
      "Compras recibidas": item.compras.recibidas, "Órdenes pendientes": item.pendientes, "Adquisiciones acumuladas (no pagos)": dinero(item.compras.acumulado) });
    if (puede("com:proveedor:gestionar")) m.body.append(boton("Gestionar productos asociados", null, () => {
      m.el.addEventListener("hidden.bs.modal", () => asociaciones(v, id).catch(e => error(e, v.mensaje)), { once: true }); m.instancia.hide();
    }));
    const asociados = grupo(m.body, "Productos asociados");
    let pagina = 0;
    const lista = n("div"), mas = boton("Más productos", null, async () => { pagina++; await cargarAsociados(true); }); asociados.append(lista, mas);
    async function cargarAsociados(append = false) {
      const data = await get(`/proveedores/${id}/productos?asociados=true&pagina=${pagina}`);
      if (!append) lista.replaceChildren();
      data.items.forEach(p => { const row = n("div", undefined, "com-linea"); row.append(foto(p), n("strong", p.nombre), n("span", p.unidad)); lista.append(row); });
      mas.hidden = pagina + 1 >= data.totalPaginas;
    }
    await cargarAsociados();
    const historial = grupo(m.body, "Órdenes recientes");
    item.ordenes.forEach(o => {
      const row = n("div", undefined, "com-linea"); row.append(n("strong", o.numero), n("span", o.fechaEmision), n("span", dinero(o.total)), badge(o.estado));
      if (puede("com:orden:ver")) row.append(boton("Ver orden", "eye", () => { m.el.addEventListener("hidden.bs.modal", () => detalle(vistas.get("ordenes"), o.id).catch(e => error(e, v.mensaje)), { once: true }); m.instancia.hide(); }));
      historial.append(row);
    });
  } else {
    informacion(m.body, { Orden: item.numero, Estado: etiquetasEstado[item.estado]?.[0], Proveedor: item.proveedor, Documento: item.proveedorDetalle.documento,
      Contacto: item.proveedorDetalle.contacto, Teléfono: item.proveedorDetalle.telefono, Correo: item.proveedorDetalle.email, "Dirección fiscal": item.proveedorDetalle.direccionFiscal,
      Emisión: item.fechaEmision, "Entrega estimada": item.fechaEntregaEstimada, Recepción: item.fechaRecepcion, Responsable: item.responsables.registro,
      "Recibido por": item.responsables.recepcion, Referencia: item.referencia, Observaciones: item.observaciones });
    tablaProductos(m.body, item.detalles); m.body.append(n("strong", `Total: ${dinero(item.total)}`));
    const lotes = grupo(m.body, "Lotes y vencimientos");
    if (!item.lotes.length) lotes.append(n("p", "Sin lotes registrados."));
    item.lotes.forEach(l => informacion(lotes, { Producto: l.producto, "Lote interno": l.codigo, Fabricante: l.fabricante, Cantidad: l.cantidad, Vencimiento: l.vencimiento }));
    const docs = grupo(m.body, "Comprobantes");
    if (!item.documentos.length) docs.append(n("p", "Sin documento adjunto."));
    item.documentos.forEach(d => docs.append(boton(`${d.tipo.replaceAll("_", " ")} ${d.numero || ""}${d.vigente ? " · Vigente" : " · Sustituido"}`, null, async () => {
      const blob = await api("GET", `${base}/ordenes/${id}/documentos/${d.id}`, undefined, { fresco: true, respuesta: "blob" });
      const url = URL.createObjectURL(blob), img = n("img", undefined, "com-documento"); img.src = url; img.alt = `Comprobante ${d.numero || ""}`;
      docs.append(img); m.limpiar.push(() => URL.revokeObjectURL(url));
    })));
    if (item.estado === "CANCELADA") informacion(m.body, { Cancelación: item.responsables.fechaCancelacion, "Cancelado por": item.responsables.cancelacion, Motivo: item.responsables.motivoCancelacion });
  }
}
async function editarProveedor(v, id) {
  const item = id ? await get(`/proveedores/${id}`) : null, m = abrir(item ? "Editar proveedor" : "Nuevo proveedor", "lg"), g = grupo(m.body, "Identificación fiscal");
  const documento = campo(g, "RUC", "text", /^[0-9]{11}$/.test(item?.documento || "") ? item.documento : "");
  documento.required = true; documento.inputMode = "numeric"; documento.maxLength = 11; documento.pattern = "[0-9]{11}";
  if (item && !/^[0-9]{11}$/.test(item.documento || "")) g.append(n("p", "Registro histórico sin RUC. Introduce el RUC fiscal para actualizarlo; no se eliminarán los datos anteriores.", "small text-muted"));
  const resultado = n("p", "No verificado en esta consulta.", "small text-muted"); resultado.setAttribute("aria-live", "polite");
  const nombre = campo(g, "Nombre o razón social", "text", item?.nombre); nombre.required = true; nombre.maxLength = 240;
  const direccionFiscal = campo(g, "Dirección fiscal", "text", item?.direccionFiscal); direccionFiscal.maxLength = 150;
  let generacion = 0;
  const invalidar = () => { generacion++; resultado.textContent = "Documento modificado: sin verificación vigente. Puedes completar el registro manualmente."; };
  documento.addEventListener("input", invalidar);
  const consultar = boton("Consultar", null, async () => {
    const numero = documento.value.trim(), turno = ++generacion;
    if (!/^[0-9]{11}$/.test(numero)) throw new Error("El RUC debe contener 11 dígitos.");
    resultado.textContent = "Consultando Factiliza…";
    try {
      const data = await api("GET", `/api/personas/consultar-ruc/${encodeURIComponent(numero)}`, undefined, { fresco: true });
      if (turno !== generacion || !m.el.isConnected) return;
      if (!data.success || !data.data) throw new Error("Consulta no satisfactoria.");
      const d = data.data;
      const asignar = (input, valor) => {
        if (typeof valor !== "string" || !valor.trim()) return;
        if (valor.length > input.maxLength) throw new Error("La respuesta supera el tamaño permitido; completa el dato manualmente.");
        input.value = valor;
      };
      asignar(nombre, d.nombre_o_razon_social);
      asignar(direccionFiscal, d.direccion_completa || d.direccion);
      resultado.textContent = `Consulta satisfactoria para ${numero}.${d.estado ? ` Estado tributario: ${d.estado}.` : ""}${d.condicion ? ` Condición tributaria: ${d.condicion}.` : ""} El estado interno del proveedor es independiente.`;
    } catch (e) {
      if (turno !== generacion) return;
      resultado.textContent = `Sin verificación: ${e.mensaje || e.message}. Puedes registrar manualmente.`; if (e.status === 401) error(e, m.error);
    }
  });
  g.append(consultar, resultado);
  const comercial = grupo(m.body, "Información de contacto");
  const contacto = campo(comercial, "Encargado o representante comercial", "text", item?.contacto); contacto.maxLength = 80;
  const telefono = campo(comercial, "Teléfono", "tel", item?.telefono); telefono.maxLength = 15;
  const email = campo(comercial, "Correo electrónico", "email", item?.email); email.maxLength = 50;
  guardarFormulario(m, async () => {
    const body = { numeroDocumento: documento.value.trim(), nombre: nombre.value.trim(),
      contacto: contacto.value.trim() || null, telefono: telefono.value.trim() || null, email: email.value.trim() || null,
      direccionFiscal: direccionFiscal.value.trim() || null,
      ...(item ? { versionEsperada: item.version } : {}) };
    await api(item ? "PUT" : "POST", `${base}/proveedores${item ? `/${id}` : ""}`, body); await recargar(v);
  }, item ? "Guardar proveedor" : "Registrar proveedor activo");
}
async function asociaciones(v, id) {
  const item = await get(`/proveedores/${id}`), m = abrir(`Productos asociados · ${item.nombre}`);
  const filtros = grupo(m.body, "Buscar productos base"), q = campo(filtros, "Nombre, código comercial o interno", "search"), solo = campo(filtros, "Mostrar", "select", "false", [["false", "Buscar activos"], ["true", "Solo asociados"]]);
  const lista = n("div"), pie = n("div", undefined, "com-toolbar"), seleccion = grupo(m.body, "Productos seleccionados"), contador = n("p"), elegidos = n("div");
  // Resultados antes de la selección; esta última no depende de la página ni de la búsqueda.
  m.body.insertBefore(lista, seleccion); m.body.insertBefore(pie, seleccion); seleccion.append(contador, elegidos);
  const seleccionados = new Map(), originales = new Set();
  let pagina = 0, turno = 0, timer, data, cargado = false;
  function renderSeleccion() {
    contador.textContent = `${seleccionados.size} productos seleccionados`;
    elegidos.replaceChildren();
    seleccionados.forEach(p => {
      const row = n("div", undefined, "com-linea");
      row.append(foto(p), n("strong", p.nombre), n("span", p.unidad || "Unidad sin configurar"),
        boton("Retirar producto", "trash", () => { seleccionados.delete(p.id); renderSeleccion(); renderResultados(); }, "btn-outline-danger"));
      elegidos.append(row);
    });
    if (!seleccionados.size) elegidos.append(n("p", "Sin productos seleccionados.", "small text-muted"));
  }
  function renderResultados() {
    lista.replaceChildren();
    if (!data) { lista.append(n("p", "Escribe para buscar productos o utiliza Solo asociados.", "small text-muted")); return; }
    data.items.forEach(p => {
      const row = n("div", undefined, "com-linea"), agregado = seleccionados.has(p.id);
      row.append(foto(p), n("strong", p.nombre), n("span", p.categoria), n("span", p.unidad || "Unidad sin configurar"));
      const agregar = boton(agregado ? "Agregado" : "Agregar", null, () => {
        if (!seleccionados.has(p.id)) seleccionados.set(p.id, p);
        renderSeleccion(); renderResultados();
      }, "btn-outline-primary ms-auto");
      agregar.disabled = agregado || p.activo === false; row.append(agregar); lista.append(row);
    });
    if (!data.items.length) lista.append(n("p", "Sin resultados."));
  }
  const anterior = boton("Anterior", null, async () => { if (pagina > 0) { pagina--; await cargarProductos(); } });
  const siguiente = boton("Siguiente", null, async () => { if (data && pagina + 1 < data.totalPaginas) { pagina++; await cargarProductos(); } }); pie.append(anterior, siguiente);
  anterior.disabled = siguiente.disabled = true;
  anterior.actualizarEstado = () => { anterior.disabled = !data || pagina === 0; };
  siguiente.actualizarEstado = () => { siguiente.disabled = !data || pagina + 1 >= data.totalPaginas; };
  async function cargarProductos() {
    const actual = ++turno; anterior.disabled = siguiente.disabled = true;
    if (!q.value.trim() && solo.value !== "true") { data = null; renderResultados(); return; }
    lista.replaceChildren(skeleton("tabla", { columnas: 5 }));
    try {
      const respuesta = await get(`/proveedores/${id}/productos?${new URLSearchParams({ q: q.value, pagina, asociados: solo.value })}`);
      if (actual !== turno || !m.el.isConnected) return; data = respuesta; renderResultados();
    } catch (e) { if (actual === turno) error(e, m.error); }
    finally { if (actual === turno) { anterior.disabled = pagina === 0; siguiente.disabled = !data || pagina + 1 >= data.totalPaginas; } }
  }
  q.addEventListener("input", () => { clearTimeout(timer); turno++; timer = setTimeout(() => { pagina = 0; cargarProductos(); }, 300); });
  solo.addEventListener("change", () => { pagina = 0; cargarProductos(); });
  m.limpiar.push(() => { clearTimeout(timer); turno++; });
  m.guardar.disabled = q.disabled = solo.disabled = true; contador.textContent = "Cargando asociaciones existentes…"; renderResultados();
  try {
    // Se recuperan exclusivamente asociaciones existentes, nunca todo el catálogo.
    let paginaInicial = 0, paginas = 1;
    while (paginaInicial < paginas && m.el.isConnected) {
      const asociados = await get(`/proveedores/${id}/productos?asociados=true&pagina=${paginaInicial}`);
      if (!m.el.isConnected) return;
      asociados.items.forEach(p => { originales.add(p.id); seleccionados.set(p.id, p); });
      paginas = asociados.totalPaginas; paginaInicial++;
    }
    cargado = true; renderSeleccion(); m.guardar.disabled = false;
  } catch (e) { error(e, m.error); }
  finally { q.disabled = solo.disabled = false; }
  guardarFormulario(m, async () => {
    if (!cargado) throw new Error("No se cargaron todas las asociaciones; cierra y vuelve a abrir.");
    const agregar = [...seleccionados.keys()].filter(id => !originales.has(id));
    const retirar = [...originales].filter(id => !seleccionados.has(id));
    await api("PATCH", `${base}/proveedores/${id}/productos`, { versionEsperada: item.version, agregar, retirar }); await recargar(v);
  }, "Guardar asociaciones");
}

async function iniciar() {
  try {
    sesion = await obtenerSesion();
    const ordenes = crearVista("ordenes", "pane-ordenes-compra", "com:orden:ver");
    const proveedores = crearVista("proveedores", "pane-proveedores", "com:proveedor:ver");
    document.querySelectorAll('[data-bs-toggle="tab"]').forEach(tab => tab.addEventListener("shown.bs.tab", () => { const v = activa(); if (v && !v.data) cargar(v); }));
    const elegida = location.hash === "#pane-proveedores" ? proveedores : ordenes;
    const v = puede(elegida.permiso) ? elegida : [...vistas.values()].find(x => puede(x.permiso));
    if (v) { bootstrap.Tab.getOrCreateInstance(document.querySelector(`[data-bs-target="#${v.panel.id}"]`)).show(); await cargar(v); }
  } catch (e) { const destino = n("div"); document.querySelector("main").append(destino); error(e, destino); }
}
iniciar();
