import { api, obtenerSesion } from "../login/login.js";
import { botonLimpiarFiltros, conBotonCargando, toast } from "../assets/componentes-ui.js";
import { nombres,campos,permite,el,titulo,hoyLima,rango,indicadores,graficos,tabla,errorVisible,carga,descargar } from "../assets/analitica-ui.js";

const main=document.querySelector("main"),cabeceraMovil=main.querySelector("header");
const nav=el("nav",null,"nav nav-tabs flex-nowrap overflow-auto mb-3");
nav.setAttribute("aria-label","Apartados de Reportes");
const encabezado=el("div",null,"d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 ana-encabezado"),tituloReporte=el("h1","Reportes","h4 mb-0"),exportaciones=el("div",null,"d-flex flex-wrap gap-2");
const excel=el("button","Excel (.xlsx)","btn btn-outline-secondary btn-sm ana-exportar-excel"),pdf=el("button","PDF","btn btn-outline-secondary btn-sm ana-exportar-pdf");
for(const b of [excel,pdf])b.type="button";
for(const [b,icono] of [[excel,"bi-file-earmark-spreadsheet"],[pdf,"bi-file-earmark-pdf"]]){
  const i=el("i",null,`bi ${icono}`);i.setAttribute("aria-hidden","true");b.prepend(i);
}
exportaciones.append(excel,pdf);encabezado.append(tituloReporte,exportaciones);
const formulario=el("form",null,"card card-body shadow-sm mb-3 ana-filtros"),controles=el("div",null,"row g-3 align-items-end"),resultado=el("section");
resultado.setAttribute("aria-live","polite");formulario.append(controles);
main.replaceChildren(...[cabeceraMovil,encabezado,nav,formulario,resultado].filter(Boolean));
main.classList.remove("overflow-hidden");
let tipo="resumen",sesion,revision=0,pagina=0,orden="id",direccion="desc",ultimaConsulta=null,consultaActual=null;
const porTipo=new Map();
function campo(label,input){const div=el("div",null,"col-12 col-md-4 col-xl-3"),l=el("label",label,"form-label");l.append(input);div.append(l);return div;}
function input(type="text"){const i=el("input",null,"form-control");i.type=type;return i;}
function filtros(){
  controles.replaceChildren();
  const preset=el("select",null,"form-select");
  for(const [v,t] of [["hoy","Hoy"],["ayer","Ayer"],["7","Últimos siete días"],["30","Últimos treinta días"],["mes","Este mes"],["anterior","Mes anterior"],["personalizado","Rango personalizado"]])preset.append(new Option(t,v));
  preset.value="mes";
  const desde=input("date"),hasta=input("date");[desde.value,hasta.value]=rango("mes");desde.max=hasta.max=hoyLima();
  const q=input("search");q.placeholder="Buscar";q.maxLength=100;
  controles.append(campo("Periodo comercial (America/Lima)",preset),campo("Desde",desde),campo("Hasta / corte",hasta));
  if(tipo!=="resumen")controles.append(campo("Buscar en el reporte",q));
  const agrupacion=el("select",null,"form-select");
  for(const [v,t] of [["day","Día"],["week","Semana"],["month","Mes"]])agrupacion.append(new Option(t,v));
  if(["ventas","rentabilidad","resumen"].includes(tipo))controles.append(campo("Agrupación de evolución",agrupacion));
  const dimensiones=new Map();
  for(const nombre of campos[tipo]){
    const select=el("select",null,"form-select");select.append(new Option("Todos",""));
    select.setAttribute("aria-label",titulo(nombre));
    dimensiones.set(nombre,select);
    if(nombre==="estado"){
      const estados=tipo==="creditos"?["VIGENTE","VENCIDA","PAGADA","NO VERIFICABLE"]:tipo==="compras"?["PENDIENTE","RECIBIDA","CANCELADA"]:tipo==="caja"?["ABIERTA","CERRADA"]:["1","0"];
      for(const estado of estados)select.append(new Option(estado==="1"?"Activo":estado==="0"?"Inactivo":estado,estado));
      controles.append(campo("Estado",select));continue;
    }
    const buscador=input("search");buscador.placeholder="Buscar "+titulo(nombre).toLowerCase();buscador.autocomplete="off";
    const caja=campo(titulo(nombre),buscador);caja.append(select);controles.append(caja);
    let espera,generacion=0;
    const cargar=async()=>{
      if(!select.isConnected)return;
      const actual=++generacion,paraTipo=tipo;
      try{
        const opciones=await api("GET",`/api/reportes/analitica/${paraTipo}/opciones?campo=${nombre}&q=${encodeURIComponent(buscador.value)}`,undefined,{fresco:true});
        if(actual!==generacion||tipo!==paraTipo||!select.isConnected)return;
        const seleccionado=select.value,anterior=select.selectedOptions[0]?.textContent;
        select.replaceChildren(new Option("Todos",""),...opciones.map(o=>new Option(o.nombre || "Sin nombre",o.id)));
        if(seleccionado && ![...select.options].some(o=>o.value===seleccionado))select.append(new Option(anterior,seleccionado));
        select.value=seleccionado;
      }catch(e){if(e.status===401)location.href="../login/login.html";else buscador.placeholder="No se pudo cargar; vuelva a buscar";}
    };
    buscador.addEventListener("input",()=>{generacion++;clearTimeout(espera);espera=setTimeout(cargar,300);});
    select.addEventListener("focus",()=>{if(select.options.length===1)cargar();});
  }
  const aplicar=el("button","Aplicar filtros","btn btn-primary btn-sm");aplicar.type="submit";
  controles.append(campo("",aplicar),botonLimpiarFiltros(()=>{filtros();pagina=0;orden="id";direccion="desc";return cargar();}));
  preset.addEventListener("change",()=>{if(preset.value!=="personalizado")[desde.value,hasta.value]=rango(preset.value);});
  for(const i of [desde,hasta])i.addEventListener("change",()=>{preset.value="personalizado";});
  consultaActual=()=>{
    if(!desde.value || !hasta.value || desde.value>hasta.value)throw new Error("Seleccione un rango de fechas válido.");
    const p={desde:desde.value,hasta:hasta.value,agrupacion:agrupacion.value,orden,direccion,pagina:String(pagina),tamano:"20"};
    if(tipo!=="resumen" && q.value.trim())p.q=q.value.trim();
    dimensiones.forEach((s,k)=>{if(s.value)p[k]=s.value;});return p;
  };
}
function desactivarExportaciones(v){excel.disabled=v;pdf.disabled=v;}
async function cargar(){
  const actual=++revision,solicitado=tipo;desactivarExportaciones(true);ultimaConsulta=null;
  carga(resultado);
  try{
    const criterios=consultaActual();const datos=await api("GET",`/api/reportes/analitica/${tipo}?${new URLSearchParams(criterios)}`,undefined,{fresco:true});
    if(actual!==revision||tipo!==solicitado)return;
    ultimaConsulta={tipo:solicitado,criterios,datos};
    const nota=el("p",datos.alcance,"alert alert-info small");
    const fecha=el("p",`Consulta: ${datos.generadoEn} · ${datos.totalElementos} resultados. Las exportaciones usan esta última consulta aplicada, no filtros sin aplicar.`,"small text-muted");
    const detalle=["ventas","clientes","compras","proveedores"].includes(tipo)?verDetalle:null;
    const tablaDatos=tabla(datos.columnas,datos.items,{ordenar:tipo==="resumen"?null:col=>{orden=col;direccion=direccion==="desc"?"asc":"desc";pagina=0;cargar();},detalle});
    const pie=el("div",null,"d-flex justify-content-between align-items-center gap-2 mt-3 ana-paginacion");
    const ant=el("button","Anterior","btn btn-outline-secondary btn-sm"),sig=el("button","Siguiente","btn btn-outline-secondary btn-sm");
    ant.type=sig.type="button";ant.disabled=pagina===0;sig.disabled=pagina+1>=datos.totalPaginas;
    ant.addEventListener("click",()=>{pagina--;cargar();});sig.addEventListener("click",()=>{pagina++;cargar();});
    pie.append(ant,el("span",`Página ${pagina+1} de ${Math.max(1,datos.totalPaginas)}`),sig);
    resultado.replaceChildren(nota,fecha,indicadores(datos.indicadores),graficos(datos.graficos),tablaDatos,pie);
    desactivarExportaciones(datos.exportable===false);
  }catch(e){if(actual===revision)errorVisible(e,resultado,cargar);}
}
async function verDetalle(row,boton){
  const solicitud=ultimaConsulta;if(!solicitud)return;
  await conBotonCargando(boton,async()=>{
    try {
      const consultar=pagina=>api("GET",`/api/reportes/analitica/${solicitud.tipo}/${row.id}/detalle?${new URLSearchParams({...solicitud.criterios,pagina:String(pagina)})}`,undefined,{fresco:true});
      const datos=await consultar(0);
      const modal=el("div",null,"modal fade");modal.tabIndex=-1;
      const dialog=el("div",null,"modal-dialog modal-xl modal-dialog-scrollable"),content=el("div",null,"modal-content ui-modal-desplazable"),header=el("div",null,"modal-header"),body=el("div",null,"modal-body");
      const cerrar=el("button","Cerrar","btn btn-secondary btn-sm");cerrar.type="button";cerrar.dataset.bsDismiss="modal";
      header.append(el("h2",`Detalle · ${nombres[solicitud.tipo]} #${row.id}`,"h5 mb-0"),cerrar);
      function pintarDetalle(d){
        const pie=el("div",null,"d-flex justify-content-between align-items-center gap-2 mt-3 ana-paginacion");
        const ant=el("button","Anterior","btn btn-outline-secondary btn-sm"),sig=el("button","Siguiente","btn btn-outline-secondary btn-sm");
        ant.type=sig.type="button";ant.disabled=d.pagina===0;sig.disabled=d.pagina+1>=d.totalPaginas;
        const cargarPagina=async p=>{carga(body);try{const nuevo=await consultar(p);if(modal.isConnected)pintarDetalle(nuevo);}catch(e){if(modal.isConnected)errorVisible(e,body,()=>cargarPagina(p));}};
        ant.addEventListener("click",()=>cargarPagina(d.pagina-1));sig.addEventListener("click",()=>cargarPagina(d.pagina+1));
        pie.append(ant,el("span",`${d.totalElementos} filas · Página ${d.pagina+1} de ${Math.max(1,d.totalPaginas)}`),sig);
        body.replaceChildren(tabla(d.columnas,d.items),pie);
      }
      pintarDetalle(datos);content.append(header,body);dialog.append(content);modal.append(dialog);document.body.append(modal);
      modal.addEventListener("hidden.bs.modal",()=>{bootstrap.Modal.getInstance(modal)?.dispose();modal.remove();},{once:true});
      bootstrap.Modal.getOrCreateInstance(modal).show();
    }catch(e){if(e.status===401)location.href="../login/login.html";else toast(e.mensaje || e.message,{tipo:"error"});}
  });
}
formulario.addEventListener("submit",e=>{e.preventDefault();pagina=0;cargar();});
for(const [boton,formato] of [[excel,"excel"],[pdf,"pdf"]])boton.addEventListener("click",async()=>{
  const s=ultimaConsulta;if(!s)return;
  try{await descargar(s.tipo,s.criterios,formato,boton);}catch(e){if(e.status===401)location.href="../login/login.html";else toast(e.mensaje || e.message || "No se pudo exportar.",{tipo:"error"});}
});
function activar(destino){
  if(!porTipo.has(destino))destino=porTipo.keys().next().value;
  if(!destino){resultado.textContent="No dispone de permisos para estos reportes.";return;}
  tipo=destino;pagina=0;orden="id";direccion="desc";
  porTipo.forEach((b,k)=>{b.classList.toggle("active",k===tipo);b.setAttribute("aria-current",k===tipo?"page":"false");});
  tituloReporte.textContent="Reportes · "+nombres[tipo];
  filtros();cargar();
}
try{
  sesion=await obtenerSesion({forzar:true});
  for(const t of ["resumen","ventas","inventario","compras","proveedores","clientes","creditos","caja","rentabilidad"]){
    if(!permite(sesion,t))continue;
    const b=el("button",nombres[t],"nav-link text-nowrap");b.type="button";b.addEventListener("click",()=>{location.hash="pane-"+t;});nav.append(b);porTipo.set(t,b);
  }
  window.addEventListener("hashchange",()=>activar(location.hash.replace("#pane-","")));
  activar(location.hash.replace("#pane-","")||"resumen");
}catch(e){errorVisible(e,resultado);}
