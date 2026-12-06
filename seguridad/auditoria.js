import { api } from "../login/login.js";
import { mostrarSkeletonTabla, botonLimpiarFiltros } from "../assets/componentes-ui.js";

const tbody = document.getElementById("tbody-auditoria");
const usuario = document.getElementById("auditoriaUsuario");
const modulo = document.getElementById("auditoriaModulo");
const desde = document.getElementById("auditoriaDesde");
const hasta = document.getElementById("auditoriaHasta");
const filtros = usuario.closest(".row");
const busqueda = document.createElement("input");
busqueda.className = "form-control"; busqueda.type = "search";
busqueda.placeholder = "Usuario, empleado, DNI o detalle";
busqueda.setAttribute("aria-label","Buscar actividad");
// La búsqueda no depende del permiso de administrar usuarios y conserva históricos inactivos.
usuario.replaceWith(busqueda);
filtros.querySelector('label[for="auditoriaUsuario"]').textContent = "Usuario o empleado";
busqueda.id = "auditoriaUsuario";
const accion = document.createElement("input");
accion.className = "form-control"; accion.placeholder = "Acción"; accion.setAttribute("aria-label","Acción");
const grupoAccion = document.createElement("div"); grupoAccion.className = "col-md-3"; grupoAccion.append(accion);
filtros.append(grupoAccion,botonLimpiarFiltros(() => {
  busqueda.value=""; modulo.value=""; accion.value=""; desde.value=""; hasta.value=""; pagina=0; return cargar();
}));
modulo.replaceChildren(...["","Seguridad","Auditoría","Caja","Inventario","Compras","Ventas","Créditos"].map(m => new Option(m || "Todos los módulos",m)));
const pie = document.createElement("div"); pie.className = "d-flex gap-2 align-items-center mt-3";
const anterior = document.createElement("button"), siguiente = document.createElement("button"), estado = document.createElement("span");
for (const b of [anterior,siguiente]) {b.type="button";b.className="btn btn-outline-secondary btn-sm";}
anterior.textContent="Anterior"; siguiente.textContent="Siguiente"; pie.append(anterior,estado,siguiente);
tbody.closest(".table-responsive").after(pie);
const th=document.createElement("th");th.textContent="Empleado";
tbody.closest("table").tHead.rows[0].cells[1].after(th);
let pagina=0, revision=0, espera;
function celda(texto) {const td=document.createElement("td");td.textContent=texto ?? "—";return td;}
function mensaje(texto) {
  const tr=document.createElement("tr"),td=celda(texto);td.colSpan=7;td.className="text-center py-4";tr.append(td);return tr;
}
async function cargar() {
  const actual=++revision;
  const retirar=mostrarSkeletonTabla(tbody);
  anterior.disabled=true;siguiente.disabled=true;
  try {
    if (desde.value && hasta.value && desde.value>hasta.value) throw new Error("La fecha inicial no puede superar la final.");
    const p=new URLSearchParams({page:String(pagina),size:"20"});
    if (busqueda.value.trim()) p.set("busqueda",busqueda.value.trim());
    if (modulo.value) p.set("modulo",modulo.value);
    if (accion.value.trim()) p.set("accion",accion.value.trim());
    if (desde.value) p.set("fechaInicio",desde.value+"T00:00:00");
    if (hasta.value) p.set("fechaFin",hasta.value+"T23:59:59.999999");
    const datos=await api("GET","/api/auditoria?"+p,undefined,{fresco:true});
    if (actual!==revision) return;
    const filas=(datos.content || []).map(r => {
      const tr=document.createElement("tr");
      tr.append(...[r.fEvento ? new Date(r.fEvento).toLocaleString("es-PE") : null,r.usuario,r.empleado,r.modulo,r.accion,r.detalle,[r.ip,r.terminal].filter(Boolean).join(" / ")].map(celda));
      return tr;
    });
    tbody.replaceChildren(...(filas.length ? filas : [mensaje("No hay actividades para estos filtros.")]));
    estado.textContent=`${datos.totalElements} registros · Página ${pagina+1} de ${Math.max(1,datos.totalPages)}`;
    anterior.disabled=pagina===0;siguiente.disabled=pagina+1>=datos.totalPages;
  } catch(error) {
    if(actual!==revision)return;
    if(error.status===401){location.href="../login/login.html";return;}
    tbody.replaceChildren(mensaje(error.mensaje || error.message || "No se pudo consultar la auditoría."));
    estado.textContent="Consulta no completada";
  } finally {if(actual===revision)retirar();}
}
anterior.addEventListener("click",()=>{pagina--;cargar();});
siguiente.addEventListener("click",()=>{pagina++;cargar();});
for(const el of [busqueda,modulo,accion,desde,hasta]) el.addEventListener(el===busqueda || el===accion ? "input" : "change",()=>{
  revision++;clearTimeout(espera);pagina=0;espera=setTimeout(cargar,250);
});
cargar();
