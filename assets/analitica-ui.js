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
  const row=el("div",null,"row g-3 mb-3");
  Object.entries(datos || {}).forEach(([k,v])=>{
    const col=el("div",null,"col-12 col-sm-6 col-lg-3"),card=el("div",null,"card h-100 shadow-sm"),body=el("div",null,"card-body");
    body.append(el("div",titulo(k),"text-muted small"),el("div",formato(v,k),"fw-semibold fs-5"));card.append(body);col.append(card);row.append(col);
  });return row;
}
export function graficos(datos) {
  const row=el("div",null,"row g-3 mb-3");
  for(const grafico of datos || []){
    const col=el("div",null,"col-12 col-xl-6"),fig=el("figure",null,"card h-100 shadow-sm mb-0"),body=el("div",null,"card-body");
    body.append(el("figcaption",grafico.titulo,"fw-semibold mb-1"),el("p",`Unidad: ${grafico.unidad}`,"text-muted small"));
    if(!grafico.items?.length)body.append(estadoInterfaz("vacio",{mensaje:"Sin registros para el filtro."}));
    else {
      const max=Math.max(0,...grafico.items.filter(i=>i.valor!=null).map(i=>Math.abs(Number(i.valor))));
      const lista=el("ul",null,"list-unstyled mb-0");
      for(const item of grafico.items){
        const li=el("li",null,"mb-2"),text=el("div",null,"d-flex justify-content-between gap-2 small");
        text.append(el("span",item.etiqueta || "Sin identificar"),el("strong",formato(item.valor,grafico.unidad.startsWith("PEN")?"importe":"")));
        const barra=el("div",null,"progress"),relleno=el("div",null,"progress-bar "+(Number(item.valor)<0?"bg-danger":"bg-primary"));
        barra.style.height="8px";barra.setAttribute("aria-hidden","true");
        relleno.style.width=(item.valor==null||max===0?0:100*Math.abs(Number(item.valor))/max)+"%";barra.append(relleno);li.append(text,barra);lista.append(li);
      }body.append(lista);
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
    const blob=await api("GET",`/api/reportes/analitica/${tipo}/exportacion?${p}`,undefined,{fresco:true,respuesta:"blob",headers:{Accept:formatoArchivo==="pdf"?"application/pdf":"application/vnd.ms-excel"}});
    const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download=`Bodega-Tia-Martha-${tipo}-${hoyLima()}.${formatoArchivo==="pdf"?"pdf":"xml"}`;
    a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  },"Exportando…");
}
