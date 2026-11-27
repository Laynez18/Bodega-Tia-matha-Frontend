import { obtenerSesion, aplicarNombreUsuario } from "./sesion-compartida.js";
import { limpiarSesion } from "../login/login.js";
import { rutas, puedeAcceder, filtrarAccesos, tienePermiso } from "./rutas-protegidas.js";
import { skeleton, estadoDesdeError } from "./componentes-ui.js";

const raiz = document.documentElement;
const estado = document.createElement("section");
estado.id = "estado-sesion";
document.body.append(estado);
let iniciada = false;
let errorInicializacion = null;
let comprobacion = null;
let objetivo = null;
let saliendo = false;

export function bloquear() {
  raiz.removeAttribute("data-sesion-lista");
  estado.hidden = false;
  estado.replaceChildren(skeleton("informacion", { filas: 4 }));
}

export function irAlLogin(expirada = true) {
  if (saliendo) return;
  saliendo = true;
  bloquear();
  limpiarSesion();
  try { if (expirada) sessionStorage.setItem("mm-sesion-aviso", "expirada"); } catch {}
  location.replace("/login/login.html");
}

async function cargarScripts() {
  // Los listeners DOMContentLoaded heredados se registran después del evento real.
  // Se emite una única inicialización compatible, solo tras autorizar la vista.
  const plantilla = document.getElementById("scripts-protegidos");
  const scripts = [...plantilla.content.querySelectorAll("script")];
  scripts.forEach(script => script.remove());
  document.body.append(plantilla.content);
  for (const original of scripts) {
    if (original.getAttribute("src")?.includes("verificar-sesion.js")) continue;
    const script = document.createElement("script");
    const tipo = original.getAttribute("type");
    if (tipo) script.type = tipo;
    if (original.hasAttribute("src")) {
      script.src = original.getAttribute("src");
      await new Promise((resolve, reject) => {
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
  }
  document.dispatchEvent(new Event("DOMContentLoaded"));
}

export function verificarAcceso() {
  if (comprobacion) {
    if (objetivo !== location.href) {
      bloquear();
      return comprobacion.then(() => verificarAcceso());
    }
    return comprobacion;
  }
  objetivo = location.href;
  bloquear();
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
      estado.hidden = true;
      raiz.setAttribute("data-sesion-lista", "");
      return true;
    } catch (error) {
      if (error.status === 401) irAlLogin();
      else estado.replaceChildren(estadoDesdeError(error, { reintentar: () => location.reload() }));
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
  if (document.visibilityState === "visible" && iniciada) verificarAcceso();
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
