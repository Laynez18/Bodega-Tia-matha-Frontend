import { obtenerSesion, aplicarNombreUsuario } from "./sesion-compartida.js";
import { limpiarSesion } from "../login/login.js";
import { rutas, puedeAcceder, filtrarAccesos, tienePermiso } from "./rutas-protegidas.js";
import { skeleton, skeletonContenido, estadoDesdeError, toast } from "./componentes-ui.js";
import { crearMarcoNavegacion } from "./marco-navegacion.js";

const raiz = document.documentElement;
const esModulo = !!window.frameElement?.hasAttribute("data-modulo-persistente");
if (esModulo) raiz.classList.add("ui-es-modulo");
const estado = document.createElement("section");
estado.id = "estado-sesion";
document.body.append(estado);
let iniciada = false;
let errorInicializacion = null;
let comprobacion = null;
let objetivo = null;
let saliendo = false;
let inicializacionEmitida = false;
let estructuraEmitida = false;

export function bloquear() {
  raiz.removeAttribute("data-sesion-lista");
  raiz.removeAttribute("data-ui-vista-lista");
  estado.hidden = false;
  // Mostrar skeleton inmediatamente durante carga, sin retraso
  if (esModulo || raiz.hasAttribute("data-ui-marco")) {
    // Cargar skeleton de ruta actual de inmediato
    estado.replaceChildren(skeletonContenido());
  } else {
    const estructura = document.createElement("div");
    estructura.className = "ui-carga-inicial";
    const contenido = document.createElement("div");
    contenido.className = "ui-carga-inicial-contenido";
    const encabezado = document.createElement("div");
    encabezado.className = "ui-encabezado-navegacion";
    encabezado.textContent = "Bodega Tía Martha";
    contenido.append(encabezado, skeletonContenido());
    estructura.append(skeleton("navegacion"), contenido);
    estado.replaceChildren(estructura);
  }
}

export function irAlLogin(expirada = true) {
  if (saliendo) return;
  saliendo = true;
  raiz.setAttribute("data-sesion-finalizada", "");
  bloquear();
  limpiarSesion();
  try { if (expirada) sessionStorage.setItem("mm-sesion-aviso", "expirada"); } catch {}
  if (esModulo) {
    parent.document.documentElement.setAttribute("data-sesion-finalizada", "");
    parent.location.replace("/login/login.html");
  } else location.replace("/login/login.html");
}

async function cargarScripts() {
  // Los listeners DOMContentLoaded heredados se registran después del evento real.
  // Se emite una única inicialización compatible, solo tras autorizar la vista.
  const plantilla = document.getElementById("scripts-protegidos");
  const scripts = [...plantilla.content.querySelectorAll("script")];
  scripts.forEach(script => script.remove());
  if (!esModulo) {
    // Solo la estructura permanece en este documento; cada módulo conserva
    // su documento y sus propios eventos, formularios y modales.
    document.body.querySelectorAll(":scope > .modal").forEach(modal => modal.remove());
    const configuracion = plantilla.content.querySelector("#modalConfiguracion");
    if (configuracion) document.body.append(configuracion);
    crearMarcoNavegacion(estado);
  } else document.body.append(plantilla.content);
  const independientes = /\/(?:theme|inject-sidebar|navegacion-persistente|pestanas|sesion)\.js(?:\?|$)/;
  let grupo = [];
  function notificarEstructura() {
    if (estructuraEmitida) return;
    estructuraEmitida = true;
    raiz.setAttribute("data-ui-scripts-listos", "");
    document.dispatchEvent(new Event("ui-estructura-lista"));
  }
  function cargar(original) {
    const script = document.createElement("script");
    const tipo = original.getAttribute("type");
    if (tipo) script.type = tipo;
    if (original.hasAttribute("src")) {
      script.src = original.getAttribute("src");
      return new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => reject(new Error("No se pudo cargar un recurso del módulo."));
        document.body.append(script);
      });
    } else {
      script.textContent = original.textContent;
      if (tipo === "module") {
        throw new Error("Los módulos protegidos deben usar un archivo externo.");
      } else document.body.append(script);
    }
    return Promise.resolve();
  }
  for (const original of scripts) {
    const src = original.getAttribute("src") || "";
    if (src.includes("verificar-sesion.js")) continue;
    if (!esModulo && !/bootstrap|\/theme\.js|\/inject-sidebar\.js|\/navegacion-persistente\.js|\/sesion\.js/.test(src)) continue;
    if (esModulo && src.includes("inject-sidebar.js")) continue;
    if (independientes.test(src)) grupo.push(cargar(original));
    else {
      // Bootstrap, scripts de negocio e inline mantienen sus barreras y orden.
      await Promise.all(grupo);
      grupo = [];
      // Pestañas y navegación deben estar listas antes de evaluar módulos que
      // consultan el panel activo inmediatamente (no solo en DOMContentLoaded).
      if (original.getAttribute("type") === "module") notificarEstructura();
      await cargar(original);
    }
  }
  await Promise.all(grupo);
  if (!inicializacionEmitida) {
    inicializacionEmitida = true;
    notificarEstructura();
    // Compatibilidad con theme.js y módulos heredados que aún lo consumen.
    // Los componentes comunes y Caja usan ui-estructura-lista, no ambos eventos.
    document.dispatchEvent(new Event("DOMContentLoaded"));
  }
}

export function verificarAcceso({ discreto = false } = {}) {
  if (comprobacion) {
    if (objetivo !== location.href) {
      bloquear();
      return comprobacion.then(() => verificarAcceso());
    }
    return comprobacion;
  }
  const conservarVista = discreto && iniciada && raiz.hasAttribute("data-sesion-lista") && objetivo === location.href;
  objetivo = location.href;
  if (!conservarVista) bloquear();
  comprobacion = (async () => {
    try {
      const datos = await obtenerSesion({ forzar: true });
      if (saliendo) return false;
      const regla = rutas[location.pathname];
      if (!puedeAcceder(location.href, datos)) throw Object.assign(new Error("Acceso denegado."), { status: 403 });
      if (regla?.paneles && !location.hash) {
        const primero = Object.entries(regla.paneles).find(([, permiso]) => tienePermiso(datos, permiso));
        history.replaceState(null, "", "#" + primero[0]);
        objetivo = location.href;
      }
      filtrarAccesos(document, datos);
      aplicarNombreUsuario(datos);
      if (errorInicializacion) throw errorInicializacion;
      if (!iniciada) {
        try { await cargarScripts(); }
        catch (error) { errorInicializacion = error; throw error; }
        iniciada = true;
      }
      if (saliendo) return false;
      if (!puedeAcceder(location.href, datos)) throw Object.assign(new Error("Acceso denegado."), { status: 403 });
      filtrarAccesos(document, datos);
      aplicarNombreUsuario(datos);
      estado.hidden = true;
      raiz.setAttribute("data-sesion-lista", "");
      if (esModulo && !conservarVista) {
        raiz.setAttribute("data-ui-vista-lista", "");
        parent.postMessage({ tipo: "ui-modulo-listo", url: location.href }, location.origin);
      }
      return true;
    } catch (error) {
      if (error.status === 401) irAlLogin();
      else {
        if (conservarVista && error.status !== 403 && !errorInicializacion) {
          toast(error.mensaje || error.message || "No se pudo revalidar la sesión.", { tipo: "error" });
          return false;
        }
        bloquear();
        estado.replaceChildren(estadoDesdeError(error, { reintentar: () => location.reload() }));
        if (esModulo) {
          raiz.setAttribute("data-ui-vista-lista", "");
          parent.postMessage({ tipo: "ui-modulo-listo", url: location.href }, location.origin);
        }
      }
      return false;
    }
  })().finally(() => { comprobacion = null; });
  return comprobacion;
}

window.addEventListener("sesion-expirada", () => irAlLogin());
window.addEventListener("pagehide", bloquear);
window.addEventListener("pageshow", e => { if (e.persisted) verificarAcceso(); });
// El cambio de fragmento también es una entrada protegida y se valida en red.
window.addEventListener("hashchange", verificarAcceso);
window.addEventListener("storage", e => { if (e.key === "mm-logout") irAlLogin(false); });
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && iniciada) verificarAcceso({ discreto: true });
});
// Antes de los listeners Bootstrap y de los módulos.
document.addEventListener("click", e => {
  const boton = e.target.closest('[data-bs-toggle="tab"]');
  const panel = boton?.getAttribute("data-bs-target")?.slice(1);
  if (panel && rutas[location.pathname]?.paneles?.[panel] && boton.hidden) {
    e.preventDefault(); e.stopImmediatePropagation();
  }
}, true);
if (document.readyState === "loading") await new Promise(resolve => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
await verificarAcceso();
