import { api, obtenerSesion } from "../login/login.js";
import { skeleton, estadoDesdeError, botonLimpiarFiltros, conBotonCargando, toast } from "../assets/componentes-ui.js";
import { crearOperacion, ocultarModalSeguro } from "../assets/operacion-financiera.js";

const base="/api/ventas/gestion";
let sesion,modal;
const vistas=[];
const n=(tag,texto,clase)=>{const e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(clase)e.className=clase;return e;};
const puede=p=>sesion?.permisos?.includes("*")||sesion?.permisos?.includes(p);
const dinero=v=>v==null?"No informado":`S/ ${Number(v).toFixed(2)}`;
const hoy=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Lima",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const get=r=>api("GET",base+r,undefined,{fresco:true});
function error(e,destino) {
  if(e.status===401){location.href="../login/login.html";return;}
  destino?.replaceChildren(estadoDesdeError(e,{mensaje:e.mensaje||e.message}));
}
function boton(texto,accion,clase="btn-outline-secondary") {
  const b=n("button",texto,`btn btn-sm ${clase}`);b.type="button";
  b.addEventListener("click",()=>conBotonCargando(b,accion).catch(e=>error(e,modal?.error||document.querySelector(".tab-pane.active [role=status]"))));
  return b;
}
function campo(p,label,tipo="text",valor="",opciones) {
  const l=n("label",label,"form-label d-block");
  const e=n(opciones?"select":"input",null,opciones?"form-select":"form-control");
  if(opciones)opciones.forEach(([v,t])=>{const o=n("option",t);o.value=v;e.append(o);});else e.type=tipo;
  e.value=valor??"";l.append(e);p.append(l);return e;
}
function tabla(p,columnas,filas,acciones) {
  const scroll=n("div",null,"table-responsive"),t=n("table",null,"table table-hover align-middle");
  const head=n("thead"),hr=n("tr");columnas.forEach(([,label])=>hr.append(n("th",label)));if(acciones)hr.append(n("th","Acciones"));
  head.append(hr);const body=n("tbody");
  for(const f of filas) {
    const tr=n("tr");
    columnas.forEach(([key,,formato])=>tr.append(n("td",formato?formato(f[key],f):f[key]??"—")));
    if(acciones){const td=n("td");acciones(f,td);tr.append(td);}body.append(tr);
  }
  if(!filas.length){const tr=n("tr"),td=n("td","Sin resultados","text-muted");td.colSpan=columnas.length+!!acciones;tr.append(td);body.append(tr);}
  t.append(head,body);scroll.append(t);p.append(scroll);return body;
}
function abrir(titulo) {
  if(modal)throw new Error("Cierra primero el formulario actual.");
  const nodo=n("div",null,"modal fade");nodo.tabIndex=-1;nodo.setAttribute("aria-label",titulo);
  const dialog=n("div",null,"modal-dialog modal-lg modal-dialog-scrollable");
  const form=n("form",null,"modal-content ui-modal-desplazable");form.noValidate=true;
  const header=n("header",null,"modal-header"),cerrar=boton("Cerrar",()=>ocultarModalSeguro(nodo));cerrar.setAttribute("data-bs-dismiss","modal");
  header.append(n("h2",titulo,"modal-title fs-5"),cerrar);
  const body=n("div",null,"modal-body"),mensaje=n("div");mensaje.setAttribute("role","status");
  const pie=n("footer",null,"modal-footer");
  body.append(mensaje);form.append(header,body,pie);dialog.append(form);nodo.append(dialog);document.body.append(nodo);
  const instancia=new bootstrap.Modal(nodo,{backdrop:"static"});
  const m={nodo,body,pie,form,error:mensaje,cerrar:()=>ocultarModalSeguro(nodo),limpiar:[]};
  nodo.addEventListener("hide.bs.modal",e=>{if(m.op?.pendiente){e.preventDefault();toast("Resultado pendiente: reintente la misma operación.",{tipo:"advertencia"});}});
  nodo.addEventListener("hidden.bs.modal",()=>{m.limpiar.forEach(f=>f());instancia.dispose();nodo.remove();modal=null;});
  form.addEventListener("submit",e=>e.preventDefault());modal=m;instancia.show();return m;
}
async function enviarFinanciero(m,b,ruta,cuerpo) {
  if(!m.op)m.op=crearOperacion(m.form,b);
  try{return await m.op.enviar("POST",base+ruta,cuerpo);}
  catch(e) {
    // Un 409 explícito se puede corregir SOLO tras comprobar, bajo el bloqueo
    // del servidor, que no existe una operación confirmada con ese UUID/actor.
    if(e.status===409 && m.op.pendiente) {
      const estado=await get(`/operaciones/${encodeURIComponent(m.op.pendiente.cuerpo.claveOperacion)}`);
      if(!estado.confirmada)m.op.limpiar();
    }
    throw e;
  }
}
function buscador(p,etiqueta,ruta,elegir,m) {
  const cont=n("div",null,"mb-3"),entrada=campo(cont,etiqueta,"search"),lista=n("div",null,"d-flex flex-wrap gap-2 mb-2");
  const pag=n("div",null,"d-flex gap-2 mb-3");cont.append(lista,pag);p.append(cont);
  let pagina=0,secuencia=0,timer;
  async function cargar() {
    const turno=++secuencia,q=entrada.value.trim();lista.replaceChildren();pag.replaceChildren();
    if(q.length<2)return;
    try {
      const datos=await get(`${ruta}?${new URLSearchParams({q,pagina})}`);
      if(turno!==secuencia || !cont.isConnected)return;
      for(const f of datos.items)lista.append(boton(`${f.nombre}${f.dni?` · ${f.dni}`:""}${f.precio!=null?` · ${dinero(f.precio)} · stock ${f.stock}`:""}`,()=>elegir(f)));
      if(!datos.items.length)lista.append(n("span","Sin resultados","text-muted"));
      if(pagina>0)pag.append(boton("Anterior",()=>{pagina--;return cargar();}));
      if(pagina+1<datos.totalPaginas)pag.append(boton("Siguiente",()=>{pagina++;return cargar();}));
    }catch(e){if(turno===secuencia)error(e,m.error);}
  }
  entrada.addEventListener("input",()=>{clearTimeout(timer);secuencia++;pagina=0;timer=setTimeout(cargar,300);});
  m.limpiar.push(()=>{clearTimeout(timer);secuencia++;});
  return entrada;
}
async function comprobante(id) {
  const r=await get(`/ventas/${id}`),m=abrir(`Comprobante interno · ${r.numero}`);
  m.body.append(n("p",`${r.cliente} · ${r.fecha} · ${r.medio}`));
  tabla(m.body,[["producto","Producto"],["presentacion","Presentación"],["cantidad","Cantidad"],["cantidadBase","Unidades base"],["precio","Precio",dinero],["subtotal","Subtotal",dinero]],r.detalles);
  m.body.append(n("p",`Total: ${dinero(r.total)} · IGV incluido: ${dinero(r.igv)} · Recibido: ${dinero(r.recibido)} · Vuelto: ${dinero(r.vuelto)} · Pendiente: ${dinero(r.pendiente??0)}`,"fw-semibold"),
    n("p","Comprobante interno. No es boleta/factura electrónica ni acredita emisión ante SUNAT.","small text-muted"));
}
function camposCliente(p,item={}) {
  const dni=campo(p,"DNI","text",item.dni);dni.pattern="[0-9]{8}";dni.maxLength=8;dni.required=true;dni.readOnly=!!item.id;
  const nombres=campo(p,"Nombres","text",item.nombres),paterno=campo(p,"Apellido paterno","text",item.apellidoPaterno),materno=campo(p,"Apellido materno","text",item.apellidoMaterno);
  [nombres,paterno,materno].forEach(e=>e.maxLength=80);nombres.required=paterno.required=true;
  if(!item.id)p.append(boton("Consultar DNI · Factiliza",async()=>{
    if(!dni.reportValidity())return;
    const consultado=dni.value.trim();
    const d=await api("GET",`/api/personas/consultar-dni/${encodeURIComponent(consultado)}`,undefined,{fresco:true});
    if(dni.value.trim()!==consultado)return;
    const datos=d.data||d;nombres.value=datos.nombres||"";paterno.value=datos.apellido_paterno||"";materno.value=datos.apellido_materno||"";
  }));
  const datos=()=>{
    if(![dni,nombres,paterno,materno].every(e=>e.reportValidity()))throw new Error("Revisa DNI y nombres del cliente.");
    return {dni:dni.value.trim(),nombres:nombres.value.trim(),apellidoPaterno:paterno.value.trim(),apellidoMaterno:materno.value.trim()||null};
  };
  return datos;
}
async function editarCliente(fila) {
  const item=fila?await get(`/clientes/${fila.id}`):null,m=abrir(item?"Editar cliente":"Registrar cliente · DNI");
  const datos=camposCliente(m.body,item||{});
  m.body.append(n("p","Sin teléfono. La consulta externa es explícita; si falla, se permite completar datos manualmente.","small text-muted"));
  m.pie.append(boton("Guardar",async()=>{
    await api(item?"PUT":"POST",base+`/clientes${item?`/${item.id}`:""}`,datos());
    m.cerrar();await recargar();
  },"btn-primary"));
}
async function perfil(fila) {
  const c=await get(`/clientes/${fila.id}`),m=abrir(c.nombre);
  m.body.append(n("p",`DNI: ${c.dni??"General"} · Compras válidas: ${c.compras} · ${c.candidato?"Candidato a crédito":"No alcanza cinco compras"} · Autorizado: ${c.autorizado?"Sí":"No"} · Pendiente: ${dinero(c.deuda)}`));
  if(Number(c.deudaLegacy)>0)m.body.append(n("p",`Crédito legacy: ${dinero(c.deudaLegacy)}. Requiere conciliación autorizada; no se fusiona con las cuentas actuales.`,"text-warning"));
  let pagina=0;const lista=n("div");m.body.append(lista);
  async function cargar() {
    const d=await get(`/clientes/${fila.id}/compras?pagina=${pagina}`);lista.replaceChildren();
    tabla(lista,[["id","Venta"],["fecha","Fecha"],["medio","Medio"],["total","Total",dinero]],d.items);
    const pie=n("div",null,"d-flex gap-2");
    if(pagina>0)pie.append(boton("Anterior",()=>{pagina--;return cargar();}));
    if(pagina+1<d.totalPaginas)pie.append(boton("Siguiente",()=>{pagina++;return cargar();}));lista.append(pie);
  }await cargar();
}
async function autorizar(fila) {
  const c=await get(`/clientes/${fila.id}`),m=abrir(`Autorización manual · ${c.nombre}`);
  const estado=campo(m.body,"Estado","text",c.autorizado?"SI":"NO",[["NO","No autorizado"],["SI","Autorizado"]]);
  const limite=campo(m.body,"Límite individual (S/)","number",c.limite),plazo=campo(m.body,"Plazo individual (días)","number",c.plazo);
  limite.min="0.01";limite.max="9999999999.99";limite.step="0.01";limite.required=true;
  plazo.min="1";plazo.max="32767";plazo.step="1";plazo.required=true;
  m.body.append(n("p",`${c.compras} compras válidas. Cinco compras identifican al candidato, pero nunca lo autorizan automáticamente. Sin intereses.`,"small text-muted"));
  m.pie.append(boton("Guardar autorización",async()=>{
    if(!limite.reportValidity()||!plazo.reportValidity())return;
    await api("PUT",`${base}/clientes/${fila.id}/credito`,{autorizado:estado.value==="SI",limite:Number(limite.value),plazoDias:Number(plazo.value),versionEsperada:c.version});
    m.cerrar();await recargar();
  },"btn-primary"));
}
function abonar(fila) {
  const m=abrir(`Abono en efectivo · cuenta ${fila.id}`);
  m.body.append(n("p",`${fila.cliente} · venta ${fila.venta} · saldo ${dinero(fila.saldo)}`));
  const monto=campo(m.body,"Importe recibido en efectivo","number");monto.required=true;monto.min="0.01";monto.max=fila.saldo;monto.step="0.01";
  const b=boton("Registrar abono",async()=>{
    if(!m.op?.pendiente && !monto.reportValidity())return;
    await enviarFinanciero(m,b,`/cuentas/${fila.id}/abonos`,{monto:Number(monto.value)});
    m.cerrar();await recargar();
  },"btn-primary");m.pie.append(b);
}
async function nuevaVenta() {
  const cfg=await get("/configuracion"),m=abrir("Nueva venta");
  let etapa=0,cliente=null,producto=null,presentaciones=[],carrito=[];
  const titulo=n("p",null,"fw-semibold"),pasos=[n("section"),n("section"),n("section")];
  m.body.append(titulo,...pasos);
  const elegido=n("p","Cliente general · venta anónima");pasos[0].append(elegido,boton("Usar cliente general",()=>{cliente=null;elegido.textContent="Cliente general · venta anónima";}));
  buscador(pasos[0],"Buscar cliente por DNI o nombre","/clientes",f=>{cliente=f;elegido.textContent=f.nombre;},m);
  if(puede("cliente:crear")) {
    const grupo=n("details"),resumen=n("summary","Registrar cliente mediante DNI");grupo.append(resumen);
    const datos=camposCliente(grupo);
    grupo.append(boton("Guardar y seleccionar cliente",async()=>{
      const f=await api("POST",base+"/clientes",datos());cliente=f;elegido.textContent=f.nombre;grupo.open=false;
    }));pasos[0].append(grupo);
  }
  const seleccionado=n("p","Selecciona un producto.");
  let turno=0;
  const selector=campo(pasos[1],"Presentación","text","",[]);
  const cantidad=campo(pasos[1],"Cantidad de presentaciones","number",1);cantidad.min="1";cantidad.max="999999999";cantidad.step="1";cantidad.required=true;
  const resumenProducto=n("p");
  buscador(pasos[1],"Buscar producto por nombre o código de barras","/productos",async f=>{
    const actual=++turno;producto=null;selector.replaceChildren();seleccionado.textContent="Consultando presentaciones…";
    const datos=await get(`/productos/${f.id}/presentaciones`);
    if(actual!==turno)return;
    producto=f;presentaciones=datos;seleccionado.textContent=f.nombre;
    datos.forEach((p,i)=>{const o=n("option",`${p.nombre} · ${p.factor} unidades · ${dinero(p.precio)}`);o.value=i;selector.append(o);});mostrarPrecio();
  },m);
  m.limpiar.push(()=>turno++);
  pasos[1].append(seleccionado,resumenProducto);
  function mostrarPrecio() {
    const p=presentaciones[Number(selector.value)];
    resumenProducto.textContent=p?`Stock global: ${producto.stock} unidades. Selección: ${Number(cantidad.value)*Number(p.factor)} unidades base. Subtotal: ${dinero(Number(cantidad.value)*Number(p.precio))}. Disponibilidad final validada por servidor.`:"";
  }
  selector.addEventListener("change",mostrarPrecio);cantidad.addEventListener("input",mostrarPrecio);
  const lista=n("div"),total=n("p",null,"fw-semibold");
  pasos[1].append(boton("Agregar producto",()=>{
    if(!producto || !cantidad.reportValidity() || !Number.isSafeInteger(Number(cantidad.value)))throw new Error("Selecciona producto y cantidad entera.");
    const p=presentaciones[Number(selector.value)];
    if(!p || !(Number(p.precio)>0))throw new Error("Presentación sin precio aprobado.");
    const q=Number(cantidad.value),unidades=q*Number(p.factor);
    if(!Number.isSafeInteger(q*Math.round(Number(p.precio)*100)) ||
       importe()+q*Number(p.precio)>9999999999.99)throw new Error("El importe supera el límite admitido.");
    const otras=carrito.filter(l=>l.idProducto===producto.id).reduce((s,l)=>s+l.cantidad*l.factor,0);
    if(!Number.isSafeInteger(unidades)||unidades+otras>Number(producto.stock))throw new Error("La selección supera el stock global mostrado.");
    carrito.push({idProducto:producto.id,idPresentacion:p.id,cantidad:q,precioEsperado:Number(p.precio),factor:Number(p.factor),nombre:producto.nombre,presentacion:p.nombre});
    dibujar();
  },"btn-primary"),lista,total);
  function importe(){return carrito.reduce((s,l)=>s+Math.round(l.cantidad*l.precioEsperado*100),0)/100;}
  function dibujar() {
    lista.replaceChildren();tabla(lista,[["nombre","Producto"],["presentacion","Presentación"],["cantidad","Cantidad"],["precioEsperado","Precio",dinero]],carrito,(f,td)=>td.append(boton("Retirar",()=>{carrito.splice(carrito.indexOf(f),1);dibujar();})));
    total.textContent=`Total: ${dinero(importe())}`;
  }dibujar();
  const resumen=n("p",null,"fw-semibold"),medio=campo(pasos[2],"Medio de cobro","text","EFECTIVO",[["EFECTIVO","Efectivo"],["YAPE","Yape"],["CREDITO","A cuenta"]]);
  const efectivo=n("div"),digital=n("div"),credito=n("p");
  const recibido=campo(efectivo,"Efectivo recibido (S/)","number");recibido.min="0";recibido.step="0.01";recibido.max="9999999999.99";
  const cambio=n("p");efectivo.append(cambio);
  if(cfg.qrYape && /^https:\/\/res\.cloudinary\.com\//.test(cfg.qrYape)) {
    const img=n("img",null,"img-fluid d-block mb-3");img.src=cfg.qrYape;img.alt="QR Yape propio de la bodega";img.width=240;digital.append(img);
  }else digital.append(n("p","QR propio pendiente de configurar. Yape no está disponible.","text-warning"));
  const confirmado=campo(digital,"Confirmo que verifiqué el abono Yape en la cuenta de la bodega","checkbox");confirmado.checked=false;
  pasos[2].append(resumen,efectivo,digital,credito);
  let revision=0;
  async function actualizarCobro() {
    const actual=++revision;resumen.textContent=`${cliente?.nombre||"Cliente general"} · Total ${dinero(importe())}`;
    efectivo.hidden=medio.value!=="EFECTIVO";digital.hidden=medio.value!=="YAPE";credito.hidden=medio.value!=="CREDITO";
    recibido.disabled=efectivo.hidden;confirmado.disabled=digital.hidden;
    cambio.textContent=Number(recibido.value)>=importe()?`Vuelto: ${dinero(Number(recibido.value)-importe())}`:"Efectivo insuficiente.";
    credito.textContent="A cuenta exige un cliente autorizado y sin vencimientos.";
    if(medio.value==="CREDITO"&&cliente) {
      const c=await get(`/clientes/${cliente.id}`);if(actual!==revision)return;
      credito.textContent=`${c.autorizado?"Autorizado":"NO autorizado"} · Límite ${dinero(c.limite)} · Pendiente ${dinero(c.deuda)} · Plazo ${c.plazo??"sin configurar"} días. Se revalida vencimiento y límite al guardar.`;
    }
  }
  medio.addEventListener("change",()=>actualizarCobro().catch(e=>error(e,m.error)));
  recibido.addEventListener("input",()=>{cambio.textContent=Number(recibido.value)>=importe()?`Vuelto: ${dinero(Number(recibido.value)-importe())}`:"Efectivo insuficiente.";});
  const anterior=boton("Anterior",()=>{if(etapa>0){etapa--;mostrar();}});
  const siguiente=boton("Continuar",async()=>{
    if(etapa===1&&!carrito.length)throw new Error("Agrega al menos un producto.");
    if(etapa<2){etapa++;mostrar();if(etapa===2)await actualizarCobro();}
  },"btn-primary");
  const guardar=boton("Confirmar venta y emitir comprobante",async()=>{
    if(!m.op?.pendiente) {
      if(!carrito.length)throw new Error("Carrito vacío.");
      if(medio.value==="EFECTIVO"&&(!recibido.reportValidity()||Number(recibido.value)<importe()))throw new Error("Efectivo insuficiente.");
      if(medio.value==="YAPE"&&(!cfg.qrYape||!confirmado.checked))throw new Error("Verifica y confirma el pago Yape.");
      if(medio.value==="CREDITO"&&!cliente)throw new Error("Selecciona un cliente autorizado, no el general.");
    }
    const body={idCliente:cliente?.id??null,detalles:carrito.map(({idProducto,idPresentacion,cantidad,precioEsperado})=>({idProducto,idPresentacion,cantidad,precioEsperado})),
      medio:medio.value,recibido:medio.value==="EFECTIVO"?Number(recibido.value):null,yapeConfirmado:medio.value==="YAPE"&&confirmado.checked};
    const r=await enviarFinanciero(m,guardar,"/ventas",body);
    m.nodo.addEventListener("hidden.bs.modal",()=>comprobante(r.id).catch(e=>toast(e.message,{tipo:"error"})),{once:true});
    m.cerrar();await recargar();
  },"btn-primary");
  m.pie.append(anterior,siguiente,guardar);
  function mostrar(){pasos.forEach((p,i)=>p.hidden=i!==etapa);titulo.textContent=`${etapa+1} de 3 · ${["Cliente","Productos","Cobro"][etapa]}`;anterior.hidden=etapa===0;siguiente.hidden=etapa===2;guardar.hidden=etapa!==2;m.error.replaceChildren();}
  mostrar();
}
const columnas={
  ventas:[["id","Venta"],["fecha","Fecha"],["cliente","Cliente"],["medio","Medio"],["total","Total",dinero]],
  comprobantes:[["numero","Comprobante"],["fecha","Fecha"],["cliente","Cliente"],["total","Total",dinero]],
  clientes:[["dni","DNI"],["nombre","Cliente"],["compras","Compras válidas",(v,f)=>f.dni&&Number(v)>=5?`${v} · Candidato`:v],["autorizado","Crédito",v=>v?"Autorizado":"No autorizado"],["deuda","Pendiente (cuentas)",dinero]],
  autorizados:[["dni","DNI"],["nombre","Cliente"],["limite","Límite",dinero],["plazo","Días"],["deuda","Pendiente",dinero]],
  cuentas:[["id","Cuenta"],["venta","Venta"],["cliente","Cliente"],["vencimiento","Vencimiento"],["total","Original",dinero],["saldo","Pendiente",dinero]],
  abonos:[["id","Abono"],["cuenta","Cuenta"],["venta","Venta"],["cliente","Cliente"],["fecha","Fecha"],["monto","Efectivo recibido",dinero]]
};
function vista(panel,recurso,permisos) {
  if(!permisos.some(puede))return;
  const elemento=document.getElementById(panel),card=n("div",null,"card"),body=n("div",null,"card-body");
  const controles=n("div",null,"d-flex flex-wrap align-items-end gap-3 mb-3"),mensaje=n("div");mensaje.setAttribute("role","status");
  const q=campo(controles,"Buscar","search"),fecha=["ventas","comprobantes"].includes(recurso)?campo(controles,"Fecha","date",hoy()):null;
  const estado=recurso==="cuentas"?campo(controles,"Estado","text","PENDIENTES",[["PENDIENTES","Pendientes"],["VENCIDAS","Vencidas"],["TODAS","Todas"]]):null;
  const filas=n("div"),pie=n("div",null,"d-flex flex-wrap align-items-center gap-2");
  const resumen=n("span",null,"small");
  const v={elemento,recurso,q,fecha,estado,filas,mensaje,resumen,pagina:0,turno:0};
  const previo=boton("Anterior",()=>{if(v.pagina){v.pagina--;return cargar(v);}});
  const proximo=boton("Siguiente",()=>{v.pagina++;return cargar(v);});v.previo=previo;v.proximo=proximo;
  controles.append(botonLimpiarFiltros(async()=>{clearTimeout(v.timer);v.turno++;q.value="";if(fecha)fecha.value=hoy();if(estado)estado.value="PENDIENTES";v.pagina=0;await cargar(v);},{onError:e=>error(e,mensaje)}));
  if(recurso==="ventas"&&puede("venta:crear"))controles.append(boton("Nueva venta",nuevaVenta,"btn-primary"));
  if(recurso==="clientes"&&puede("cliente:crear"))controles.append(boton("Registrar cliente",()=>editarCliente(),"btn-primary"));
  if(recurso==="autorizados"&&puede("cuenta-cobrar:generar"))controles.append(boton("Autorizar cliente",()=>{
    const m=abrir("Seleccionar cliente para autorización");
    buscador(m.body,"Buscar por DNI o nombre","/clientes",async f=>{
      m.nodo.addEventListener("hidden.bs.modal",()=>autorizar(f).catch(e=>toast(e.message,{tipo:"error"})),{once:true});m.cerrar();
    },m);
  },"btn-primary"));
  q.addEventListener("input",()=>{clearTimeout(v.timer);v.turno++;v.timer=setTimeout(()=>{v.pagina=0;cargar(v);},300);});
  [fecha,estado].filter(Boolean).forEach(e=>e.addEventListener("change",()=>{v.pagina=0;cargar(v);}));
  pie.append(resumen,previo,proximo);body.append(controles,mensaje,filas,pie);card.append(body);elemento.append(card);vistas.push(v);
  return v;
}
async function cargar(v) {
  const turno=++v.turno;v.previo.disabled=v.proximo.disabled=true;
  const params=new URLSearchParams({q:v.q.value,pagina:v.pagina});if(v.fecha)params.set("fecha",v.fecha.value);if(v.estado)params.set("estado",v.estado.value);
  v.filas.replaceChildren(skeleton("tabla",{filas:5,columnas:columnas[v.recurso].length}));v.mensaje.replaceChildren();
  try {
    const d=await get(`/${v.recurso}?${params}`);if(turno!==v.turno)return;
    if(d.totalPaginas>0&&v.pagina>=d.totalPaginas){v.pagina=d.totalPaginas-1;return cargar(v);}
    v.filas.replaceChildren();tabla(v.filas,columnas[v.recurso],d.items,(f,td)=>{
      if(["ventas","comprobantes"].includes(v.recurso)&&f.numero!=="Histórico")td.append(boton("Ver comprobante",()=>comprobante(f.id)));
      if(["clientes","autorizados"].includes(v.recurso)) {
        td.append(boton("Historial",()=>perfil(f)));
        if(puede("cliente:editar")&&f.dni)td.append(boton("Editar",()=>editarCliente(f)));
        if(puede("cuenta-cobrar:generar")&&f.dni)td.append(boton("Crédito",()=>autorizar(f)));
      }
      if(v.recurso==="cuentas"&&Number(f.saldo)>0&&puede("pago-cuenta:registrar"))td.append(boton("Abonar efectivo",()=>abonar(f)));
    });
    v.resumen.textContent=`${d.totalElementos} registros · página ${d.totalPaginas?v.pagina+1:0} de ${d.totalPaginas}`;
    v.previo.disabled=v.pagina===0;v.proximo.disabled=v.pagina+1>=d.totalPaginas;
  }catch(e){if(turno===v.turno){v.filas.replaceChildren();v.resumen.textContent="";error(e,v.mensaje);}}
}
async function recargar(){await Promise.all(vistas.filter(v=>v.elemento.classList.contains("active")).map(cargar));}
export async function iniciar(modo) {
  try {
    sesion=await obtenerSesion();
    const definiciones=modo==="ventas"?
      [["pane-ventas-dia","ventas",["venta:crear"]],["pane-clientes","clientes",["venta:crear","cliente:crear","cliente:editar"]],["pane-comprobantes","comprobantes",["venta:crear","boleta:ver"]]]:
      [["pane-ctas","cuentas",["cuenta-cobrar:ver"]],["pane-autorizados","autorizados",["cuenta-cobrar:ver","cuenta-cobrar:generar"]],["pane-cobros","abonos",["pago-cuenta:ver","pago-cuenta:registrar"]]];
    definiciones.forEach(([panel,recurso,permisos])=>vista(panel,recurso,permisos));
    document.querySelectorAll('[data-bs-toggle="tab"]').forEach(b=>b.addEventListener("shown.bs.tab",recargar));
    await recargar();
  }catch(e){error(e,document.querySelector("main"));}
}
