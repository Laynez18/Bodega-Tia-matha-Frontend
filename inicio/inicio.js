import { api, obtenerSesion } from "../login/login.js";
import { conBotonCargando } from "../assets/componentes-ui.js";
import { nombres,permite,el,indicadores,graficos,tabla,errorVisible,carga } from "../assets/analitica-ui.js";

const main=document.querySelector("main"),movil=main.querySelector("header");
const header=el("div",null,"d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 ana-encabezado");
const actualizar=el("button","Actualizar Dashboard","btn btn-primary btn-sm");actualizar.type="button";
const acciones=el("div",null,"d-flex flex-column gap-1"),botones=el("div",null,"d-flex flex-wrap align-items-center gap-2");
botones.append(actualizar);acciones.append(botones);
const apk=el("a",null,"btn btn-outline-secondary btn-sm d-inline-flex align-items-center");
apk.href="../assets/downloads/Bodega-Tia-Martha.apk";apk.download="Bodega-Tia-Martha.apk";
apk.style.setProperty("--ui-outline","var(--color-link)");
apk.style.setProperty("--ui-outline-bg","var(--color-primary-soft)");
const iconoApk=el("i",null,"bi bi-download me-1 lh-1");iconoApk.setAttribute("aria-hidden","true");
apk.append(iconoApk,document.createTextNode("Descargar APK"));
const ayudaApk=el("small","Versión Android de prueba · Android 8.0 o superior.","text-muted");
ayudaApk.id="inicio-apk-ayuda";apk.setAttribute("aria-describedby",ayudaApk.id);
const tiempo=el("p","Sin actualizar","small text-muted");
header.append(el("h1","Inicio · Estado del negocio","h4 mb-0"),acciones);
const acceso=el("nav",null,"d-flex flex-wrap gap-2 mb-3"),paneles=el("div",null,"row g-3");
acceso.setAttribute("aria-label","Accesos operativos autorizados");
main.replaceChildren(...[movil,header,tiempo,acceso,paneles].filter(Boolean));
let sesion,revision=0;const bloques=new Map();
const permisosAcceso={
  "Ventas":["venta:crear","../ventas/ventas.html#pane-ventas-dia"],
  "Inventario":["inv:producto:ver","../inventario/inventario.html#pane-stock"],
  "Compras":["com:orden:ver","../compras/compras.html#pane-ordenes-compra"],
  "Créditos":["cuenta-cobrar:ver","../creditos/creditos.html#pane-ctas"],
  "Caja":["CAJ_APERTURAR","../caja/caja.html#pane-apertura"],
};
async function cargarBloque(tipo,contenedor,r){
  carga(contenedor);
  try{
    const datos=await api("GET",`/api/reportes/analitica/dashboard/${tipo}`,undefined,{fresco:true});
    if(r!==revision)return;
    const titulo=el("h2",tipo==="actividad"?"Actividad reciente":nombres[tipo],"h5 mb-2");
    const contenido=[titulo];
    if(["ventas","rentabilidad"].includes(tipo))contenido.push(el("p","Indicadores de hoy (America/Lima). Gráficos: últimos siete días.","small text-muted"));
    else if(tipo!=="actividad")contenido.push(el("p","Periodo comercial de los últimos siete días; los estados actuales y saldos al corte se identifican por separado.","small text-muted"));
    if(datos.indicadores)contenido.push(indicadores(datos.indicadores));
    if(tipo==="ventas")contenido.push(graficos(datos.graficos.filter(g=>!/horario|cajero|ingresos/.test(g.titulo.toLowerCase()))));
    if(tipo==="rentabilidad")contenido.push(el("p","Ganancia del día. Los costos no históricos se identifican como estimaciones; no es ganancia neta.","small text-muted"));
    if(tipo==="compras")contenido.push(el("h3","Órdenes pendientes actuales","h6"),indicadores(datos.operativo));
    if(tipo==="inventario")contenido.push(graficos(datos.graficos.slice(0,1)),el("h3","Productos para reposición (primeros 20 del conjunto)","h6"),
      tabla(["codigo","producto","stock","minimo"],datos.reposicion));
    if(tipo==="creditos")contenido.push(indicadores(datos.proximos),graficos(datos.graficos.filter(g=>g.titulo.includes("Deuda por estado"))));
    if(tipo==="caja")contenido.push(el("h3","Turnos abiertos actualmente","h6"),tabla(["caja","cajero","apertura"],datos.operativo));
    if(tipo==="actividad")contenido.push(el("p",datos.alcance,"small text-muted"),tabla(["fecha","accion","referencia","importe","usuario"],datos.items));
    contenedor.replaceChildren(...contenido);
    contenedor.append(el("p",`Consulta de este bloque: ${datos.generadoEn}`,"small text-muted mb-0"));
  }catch(e){if(r===revision)errorVisible(e,contenedor,()=>cargarBloque(tipo,contenedor,revision));}
}
async function cargar(){
  const r=++revision;
  await Promise.allSettled([...bloques].map(([tipo,c])=>cargarBloque(tipo,c,r)));
  if(r===revision)tiempo.textContent="Último intento de actualización: "+new Date().toLocaleString("es-PE",{timeZone:"America/Lima"})+" · America/Lima. Consulte el estado y la hora de cada bloque.";
}
actualizar.addEventListener("click",()=>conBotonCargando(actualizar,cargar,"Actualizando…"));
try{
  sesion=await obtenerSesion({forzar:true});
  botones.append(apk);acciones.append(ayudaApk);
  for(const [label,[permiso,url]] of Object.entries(permisosAcceso)){
    if(!sesion.permisos?.includes("*")&&!sesion.permisos?.includes(permiso))continue;
    const a=el("a",label,"btn btn-outline-secondary btn-sm");a.href=url;acceso.append(a);
  }
  for(const tipo of ["ventas","rentabilidad","inventario","creditos","compras","caja","actividad"]){
    if(tipo!=="actividad"&&!permite(sesion,tipo))continue;
    if(tipo==="actividad"&&!["REP_VENTAS","REP_INVENTARIO","REP_CAJA","pago-cuenta:ver","*"].some(p=>sesion.permisos?.includes(p)))continue;
    const col=el("section",null,"col-12"),card=el("div",null,"card card-body shadow-sm ana-bloque");
    card.setAttribute("aria-live","polite");col.append(card);paneles.append(col);bloques.set(tipo,card);
  }
  if(!bloques.size)paneles.append(el("p","No hay indicadores autorizados para esta cuenta. Los accesos operativos disponibles se muestran arriba."));
  await conBotonCargando(actualizar,cargar,"Consultando…");
}catch(e){errorVisible(e,paneles);}
