import { api } from "../login/login.js";
import { estadoDesdeError, estadoInterfaz, skeleton, conBotonCargando } from "./componentes-ui.js";

export const nombres = {resumen:"Resumen general",ventas:"Ventas",inventario:"Inventario",compras:"Compras",proveedores:"Proveedores",clientes:"Clientes",creditos:"Créditos",caja:"Caja",rentabilidad:"Rentabilidad"};
export const permisos = {
  ventas:["REP_VENTAS"],inventario:["REP_INVENTARIO"],compras:["REP_VENTAS","com:orden:ver"],proveedores:["REP_VENTAS","com:proveedor:ver","com:orden:ver"],
  clientes:["REP_VENTAS","cuenta-cobrar:ver"],creditos:["cuenta-cobrar:ver","pago-cuenta:ver"],caja:["REP_CAJA"],rentabilidad:["REP_VENTAS","inv:costo:ver"],
  resumen:["REP_VENTAS","REP_INVENTARIO","REP_CAJA","com:orden:ver","cuenta-cobrar:ver","pago-cuenta:ver","inv:costo:ver"],
};
export const campos = {
  ventas:["idCategoria","idSubcategoria","idProducto","idCliente","idCajero","idMetodoPago"],
  inventario:["idCategoria","idSubcategoria","idProducto","estado"],compras:["idProveedor","idCategoria","idSubcategoria","idProducto","idCajero","estado"],
  proveedores:["idProveedor","idProducto","estado"],clientes:["idCliente","estado"],creditos:["idCliente","estado"],caja:["idCajero","estado"],rentabilidad:["idCategoria","idSubcategoria","idProducto","idCliente","idCajero","idMetodoPago"],resumen:[],
};
const etiquetas = {idCategoria:"Categoría",idSubcategoria:"Subcategoría",idProducto:"Producto",idProveedor:"Proveedor",idCliente:"Cliente",idCajero:"Cajero / responsable",idMetodoPago:"Método de pago",
  importe:"Importe vendido",ticket_promedio:"Ticket promedio",stock_bajo:"Productos con stock bajo (>0)",sin_stock:"Productos sin stock",unidades_base:"Unidades base vendidas",
  saldo_al_corte:"Saldo pendiente al corte",otorgados_periodo:"Créditos otorgados en periodo",abonos_periodo:"Abonos recibidos en periodo",valor_costo_estimado:"Valor de inventario al costo actual (estimado)",valor_potencial:"Valor potencial al precio de venta",
  total:"Importe",unidades:"Unidades base",costo:"Costo de mercadería (ver origen)",ganancia:"Ganancia bruta comercial (ver origen)",margen:"Margen bruto (%)",costo_comparado:"Costo medio del producto seleccionado",ruc:"RUC / documento histórico",
  original:"Importe original",pendiente:"Saldo al corte",esperado:"Efectivo esperado al corte del turno",ingresos:"Ingresos efectivos del periodo",egresos:"Egresos efectivos del periodo",digitales:"Ingresos digitales del periodo",
  abonos:"Abonos acumulados al corte",inicial:"Fondo inicial (no ingreso)",declarado:"Efectivo declarado",diferencia:"Diferencia de cierre",ordenes:"Órdenes del conjunto consultado",ordenes_registradas:"Órdenes registradas en el periodo",
  ventas_importe:"Ventas totales",ventas_ventas:"Cantidad de ventas",compras_compras_recibidas:"Compras recibidas",rentabilidad_ganancia:"Ganancia bruta comercial",rentabilidad_costo:"Costo de mercadería",rentabilidad_margen:"Margen bruto (%)"};
export function titulo(k){return etiquetas[k] || k.replaceAll("_"," ").replace(/^./,c=>c.toUpperCase());}
export function permite(s,t){return s.permisos?.includes("*") || permisos[t]?.every(p=>s.permisos?.includes(p));}
export function el(tag,texto,clase){const e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(clase)e.className=clase;return e;}
export function hoyLima(){
  const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Lima",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const v=k=>p.find(x=>x.type===k).value;return `${v("year")}-${v("month")}-${v("day")}`;
}
export function moverFecha(fecha,dias){const d=new Date(fecha+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+dias);return d.toISOString().slice(0,10);}
export function rango(preset){
  const hoy=hoyLima(),primero=hoy.slice(0,8)+"01";
  if(preset==="ayer"){const ayer=moverFecha(hoy,-1);return [ayer,ayer];}
  if(preset==="7" || preset==="30")return [moverFecha(hoy,1-Number(preset)),hoy];
  if(preset==="mes")return [primero,hoy];
  if(preset==="anterior"){const fin=moverFecha(primero,-1);return [fin.slice(0,8)+"01",fin];}
  return [hoy,hoy];
}
const monedas=new Set(["importe","total","ticket_promedio","efectivo","yape","credito","ingresos","egresos","costo","ganancia","precio","valor_costo","valor_venta","valor_costo_estimado","valor_potencial","original","abonos","pendiente","abonos_periodo","otorgados_periodo","saldo_al_corte","compras_recibidas","comprometido","inicial","digitales","esperado","declarado","diferencia","costo_comparado","precio_unitario","ingreso","efectivo_ingresado","efectivo_egresado","ingresos_digitales","abonos_efectivo","diferencias_cierres"]);
export function formato(v,campo=""){
  if(v===null || v===undefined)return "No verificable / sin información";
  if(campo==="concepto")return titulo(String(v));
  if(typeof v==="boolean")return v?"Sí":"No";
  if(typeof v==="number"){
    const key=campo.replace(/^(ventas|compras|creditos|rentabilidad)_/,"");
    if(monedas.has(campo)||monedas.has(key))return new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN"}).format(v);
    return new Intl.NumberFormat("es-PE",{maximumFractionDigits:3}).format(v)+(campo.endsWith("margen")?" %":"");
  }
  return String(v).replace("T"," ");
}
export function indicadores(datos) {
  const row=el("div",null,"row g-3 mb-3 ana-indicadores");
  Object.entries(datos || {}).forEach(([k,v])=>{
    const col=el("div",null,"col-12 col-sm-6 col-lg-3"),card=el("div",null,"card h-100 shadow-sm ana-indicador"),body=el("div",null,"card-body");
    const icono=/margen|ganancia|costo/.test(k)?"bi-graph-up":/stock|unidades|producto|reposicion/.test(k)?"bi-box-seam":
      /credito|saldo|pendiente|abono|otorgado/.test(k)?"bi-wallet2":/compra|orden/.test(k)?"bi-bag-check":
      /cantidad|ventas$/.test(k)?"bi-receipt":/cliente/.test(k)?"bi-people":"bi-cash-stack";
    const encabezado=el("div",null,"ana-indicador-cabecera"),icon=el("i",null,`bi ${icono} ana-indicador-icono`);
    icon.setAttribute("aria-hidden","true");
    encabezado.append(el("div",titulo(k),"text-muted small"),icon);
    const valor=el("div",formato(v,k),"fw-semibold ana-indicador-valor");
    if(typeof v!=="number")valor.classList.add("ana-indicador-texto");
    body.append(encabezado,valor);card.append(body);col.append(card);row.append(col);
  });return row;
}
// Presentación SVG compartida: las magnitudes y su orden siguen siendo del backend.
// No hay nuevas consultas, métricas financieras, porcentajes ni datos de respaldo.
function svg(tag,atributos={},texto){
  const nodo=document.createElementNS("http://www.w3.org/2000/svg",tag);
  Object.entries(atributos).forEach(([k,v])=>nodo.setAttribute(k,String(v)));
  if(texto!=null)nodo.textContent=texto;
  return nodo;
}
const colorSerie=i=>`var(--color-chart-${i%5+1})`;
const valorGrafico=(item,unidad)=>formato(item.valor,unidad.startsWith("PEN")?"importe":"");
function describirMarca(nodo,item,unidad){
  const texto=`${item.etiqueta || "Sin identificar"}: ${valorGrafico(item,unidad)}`;
  nodo.setAttribute("tabindex","0");nodo.setAttribute("role","img");nodo.setAttribute("aria-label",texto);
  nodo.append(svg("title",{},texto));
  return nodo;
}
function lineaTemporal(grafico){
  const items=grafico.items,valores=items.map(i=>i.valor).filter(Number.isFinite);
  const min=Math.min(0,...valores),max=Math.max(0,...valores),amplitud=max-min || 1;
  const fechas=items.map(i=>Date.parse(i.etiqueta+"T12:00:00Z")),inicio=fechas[0],fin=fechas[fechas.length-1];
  const x=i=>fin===inicio?330:80+(fechas[i]-inicio)/(fin-inicio)*500,y=v=>200-(v-min)/amplitud*166;
  const dibujo=svg("svg",{viewBox:"0 0 640 240",class:"ana-linea",role:"img","aria-label":`${grafico.titulo}. Valores exactos en la lista inferior.`});
  for(let i=0;i<=4;i++){
    const v=min+(max-min)*i/4,pos=y(v);
    dibujo.append(svg("line",{x1:80,x2:580,y1:pos,y2:pos,class:"ana-eje"}),
      svg("text",{x:70,y:pos+4,"text-anchor":"end",class:"ana-eje-etiqueta"},new Intl.NumberFormat("es-PE",{notation:"compact",maximumFractionDigits:1}).format(v)));
  }
  const segmentos=[];let puntos=[];
  items.forEach((item,i)=>{
    if(Number.isFinite(item.valor))puntos.push(`${x(i)},${y(item.valor)}`);
    else if(puntos.length){segmentos.push(puntos);puntos=[];}
  });
  if(puntos.length)segmentos.push(puntos);
  segmentos.forEach(p=>dibujo.append(svg("polyline",{points:p.join(" "),class:"ana-trazo"})));
  items.forEach((item,i)=>{
    if(Number.isFinite(item.valor))dibujo.append(describirMarca(svg("circle",{cx:x(i),cy:y(item.valor),r:4,class:"ana-punto"}),item,grafico.unidad));
  });
  [...new Set([0,Math.floor((items.length-1)/2),items.length-1])].forEach(i=>{
    dibujo.append(svg("text",{x:x(i),y:228,"text-anchor":i===0?"start":i===items.length-1?"end":"middle",class:"ana-eje-etiqueta"},items[i].etiqueta));
  });
  const marco=el("div",null,"ana-linea-marco");
  marco.append(dibujo);
  return marco;
}
function dona(grafico){
  const dibujo=svg("svg",{viewBox:"0 0 200 200",class:"ana-dona",role:"img","aria-label":`${grafico.titulo}. Distribución de los importes enviados por el servidor; valores en la leyenda.`});
  dibujo.append(svg("circle",{cx:100,cy:100,r:76,class:"ana-dona-base"}));
  const total=grafico.items.reduce((s,i)=>s+i.valor,0);let offset=0;
  grafico.items.forEach((item,i)=>{
    const longitud=item.valor/total*100;
    if(longitud>0){
      const arco=svg("circle",{cx:100,cy:100,r:76,pathLength:100,fill:"none","stroke-width":26,stroke:colorSerie(i),
        "stroke-dasharray":`${longitud} ${100-longitud}`,"stroke-dashoffset":-offset,transform:"rotate(-90 100 100)",class:"ana-arco"});
      dibujo.append(describirMarca(arco,item,grafico.unidad));
    }
    offset+=longitud;
  });
  return dibujo;
}
export function graficos(datos) {
  const row=el("div",null,"row g-3 mb-3 ana-graficos");
  for(const grafico of datos || []){
    const col=el("div",null,"col-12 col-xl-6"),fig=el("figure",null,"card h-100 shadow-sm mb-0 ana-grafico"),body=el("div",null,"card-body");
    body.append(el("figcaption",grafico.titulo,"fw-semibold mb-1"),el("p",`Unidad: ${grafico.unidad}`,"text-muted small"));
    if(!grafico.items?.length)body.append(estadoInterfaz("vacio",{mensaje:"Sin registros para el filtro."}));
    else {
      const items=grafico.items,valores=items.map(i=>i.valor).filter(Number.isFinite);
      const temporal=/^Evolución/.test(grafico.titulo)&&items.every(i=>/^\d{4}-\d{2}-\d{2}$/.test(i.etiqueta)&&Number.isFinite(Date.parse(i.etiqueta+"T12:00:00Z")))&&
        items.every((i,n)=>n===0||i.etiqueta>items[n-1].etiqueta);
      const circular=/^Métodos de pago$/.test(grafico.titulo)&&items.every(i=>Number.isFinite(i.valor)&&i.valor>=0)&&valores.some(v=>v>0);
      const conMagnitud=valores.some(v=>v!==0);
      const tipo=circular?"dona":temporal&&conMagnitud?"linea":"barras";
      const contenido=el("div",null,`ana-grafico-contenido ana-grafico-${tipo}`);
      if(tipo==="linea")contenido.append(lineaTemporal(grafico));
      if(tipo==="dona")contenido.append(dona(grafico));
      if(!valores.length)body.append(el("p","No hay magnitudes verificables para representar.","text-muted small"));
      else if(!conMagnitud)body.append(el("p","Los valores verificables del conjunto son cero.","text-muted small"));
      const minimo=Math.min(0,...valores),maximo=Math.max(0,...valores),amplitud=maximo-minimo || 1,cero=-minimo/amplitud*100;
      const lista=el("ul",null,"list-unstyled mb-0 ana-leyenda");
      items.forEach((item,i)=>{
        const li=el("li",null,"ana-leyenda-item"),text=el("div",null,"ana-leyenda-dato");
        const etiqueta=el("span",null,"ana-leyenda-etiqueta"),marca=el("span",null,"ana-marca");
        marca.style.backgroundColor=tipo==="barras"&&item.valor<0?"var(--color-danger)":colorSerie(i);marca.setAttribute("aria-hidden","true");
        etiqueta.append(marca,document.createTextNode(item.etiqueta || "Sin identificar"));
        text.append(etiqueta,el("strong",valorGrafico(item,grafico.unidad)));
        li.append(text);
        if(tipo==="barras"&&Number.isFinite(item.valor)){
          const pista=el("div",null,"ana-barra-pista"),relleno=el("span",null,"ana-barra"),eje=el("span",null,"ana-barra-cero");
          pista.setAttribute("aria-hidden","true");
          const extremo=(item.valor-minimo)/amplitud*100;
          relleno.style.left=Math.min(cero,extremo)+"%";relleno.style.width=Math.abs(extremo-cero)+"%";
          relleno.style.backgroundColor=item.valor<0?"var(--color-danger)":colorSerie(i);
          eje.style.left=cero+"%";pista.append(relleno,eje);li.append(pista);
        }
        lista.append(li);
      });
      contenido.append(lista);body.append(contenido);
    }
    fig.append(body);col.append(fig);row.append(col);
  }return row;
}
export function tabla(columnas,items,{ordenar,detalle}={}){
  const wrapper=el("div",null,"table-responsive"),t=el("table",null,"table table-hover align-middle small");
  const thead=el("thead"),tr=el("tr");
  for(const c of columnas){
    const th=el("th");
    if(ordenar){const b=el("button",titulo(c),"btn btn-link btn-sm p-0 text-start");b.type="button";b.addEventListener("click",()=>ordenar(c));th.append(b);}
    else th.textContent=titulo(c);
    tr.append(th);
  }
  if(detalle)tr.append(el("th","Detalle"));
  thead.append(tr);const tbody=el("tbody");
  if(!items?.length){const fila=el("tr"),td=el("td","No hay resultados.","text-center py-4");td.colSpan=columnas.length+(detalle?1:0);fila.append(td);tbody.append(fila);}
  for(const r of items || []){
    const fila=el("tr");for(const c of columnas)fila.append(el("td",formato(r[c],c==="valor"&&r.concepto?r.concepto:c)));
    if(detalle){const td=el("td"),b=el("button","Consultar","btn btn-outline-secondary btn-sm");b.type="button";b.addEventListener("click",()=>detalle(r,b));td.append(b);fila.append(td);}
    tbody.append(fila);
  }
  t.append(thead,tbody);wrapper.append(t);return wrapper;
}
export function errorVisible(e,destino,reintentar){
  if(e.status===401){location.href="../login/login.html";return;}
  destino.replaceChildren(estadoDesdeError(e,{mensaje:e.mensaje || e.message,reintentar}));
}
export function carga(destino){destino.replaceChildren(skeleton("informacion"));}
export async function descargar(tipo,criterios,formatoArchivo,boton){
  await conBotonCargando(boton,async()=>{
    const p=new URLSearchParams(criterios);p.set("formato",formatoArchivo);
    const blob=await api("GET",`/api/reportes/analitica/${tipo}/exportacion?${p}`,undefined,{fresco:true,respuesta:"blob",headers:{Accept:formatoArchivo==="pdf"?"application/pdf":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}});
    const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download=`Bodega-Tia-Martha-${tipo}-${hoyLima()}.${formatoArchivo==="pdf"?"pdf":"xlsx"}`;
    a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  },"Exportando…");
}
