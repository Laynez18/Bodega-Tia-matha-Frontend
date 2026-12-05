// COR-01: documento construido SOLO con la respuesta histórica del comprobante.
// PDF sencillo con texto seleccionable y logo real, sin CDN/librerías externas.
const css=new URL("./ventas.css",import.meta.url).href;
const logo=new URL("../assets/marca/isotipo.svg",import.meta.url).href;
const texto=v=>v==null?"—":String(v);
const dinero=v=>v==null?"—":`S/ ${Number(v).toFixed(2)}`;
const efectivo=r=>r.naturaleza==="EFECTIVO";
function n(tag,contenido,clase) {
  const e=document.createElement(tag);if(contenido!=null)e.textContent=contenido;if(clase)e.className=clase;return e;
}
export function documentoVenta(r) {
  if(!r.numero||!Array.isArray(r.detalles))throw new Error("Comprobante incompleto; no se generará un documento ficticio.");
  const doc=n("article",null,"ven-documento");
  const cabecera=n("header",null,"ven-documento-marca"),img=n("img");img.src=logo;img.alt="Logotipo de Bodega Tía Martha";img.width=48;img.height=48;
  const marca=n("div");marca.append(n("strong","Bodega Tía Martha"),n("p","Comprobante interno de venta"));
  cabecera.append(img,marca);
  const datos=n("div",null,"ven-documento-datos");
  datos.append(n("p",`N.º ${r.numero}`),n("p",`Fecha y hora: ${texto(r.fecha).replace("T"," ")}`),
    n("p",`Cliente: ${texto(r.cliente)}`));
  if(r.dni)datos.append(n("p",`DNI: ${r.dni}`));
  const tabla=n("table"),head=n("thead"),fila=n("tr");
  ["Producto / presentación","Cant.","Precio","Subtotal"].forEach(x=>fila.append(n("th",x)));head.append(fila);
  const body=n("tbody");
  for(const l of r.detalles) {
    const tr=n("tr"),producto=n("td");producto.append(n("strong",l.producto),n("div",l.presentacion));
    tr.append(producto,n("td",texto(l.cantidad)),n("td",dinero(l.precio)),n("td",dinero(l.subtotal)));body.append(tr);
  }
  tabla.append(head,body);
  const totales=n("dl",null,"ven-documento-totales");
  for(const [label,valor] of [["Subtotal sin IGV",r.subtotal],["IGV incluido",r.igv],["TOTAL",r.total]]) {
    totales.append(n("dt",label),n("dd",dinero(valor)));
  }
  const pago=n("div",null,"ven-documento-pago");pago.append(n("p",`Método de pago: ${texto(r.medio)}`));
  if(efectivo(r))pago.append(n("p",`Efectivo recibido: ${dinero(r.recibido)}`),n("p",`Vuelto: ${dinero(r.vuelto)}`));
  doc.append(cabecera,datos,tabla,totales,pago,n("footer","Comprobante interno de venta. No tiene validez tributaria SUNAT. Gracias por su compra."));
  return doc;
}
export async function imprimirComprobante(documento) {
  const frame=document.createElement("iframe");frame.title="Impresión de comprobante interno";
  frame.style.cssText="position:fixed;left:-10000px;top:0;width:600px;height:800px;border:0";
  frame.setAttribute("sandbox","allow-same-origin allow-modals");
  const cargado=new Promise((resolve,reject)=>{
    frame.onload=resolve;frame.onerror=()=>reject(new Error("No se pudo preparar la impresión."));
  });
  frame.srcdoc=`<!doctype html><html lang="es"><head><meta charset="UTF-8"><title>Comprobante interno</title><link rel="stylesheet" href="${css}"></head><body class="ven-impresion">${documento.outerHTML}</body></html>`;
  document.body.append(frame);
  try {
    await cargado;
    await Promise.all([...frame.contentDocument.images].map(i=>i.decode()));
    await frame.contentDocument.fonts.ready;
    frame.contentWindow.addEventListener("afterprint",()=>frame.remove(),{once:true});
    frame.contentWindow.focus();frame.contentWindow.print();
    setTimeout(()=>frame.remove(),120000); // solo limpieza del documento, no consulta/polling.
  }catch(e){frame.remove();throw e;}
}
function latin(s) {
  // WinAnsi: acentos españoles conservados; símbolos ajenos a la fuente se sustituyen.
  const extras={"€":128,"–":150,"—":151,"’":146,"“":147,"”":148};
  return Uint8Array.from([...s].map(c=>extras[c]??(c.charCodeAt(0)<=255?c.charCodeAt(0):63)));
}
const literal=s=>texto(s).replace(/[\r\n\t]/g," ").replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)");
function unir(partes) {
  const total=partes.reduce((s,p)=>s+p.length,0),salida=new Uint8Array(total);let offset=0;
  for(const p of partes){salida.set(p,offset);offset+=p.length;}return salida;
}
async function imagenLogo() {
  const img=new Image();img.src=logo;await img.decode();
  const canvas=document.createElement("canvas");canvas.width=canvas.height=144;
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("No se pudo preparar el logotipo del PDF.");
  ctx.fillStyle="#ffffff";ctx.fillRect(0,0,144,144);ctx.drawImage(img,0,0,144,144);
  const base64=canvas.toDataURL("image/jpeg",0.95).split(",")[1];
  return Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
}
export async function descargarPDF(r) {
  if(!r.numero||!Array.isArray(r.detalles))throw new Error("Comprobante incompleto.");
  const imagen=await imagenLogo(),paginas=[];let comandos=[],y=0;
  const ancho=420,alto=595,margen=28;
  function textoPdf(x,yy,t,negrita=false,tamano=9) {
    comandos.push(`BT /${negrita?"F2":"F1"} ${tamano} Tf ${x} ${yy} Td (${literal(t)}) Tj ET\n`);
  }
  function linea(yy) {comandos.push(`0.75 G ${margen} ${yy} m ${ancho-margen} ${yy} l S 0 G\n`);}
  function pagina() {
    if(comandos.length)paginas.push(comandos.join(""));
    comandos=[];y=alto-margen;
    comandos.push(`q 36 0 0 36 ${margen} ${y-29} cm /Logo Do Q\n`);
    textoPdf(74,y-5,"Bodega Tía Martha",true,12);textoPdf(74,y-20,"Comprobante interno de venta",false,9);
    y-=53;textoPdf(margen,y,`N.º ${r.numero}`,true);y-=15;
    textoPdf(margen,y,`Fecha y hora: ${texto(r.fecha).replace("T"," ")}`);y-=15;
  }
  // Envolver texto usando métricas de la fuente aproximada, sin cortar productos largos.
  const medidor=document.createElement("canvas").getContext("2d");
  if(!medidor)throw new Error("No se pudo preparar el PDF.");
  medidor.font="9px Arial";
  function envolver(t,maximo) {
    const lineas=[];let actual="";
    for(const caracter of texto(t).replace(/[\r\n]/g," ")) {
      if(actual&&medidor.measureText(actual+caracter).width>maximo){lineas.push(actual);actual="";}
      actual+=caracter;
    }lineas.push(actual);return lineas;
  }
  function espacio(necesario) {if(y-necesario<45)pagina();}
  pagina();
  for(const l of envolver(`Cliente: ${texto(r.cliente)}`,360)){espacio(14);textoPdf(margen,y,l);y-=13;}
  if(r.dni){textoPdf(margen,y,`DNI: ${r.dni}`);y-=15;}
  function cabeceraTabla() {
    linea(y);y-=16;textoPdf(margen,y,"Producto / presentación",true);
    textoPdf(221,y,"Cant.",true);textoPdf(263,y,"Precio",true);textoPdf(329,y,"Subtotal",true);y-=15;
  }
  cabeceraTabla();
  for(const d of r.detalles) {
    const lineas=[...envolver(d.producto,181),...envolver(d.presentacion,181)],altoFila=Math.max(24,lineas.length*12+7);
    if(y-altoFila<55){pagina();cabeceraTabla();}
    textoPdf(221,y,d.cantidad);textoPdf(263,y,dinero(d.precio));textoPdf(329,y,dinero(d.subtotal));
    lineas.forEach((l,i)=>textoPdf(margen,y-i*12,l,i===0));y-=altoFila;linea(y+5);
  }
  espacio(145);y-=14;
  for(const [label,valor] of [["Subtotal sin IGV",r.subtotal],["IGV incluido",r.igv],["TOTAL",r.total]]) {
    textoPdf(207,y,label,true,label==="TOTAL"?11:9);textoPdf(329,y,dinero(valor),true,label==="TOTAL"?11:9);y-=19;
  }
  y-=8;textoPdf(margen,y,`Método de pago: ${texto(r.medio)}`);y-=16;
  if(efectivo(r)){textoPdf(margen,y,`Efectivo recibido: ${dinero(r.recibido)} · Vuelto: ${dinero(r.vuelto)}`);y-=16;}
  for(const l of envolver("Comprobante interno de venta. No tiene validez tributaria SUNAT. Gracias por su compra.",360)){textoPdf(margen,y,l,false,8);y-=12;}
  paginas.push(comandos.join(""));
  const objetos=[];
  const agregar=cuerpo=>{objetos.push(typeof cuerpo==="string"?latin(cuerpo):cuerpo);return objetos.length;};
  agregar("<< /Type /Catalog /Pages 2 0 R >>");agregar("");
  agregar("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  agregar("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  agregar(unir([latin(`<< /Type /XObject /Subtype /Image /Width 144 /Height 144 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imagen.length} >>\nstream\n`),imagen,latin("\nendstream")]));
  const hijos=[];
  for(const contenido of paginas) {
    const bytes=latin(contenido),stream=agregar(unir([latin(`<< /Length ${bytes.length} >>\nstream\n`),bytes,latin("endstream")]));
    hijos.push(agregar(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ancho} ${alto}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Logo 5 0 R >> >> /Contents ${stream} 0 R >>`));
  }
  objetos[1]=latin(`<< /Type /Pages /Count ${hijos.length} /Kids [${hijos.map(id=>`${id} 0 R`).join(" ")}] >>`);
  const partes=[latin("%PDF-1.4\n%âãÏÓ\n")],offsets=[0];let largo=partes[0].length;
  objetos.forEach((obj,i)=>{offsets.push(largo);const bytes=unir([latin(`${i+1} 0 obj\n`),obj,latin("\nendobj\n")]);partes.push(bytes);largo+=bytes.length;});
  const inicio=largo;
  partes.push(latin(`xref\n0 ${objetos.length+1}\n0000000000 65535 f \n${offsets.slice(1).map(o=>`${String(o).padStart(10,"0")} 00000 n \n`).join("")}trailer\n<< /Size ${objetos.length+1} /Root 1 0 R >>\nstartxref\n${inicio}\n%%EOF\n`));
  const blob=new Blob([unir(partes)],{type:"application/pdf"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=`comprobante-${String(r.numero).replace(/[^a-zA-Z0-9_-]/g,"_")}.pdf`;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
