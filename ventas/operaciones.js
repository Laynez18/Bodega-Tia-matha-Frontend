import { api, obtenerSesion } from "../login/login.js";
import { skeleton, estadoDesdeError, botonLimpiarFiltros, conBotonCargando, toast } from "../assets/componentes-ui.js";
import { crearOperacion, ocultarModalSeguro } from "../assets/operacion-financiera.js";
import { documentoVenta, descargarPDF, imprimirComprobante } from "./comprobante.js";
import { instalarLectorCamara } from "./lector-camara.js";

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
  entrada.addEventListener("input",()=>{entrada.cancelarBusqueda();pagina=0;timer=setTimeout(cargar,300);});
  entrada.cancelarBusqueda=()=>{clearTimeout(timer);secuencia++;lista.replaceChildren();pag.replaceChildren();};
  m.limpiar.push(()=>{clearTimeout(timer);secuencia++;});
  return entrada;
}
async function comprobante(id) {
  const r=await get(`/ventas/${id}`),m=abrir(`Comprobante interno · ${r.numero}`);
  m.nodo.classList.add("ven-comprobante");
  const documento=documentoVenta(r);m.body.append(documento);
  m.pie.append(boton("Descargar PDF",()=>descargarPDF(r),"btn-primary"),
    boton("Imprimir",()=>imprimirComprobante(documento)));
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
  m.nodo.classList.add("ven-venta");
  let etapa=0,cliente=null,estadoCliente="general",datosDni=null,dniConsultado="",registro=null,consulta=null;
  let revisionCliente=0,timerCliente,cerrado=false,producto=null,carrito=[],trabajos=0,cola=Promise.resolve(),confirmando=false;
  const pasos=[n("section"),n("section"),n("section")],indicador=n("ol",null,"ven-etapas");
  const etapas=["Cliente","Productos","Pago"].map((nombre,i)=>{
    const li=n("li");li.append(n("span",String(i+1),"ven-etapa-numero"),n("span",nombre));indicador.append(li);return li;
  });
  const contenido=n("fieldset",null,"ven-flujo");contenido.append(...pasos);m.body.append(indicador,contenido);
  const clienteCampos=n("div",null,"ven-cliente-campos"),dni=campo(clienteCampos,"DNI del cliente","text");
  dni.pattern="[0-9]{8}";dni.maxLength=8;dni.inputMode="numeric";dni.autocomplete="off";
  const nombre=campo(clienteCampos,"Nombre del cliente","text");nombre.readOnly=true;
  const ayudaCliente=n("p","Sin cliente identificado: se utilizará el cliente general.","small text-muted");
  const alta=n("fieldset",null,"ven-alta-cliente");alta.hidden=true;alta.append(n("legend","Datos del nuevo cliente"));
  const nombres=campo(alta,"Nombres"),paterno=campo(alta,"Apellido paterno"),materno=campo(alta,"Apellido materno");
  [nombres,paterno,materno].forEach(e=>e.maxLength=80);nombres.required=paterno.required=true;
  function seleccionarCliente(c) {
    if(!Number.isSafeInteger(c?.id)||c.id<=0||c.dni!==dni.value.trim())throw new Error("Respuesta de cliente incompleta o DNI distinto. No se continuará como cliente general.");
    cliente={id:c.id,dni:c.dni,nombre:c.nombre};estadoCliente="identificado";nombre.value=c.nombre;
    ayudaCliente.textContent="Cliente identificado y seleccionado para esta venta.";alta.hidden=true;
  }
  function actualizarNavegacion() {
    if(typeof siguiente==="undefined")return;
    if(!siguiente.classList.contains("btn-cargando"))siguiente.disabled=!!consulta||!!registro||trabajos>0;
    nuevo.disabled=!puede("cliente:crear")||!!cliente||!!consulta||!!registro||!/^[0-9]{8}$/.test(dni.value.trim());
  }
  async function consultarCliente() {
    const valor=dni.value.trim();
    if(consulta && dniConsultado===valor)return consulta;
    if(dniConsultado===valor&&["identificado","sinRegistro","general"].includes(estadoCliente))return;
    const turno=++revisionCliente;dniConsultado=valor;cliente=null;datosDni=null;
    if(!valor){estadoCliente="general";nombre.value="";ayudaCliente.textContent="Sin cliente identificado: se utilizará el cliente general.";return;}
    if(!dni.reportValidity())throw new Error("Introduce ocho dígitos de DNI o deja el campo vacío.");
    estadoCliente="consultando";ayudaCliente.textContent="Buscando cliente registrado…";
    const tarea=(async()=>{
      const r=await get(`/clientes/dni/${encodeURIComponent(valor)}`);
      if(turno!==revisionCliente||cerrado)return;
      if(r.encontrado){seleccionarCliente(r.cliente);return;}
      estadoCliente="sinRegistro";ayudaCliente.textContent="No está registrado. Usa Nuevo cliente para asociarlo; si no lo registras, la venta será del cliente general.";
      try {
        const externo=await api("GET",`/api/personas/consultar-dni/${encodeURIComponent(valor)}`,undefined,{fresco:true}),d=externo.data||externo;
        if(turno!==revisionCliente||cerrado)return;
        if(d.numero && d.numero!==valor)throw new Error("La consulta devolvió otro DNI.");
        datosDni={dni:valor,nombres:d.nombres||"",apellidoPaterno:d.apellido_paterno||"",apellidoMaterno:d.apellido_materno||""};
        nombre.value=[datosDni.nombres,datosDni.apellidoPaterno,datosDni.apellidoMaterno].filter(Boolean).join(" ");
      }catch(e){if(turno===revisionCliente){ayudaCliente.textContent="Cliente no registrado; consulta externa no disponible. Nuevo cliente permite completar los datos manualmente, o continuar con cliente general.";}}
    })();
    consulta=tarea;actualizarNavegacion();
    try {await tarea;}catch(e){if(turno!==revisionCliente||cerrado)return;estadoCliente="error";ayudaCliente.textContent="No se pudo comprobar el cliente. Reintenta; no se sustituirá silenciosamente por el general.";throw e;}
    finally{if(consulta===tarea)consulta=null;actualizarNavegacion();}
  }
  async function asegurarCliente() {
    clearTimeout(timerCliente);
    if(registro)await registro;
    await consultarCliente();
    if(estadoCliente==="error"||estadoCliente==="consultando")throw new Error("Espera a que se confirme la identidad del cliente.");
    if(estadoCliente==="identificado"&&(!Number.isSafeInteger(cliente?.id)||cliente.dni!==dni.value.trim()))
      throw new Error("La identidad seleccionada no es válida; no se enviará como cliente general.");
  }
  const nuevo=boton("Nuevo cliente",async()=>{
    await asegurarCliente();if(cliente)return;
    nombres.value=datosDni?.nombres||"";paterno.value=datosDni?.apellidoPaterno||"";materno.value=datosDni?.apellidoMaterno||"";
    alta.hidden=false;nombres.focus();
  },"btn-outline-secondary");
  nuevo.hidden=!puede("cliente:crear");
  alta.append(boton("Guardar cliente",async()=>{
    if(![dni,nombres,paterno,materno].every(e=>e.reportValidity()))return;
    const valor=dni.value.trim();dni.disabled=true;estadoCliente="guardando";
    const tarea=(async()=>{
      const r=await api("POST",base+"/clientes",{dni:valor,nombres:nombres.value.trim(),apellidoPaterno:paterno.value.trim(),apellidoMaterno:materno.value.trim()||null});
      if(cerrado)return;
      if(!Number.isSafeInteger(r?.id)) {
        const recuperado=await get(`/clientes/dni/${encodeURIComponent(valor)}`);
        if(!recuperado.encontrado)throw new Error("Cliente guardado sin identificación confirmada. Reintenta la búsqueda, no una venta general.");
        seleccionarCliente(recuperado.cliente);
      }else seleccionarCliente(r);
      dniConsultado=valor;
    })();
    registro=tarea;actualizarNavegacion();
    try {await tarea;}catch(e){estadoCliente="error";throw e;}
    finally{registro=null;dni.disabled=false;actualizarNavegacion();}
  },"btn-primary"));
  clienteCampos.append(nuevo);pasos[0].append(clienteCampos,ayudaCliente,alta);
  dni.addEventListener("input",()=>{
    clearTimeout(timerCliente);revisionCliente++;cliente=null;datosDni=null;nombre.value="";dniConsultado="";estadoCliente="pendiente";alta.hidden=true;
    ayudaCliente.textContent=dni.value.trim()?"Completa el DNI para identificar al cliente.":"Sin cliente identificado: se utilizará el cliente general.";
    if(/^[0-9]{8}$/.test(dni.value.trim()))timerCliente=setTimeout(()=>consultarCliente().catch(e=>error(e,m.error)),300);
    actualizarNavegacion();
  });
  dni.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();asegurarCliente().catch(e=>error(e,m.error));}});
  const seleccion=n("p","Selecciona un resultado de la búsqueda para agregarlo.","small text-muted");
  let revisionProducto=0;
  const entrada=buscador(pasos[1],"Buscar producto por nombre o código de barras","/productos",f=>{
    revisionProducto++;producto=f;sincronizarProducto();
  },m);
  const agregar=n("button","Agregar producto","btn btn-sm btn-primary");agregar.type="button";agregar.disabled=true;
  function sincronizarProducto() {
    seleccion.textContent=producto?producto.nombre:"Selecciona un resultado de la búsqueda para agregarlo.";
    agregar.disabled=!producto||agregar.classList.contains("btn-cargando");
  }
  function limpiarProducto() {
    revisionProducto++;entrada.cancelarBusqueda();entrada.value="";producto=null;sincronizarProducto();
  }
  function terminarProducto(turno) {
    if(cerrado||turno!==revisionProducto)return;
    limpiarProducto();entrada.focus();
  }
  entrada.addEventListener("input",()=>{revisionProducto++;producto=null;sincronizarProducto();});
  agregar.addEventListener("click",async()=>{
    const elegido=producto,turno=revisionProducto;
    try {
      await conBotonCargando(agregar,()=>encolar(async()=>{
        await agregarProducto(elegido);terminarProducto(turno);
      }));
    }catch(e){error(e,m.error);}
    finally{sincronizarProducto();}
  });
  const escaneo=n("div",null,"form-check mb-3"),modo=n("input",null,"form-check-input");modo.type="checkbox";modo.id="ven-modo-escaneo";modo.checked=true;
  const etiqueta=n("label","Modo escaneo habilitado · lector USB por teclado, termina con Enter en el buscador.","form-check-label");etiqueta.htmlFor=modo.id;
  escaneo.append(modo,etiqueta);modo.addEventListener("change",()=>{etiqueta.textContent=modo.checked?"Modo escaneo habilitado · Enter en el buscador agrega el código exacto.":"Modo escaneo deshabilitado · búsqueda manual disponible.";});
  pasos[1].append(seleccion,agregar,escaneo);
  entrada.addEventListener("keydown",e=>{
    if(e.key!=="Enter"||!modo.checked||etapa!==1||e.isComposing||e.repeat)return;
    e.preventDefault();const codigo=entrada.value.trim();if(!codigo)return;
    buscarCodigoExacto(codigo);
  });
  function buscarCodigoExacto(codigo) {
    if(cerrado||etapa!==1)return;
    limpiarProducto();entrada.focus();const turno=revisionProducto;
    encolar(async()=>{
      const r=await get(`/productos/codigo?${new URLSearchParams({codigo})}`);
      if(!r.encontrado){toast("Código no encontrado.",{tipo:"advertencia",duracion:2500});return;}
      await agregarProducto(r.producto);
      terminarProducto(turno);
    }).catch(e=>error(e,m.error)).finally(()=>{
      if(!cerrado&&turno===revisionProducto){sincronizarProducto();entrada.focus();}
    });
  }
  instalarLectorCamara(m,entrada,buscarCodigoExacto);
  const lista=n("div"),total=n("p",null,"ven-total");pasos[1].append(lista,total);
  function encolar(accion) {
    trabajos++;actualizarNavegacion();
    const tarea=cola.then(()=>{if(!cerrado)return accion();});cola=tarea.catch(()=>{});
    return tarea.finally(()=>{trabajos--;actualizarNavegacion();});
  }
  function validarCarrito(lineas) {
    const consumo=new Map();let centimos=0;
    for(const l of lineas) {
      const bases=l.cantidad*l.factor,costo=l.cantidad*Math.round(l.precioEsperado*100);
      if(!Number.isSafeInteger(l.cantidad)||l.cantidad<1||!Number.isSafeInteger(l.factor)||l.factor<1||!(l.precioEsperado>0)||!Number.isFinite(l.stock)||!Number.isSafeInteger(bases)||bases>999999999||!Number.isSafeInteger(costo))throw new Error("Utiliza cantidades enteras dentro del límite admitido.");
      consumo.set(l.idProducto,(consumo.get(l.idProducto)||0)+bases);
      if(consumo.get(l.idProducto)>l.stock)throw new Error(`Stock acumulado insuficiente para ${l.nombre}.`);
      centimos+=costo;
    }
    if(!Number.isSafeInteger(centimos)||centimos>999999999999||lineas.length>100)throw new Error("La venta supera el límite admitido.");
  }
  function consolidar(lineas) {
    const unicas=new Map();
    for(const l of lineas) {
      const k=`${l.idProducto}:${l.idPresentacion??"base"}`;
      if(unicas.has(k))unicas.get(k).cantidad+=l.cantidad;else unicas.set(k,{...l});
    }return [...unicas.values()];
  }
  async function agregarProducto(p) {
    if(!p)throw new Error("Selecciona un producto.");
    if(![...lista.querySelectorAll("input")].every(e=>e.reportValidity()))throw new Error("Corrige las cantidades antes de agregar otro producto.");
    const opciones=await get(`/productos/${p.id}/presentaciones`);if(cerrado)return;
    const inicial=opciones.find(x=>x.id==null);
    if(!inicial||!(Number(inicial.precio)>0))throw new Error("Producto sin precio de presentación base.");
    const candidatas=carrito.map(l=>({...l,stock:l.idProducto===p.id?Number(p.stock):l.stock}));
    candidatas.push({idProducto:p.id,idPresentacion:null,cantidad:1,precioEsperado:Number(inicial.precio),factor:1,nombre:p.nombre,presentacion:inicial.nombre,stock:Number(p.stock),opciones});
    const nuevas=consolidar(candidatas);validarCarrito(nuevas);carrito=nuevas;dibujar();
  }
  function importe(){return carrito.reduce((s,l)=>s+l.cantidad*Math.round(l.precioEsperado*100),0)/100;}
  function dibujar() {
    lista.replaceChildren();const scroll=n("div",null,"table-responsive"),t=n("table",null,"table table-hover align-middle"),head=n("thead"),tr=n("tr"),body=n("tbody");
    ["Producto","Presentación","Precio unitario","Cantidad","Subtotal","Retirar"].forEach(x=>tr.append(n("th",x)));head.append(tr);
    for(const l of carrito) {
      const fila=n("tr"),cproducto=n("td",l.nombre),cp=n("td"),precio=n("td",dinero(l.precioEsperado)),cq=n("td"),subtotal=n("td",dinero(l.cantidad*l.precioEsperado)),acciones=n("td");
      const select=n("select",null,"form-select");select.setAttribute("aria-label",`Presentación de ${l.nombre}`);
      l.opciones.forEach((p,i)=>{const o=n("option",`${p.nombre} · ${p.factor} unid.`);o.value=i;o.selected=String(p.id??"base")===String(l.idPresentacion??"base");select.append(o);});cp.append(select);
      const q=n("input",null,"form-control");q.type="number";q.min="1";q.max="999999999";q.step="1";q.value=l.cantidad;q.required=true;q.setAttribute("aria-label",`Cantidad de ${l.nombre}`);
      const cambiarCantidad=cantidad=>{
        const nuevas=carrito.map(x=>x===l?{...x,cantidad}:x);validarCarrito(nuevas);
        l.cantidad=cantidad;q.value=cantidad;q.setCustomValidity("");subtotal.textContent=dinero(cantidad*l.precioEsperado);total.textContent=`Total: ${dinero(importe())}`;
      };
      const menos=boton("−",()=>cambiarCantidad(Math.max(1,l.cantidad-1))),mas=boton("+",()=>cambiarCantidad(l.cantidad+1));
      menos.setAttribute("aria-label",`Disminuir ${l.nombre}`);mas.setAttribute("aria-label",`Incrementar ${l.nombre}`);
      const edicion=n("div",null,"ven-cantidad");edicion.append(menos,q,mas);cq.append(edicion);
      q.addEventListener("input",()=>{try{q.setCustomValidity("");cambiarCantidad(Number(q.value));}catch(e){q.setCustomValidity(e.message);subtotal.textContent="Revisa cantidad";}});
      select.addEventListener("change",()=>{
        try {
          const p=l.opciones[Number(select.value)];
          const nuevas=consolidar(carrito.map(x=>x===l?{...x,idPresentacion:p.id,factor:Number(p.factor),precioEsperado:Number(p.precio),presentacion:p.nombre}:x));
          validarCarrito(nuevas);carrito=nuevas;dibujar();
        }catch(e){select.value=String(l.opciones.findIndex(p=>String(p.id??"base")===String(l.idPresentacion??"base")));error(e,m.error);}
      });
      acciones.append(boton("Retirar",()=>{carrito=carrito.filter(x=>x!==l);dibujar();},"btn-outline-danger"));
      fila.append(cproducto,cp,precio,cq,subtotal,acciones);body.append(fila);
    }
    t.append(head,body);scroll.append(t);lista.append(scroll);total.textContent=`Total: ${dinero(importe())}`;
  }dibujar();
  const resumen=n("p",null,"ven-total"),medio=campo(pasos[2],"Medio de cobro","text","EFECTIVO",[["EFECTIVO","Efectivo"],["YAPE","Yape"]]);
  const efectivo=n("div"),digital=n("div"),credito=n("p");
  const recibido=campo(efectivo,"Efectivo recibido (S/)","number");recibido.min="0";recibido.step="0.01";recibido.max="9999999999.99";
  const cambio=n("p");efectivo.append(cambio);
  if(cfg.qrYape && /^https:\/\/res\.cloudinary\.com\//.test(cfg.qrYape)) {
    const img=n("img",null,"img-fluid d-block mx-auto mb-4");img.src=cfg.qrYape;img.alt="QR Yape propio de la bodega";img.width=320;digital.append(img);
  }else digital.append(n("p","QR propio pendiente de configurar. Yape no está disponible.","text-warning"));
  const confirmacion=n("div",null,"d-flex justify-content-center mb-3"),check=n("div",null,"form-check");
  const confirmado=n("input",null,"form-check-input");confirmado.type="checkbox";confirmado.id="ven-yape-confirmado";confirmado.checked=false;
  const etiquetaConfirmado=n("label","Confirmo que he verificado la recepción del pago en Yape","form-check-label");etiquetaConfirmado.htmlFor=confirmado.id;
  check.append(confirmado,etiquetaConfirmado);confirmacion.append(check);digital.append(confirmacion);
  pasos[2].append(resumen,efectivo,digital,credito);
  let revision=0,creditoDisponible=false;
  async function actualizarCobro() {
    const actual=++revision,anterior=medio.value;creditoDisponible=false;
    [...medio.options].filter(o=>o.value==="CREDITO").forEach(o=>o.remove());
    resumen.textContent=`${cliente?.nombre||"Cliente general"} · Total ${dinero(importe())}`;
    mostrarCobro();
    if(cliente) {
      const estado=await get(`/clientes/${cliente.id}/credito-disponible?${new URLSearchParams({total:importe().toFixed(2)})}`);
      if(actual!==revision||cerrado)return;
      creditoDisponible=estado.disponible===true;
      if(creditoDisponible){const o=n("option","A cuenta");o.value="CREDITO";medio.append(o);if(anterior==="CREDITO")medio.value=anterior;}
    }
    mostrarCobro();
  }
  function mostrarCobro() {
    efectivo.hidden=medio.value!=="EFECTIVO";digital.hidden=medio.value!=="YAPE";credito.hidden=medio.value!=="CREDITO";
    recibido.disabled=efectivo.hidden;confirmado.disabled=digital.hidden;
    cambio.textContent=Number(recibido.value)>=importe()?`Vuelto: ${dinero(Number(recibido.value)-importe())}`:"Efectivo insuficiente.";
    credito.textContent="Crédito disponible para el cliente seleccionado. Se revalidará al confirmar la venta.";
  }
  medio.addEventListener("change",mostrarCobro);
  recibido.addEventListener("input",()=>{cambio.textContent=Number(recibido.value)>=importe()?`Vuelto: ${dinero(Number(recibido.value)-importe())}`:"Efectivo insuficiente.";});
  const anterior=boton("Anterior",()=>{if(etapa>0){etapa--;mostrar();}});
  const siguiente=boton("Continuar",async()=>{
    await asegurarCliente();await cola;
    if(etapa===1&&(!carrito.length||![...lista.querySelectorAll("input")].every(e=>e.reportValidity())))throw new Error("Agrega productos y revisa las cantidades.");
    validarCarrito(carrito);
    if(etapa<2){etapa++;mostrar();if(etapa===2)await actualizarCobro();}
  },"btn-primary");
  const guardar=boton("Confirmar venta y emitir comprobante",async()=>{
    if(confirmando)return;
    if(!m.op?.pendiente&&medio.value==="EFECTIVO"&&!recibido.reportValidity())return;
    confirmando=true;contenido.disabled=true;anterior.disabled=true;
    try {
    if(!m.op?.pendiente) {
      await asegurarCliente();await cola;validarCarrito(carrito);
      if(!carrito.length)throw new Error("Carrito vacío.");
      if(medio.value==="EFECTIVO"&&(!recibido.reportValidity()||Number(recibido.value)<importe()))throw new Error("Efectivo insuficiente.");
      if(medio.value==="YAPE"&&(!cfg.qrYape||!confirmado.checked))throw new Error("Verifica y confirma el pago Yape.");
      if(medio.value==="CREDITO") {
        await actualizarCobro();
        if(!cliente||!creditoDisponible)throw new Error("El crédito ya no está disponible. Revisa el medio de pago.");
      }
    }
    const idCliente=estadoCliente==="identificado"?cliente.id:null;
    const body={idCliente,dniCliente:/^[0-9]{8}$/.test(dni.value.trim())?dni.value.trim():null,detalles:carrito.map(({idProducto,idPresentacion,cantidad,precioEsperado})=>({idProducto,idPresentacion,cantidad,precioEsperado})),
      medio:medio.value,recibido:medio.value==="EFECTIVO"?Number(recibido.value):null,yapeConfirmado:medio.value==="YAPE"&&confirmado.checked};
    const r=await enviarFinanciero(m,guardar,"/ventas",body);
    confirmando=false;
    m.nodo.addEventListener("hidden.bs.modal",()=>comprobante(r.id).catch(e=>toast(e.message,{tipo:"error"})),{once:true});
    m.cerrar();await recargar();
    }finally {
      confirmando=false;contenido.disabled=false;
      if(!m.op?.pendiente)anterior.disabled=false;
    }
  },"btn-primary");
  m.pie.append(anterior,siguiente,guardar);
  function mostrar(){
    pasos.forEach((p,i)=>p.hidden=i!==etapa);
    etapas.forEach((li,i)=>{li.classList.toggle("actual",i===etapa);li.classList.toggle("completada",i<etapa);li.setAttribute("aria-label",`${i+1}. ${["Cliente","Productos","Pago"][i]}: ${i===etapa?"actual":i<etapa?"completada":"pendiente"}`);if(i===etapa)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current");});
    anterior.hidden=etapa===0;siguiente.hidden=etapa===2;guardar.hidden=etapa!==2;m.error.replaceChildren();actualizarNavegacion();
    if(etapa===1)entrada.focus();
  }
  m.nodo.addEventListener("hide.bs.modal",e=>{if(registro||confirmando){e.preventDefault();toast("Espera a que termine la operación actual.",{tipo:"advertencia"});}});
  m.limpiar.push(()=>{cerrado=true;revisionCliente++;revision++;clearTimeout(timerCliente);});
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
  const controles=n("div",null,"ven-filtros d-flex flex-wrap align-items-end gap-3 mb-3"),mensaje=n("div");mensaje.setAttribute("role","status");
  const q=campo(controles,"Buscar","search"),fecha=["ventas","comprobantes"].includes(recurso)?campo(controles,"Fecha","date",hoy()):null;
  const metodo=recurso==="ventas"?campo(controles,"Método de pago","text","",[["","Todos"]]):null;
  const estado=recurso==="cuentas"?campo(controles,"Estado","text","PENDIENTES",[["PENDIENTES","Pendientes"],["VENCIDAS","Vencidas"],["TODAS","Todas"]]):null;
  const filas=n("div"),pie=n("div",null,"d-flex flex-wrap align-items-center gap-2");
  const resumen=n("span",null,"small");
  const v={elemento,recurso,q,fecha,metodo,estado,filas,mensaje,resumen,pagina:0,turno:0};
  const previo=boton("Anterior",()=>{if(v.pagina){v.pagina--;return cargar(v);}});
  const proximo=boton("Siguiente",()=>{v.pagina++;return cargar(v);});v.previo=previo;v.proximo=proximo;
  controles.append(botonLimpiarFiltros(async()=>{clearTimeout(v.timer);v.turno++;q.value="";if(fecha)fecha.value=hoy();if(metodo)metodo.value="";if(estado)estado.value="PENDIENTES";v.pagina=0;await cargar(v);},{onError:e=>error(e,mensaje)}));
  if(recurso==="ventas"&&puede("venta:crear"))document.getElementById("ven-acciones-encabezado")?.append(boton("Nueva venta",nuevaVenta,"btn-primary"));
  if(metodo) {
    metodo.disabled=true;
    get("/metodos").then(datos=>{
      datos.forEach(f=>{const op=n("option",f.nombre);op.value=f.id;metodo.append(op);});metodo.disabled=false;
    }).catch(e=>error(e,mensaje));
  }
  if(recurso==="clientes"&&puede("cliente:crear"))controles.append(boton("Registrar cliente",()=>editarCliente(),"btn-primary"));
  if(recurso==="autorizados"&&puede("cuenta-cobrar:generar"))controles.append(boton("Autorizar cliente",()=>{
    const m=abrir("Seleccionar cliente para autorización");
    buscador(m.body,"Buscar por DNI o nombre","/clientes",async f=>{
      m.nodo.addEventListener("hidden.bs.modal",()=>autorizar(f).catch(e=>toast(e.message,{tipo:"error"})),{once:true});m.cerrar();
    },m);
  },"btn-primary"));
  q.addEventListener("input",()=>{clearTimeout(v.timer);v.turno++;v.timer=setTimeout(()=>{v.pagina=0;cargar(v);},300);});
  [fecha,metodo,estado].filter(Boolean).forEach(e=>e.addEventListener("change",()=>{v.pagina=0;cargar(v);}));
  pie.append(resumen,previo,proximo);body.append(controles,mensaje,filas,pie);card.append(body);elemento.append(card);vistas.push(v);
  return v;
}
async function cargar(v) {
  const turno=++v.turno;v.previo.disabled=v.proximo.disabled=true;
  const params=new URLSearchParams({q:v.q.value,pagina:v.pagina});if(v.fecha)params.set("fecha",v.fecha.value);if(v.estado)params.set("estado",v.estado.value);
  if(v.metodo?.value)params.set("idMetodoPago",v.metodo.value);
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
