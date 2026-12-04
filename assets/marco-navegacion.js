import { skeletonContenido, estadoDesdeError } from "./componentes-ui.js";
import { rutas } from "./rutas-protegidas.js";

/** Conserva la navegación y aísla el ciclo de vida de cada documento de módulo. */
export function crearMarcoNavegacion(estadoSesion) {
  const main = document.querySelector("main");
  if (!main || document.getElementById("ui-marco-modulo")) return;
  document.documentElement.setAttribute("data-ui-marco", "");
  main.className = "ui-main-persistente";
  const encabezado = document.createElement("header");
  encabezado.className = "ui-encabezado-navegacion";
  const menu = document.createElement("button");
  menu.type = "button";
  menu.className = "btn btn-outline-secondary d-lg-none";
  menu.textContent = "Menú";
  menu.setAttribute("data-bs-toggle", "offcanvas");
  menu.setAttribute("data-bs-target", "#menuMovil");
  const marca = document.createElement("strong");
  marca.textContent = "Bodega Tía Martha";
  marca.className = "ui-marca";
  const isotipo = document.createElement("img");
  isotipo.src = "/assets/marca/isotipo.svg";
  isotipo.className = "ui-marca-icono";
  isotipo.width = 32;
  isotipo.height = 32;
  isotipo.alt = "";
  marca.prepend(isotipo);
  const usuario = document.createElement("span");
  usuario.setAttribute("data-usuario-nombre", "");
  encabezado.append(menu, marca, usuario);
  const escenario = document.createElement("div");
  escenario.className = "ui-escenario-modulo";
  const marco = document.createElement("iframe");
  marco.id = "ui-marco-modulo";
  marco.className = "ui-marco-modulo";
  marco.dataset.moduloPersistente = "true";
  marco.title = document.title;
  const carga = document.createElement("div");
  carga.className = "ui-carga-modulo";
  escenario.append(marco, carga);
  estadoSesion.replaceChildren(skeletonContenido());
  main.replaceChildren(encabezado, escenario, estadoSesion);

  let destino = location.href;
  let desdeHistorial = true;
  let solicitado = false;
  function cargar(url, historial = false, forzar = false) {
    const siguiente = new URL(url, location.href);
    if (siguiente.origin !== location.origin || !rutas[siguiente.pathname]) {
      location.assign(siguiente.href);
      return;
    }
    if (!forzar && marco.hasAttribute("src") && destino === siguiente.href) return;
    const actual = marco.contentWindow?.location;
    const mismoDocumento = marco.hasAttribute("src") && actual?.origin === siguiente.origin
      && actual.pathname === siguiente.pathname && actual.search === siguiente.search
      && siguiente.hash && actual.hash !== siguiente.hash;
    if (marco.hasAttribute("src") && !mismoDocumento) {
      const salida = new marco.contentWindow.Event("beforeunload", { cancelable: true });
      if (!marco.contentWindow.dispatchEvent(salida)) {
        // Se conserva la advertencia nativa ante una intención financiera pendiente.
        location.assign(siguiente.href);
        return;
      }
    }
    destino = siguiente.href;
    desdeHistorial = historial;
    solicitado = true;
    carga.hidden = false;
    carga.replaceChildren(skeletonContenido(destino));
    escenario.setAttribute("aria-busy", "true");
    // La navegación nativa del frame respeta beforeunload (operaciones pendientes).
    if (marco.hasAttribute("src")) marco.contentWindow.location.replace(destino);
    else marco.src = destino;
  }
  function sincronizarTema() {
    const raizModulo = marco.contentDocument?.documentElement;
    if (raizModulo) raizModulo.dataset.theme = document.documentElement.dataset.theme || "claro";
  }
  new MutationObserver(sincronizarTema).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("message", evento => {
    if (evento.origin !== location.origin || evento.source !== marco.contentWindow) return;
    if (evento.data?.tipo === "ui-modulo-actividad") {
      // La interacción dentro del módulo también cuenta para el temporizador existente.
      window.dispatchEvent(new Event("mousemove"));
      return;
    }
    if (evento.data?.tipo !== "ui-modulo-listo") return;
    if (!marco.contentDocument?.documentElement.hasAttribute("data-ui-vista-lista")) return;
    const url = new URL(marco.contentWindow.location.href);
    if (evento.data.url !== url.href) return;
    if (url.origin !== location.origin || !rutas[url.pathname]) return;
    const esperado = new URL(destino);
    if (solicitado && (url.pathname !== esperado.pathname || url.search !== esperado.search || esperado.hash && url.hash !== esperado.hash)) return;
    sincronizarTema();
    escenario.removeAttribute("aria-busy");
    carga.hidden = true;
    carga.replaceChildren();
    marco.title = marco.contentDocument.title;
    document.title = marco.title;
    if (location.href !== url.href) {
      if (desdeHistorial || !solicitado) history.replaceState(null, "", url.href);
      else history.pushState(null, "", url.href);
    }
    destino = url.href;
    desdeHistorial = false;
    solicitado = false;
    document.querySelectorAll("aside a[href]").forEach(enlace => {
      const activo = new URL(enlace.href).href === url.href;
      enlace.classList.toggle("active", activo);
      if (activo) enlace.setAttribute("aria-current", "page");
      else enlace.removeAttribute("aria-current");
    });
    window.dispatchEvent(new CustomEvent("navegacion-persistente-cambio", { detail: { url: url.href } }));
  });
  marco.addEventListener("load", () => {
    const documento = marco.contentDocument;
    if (!documento) return;
    if (marco.contentWindow.location.pathname === "/login/login.html") {
      document.documentElement.setAttribute("data-sesion-finalizada", "");
      location.replace("/login/login.html");
    } else if (!documento.querySelector('script[src*="verificar-sesion.js"]')) {
      escenario.removeAttribute("aria-busy");
      carga.hidden = false;
      carga.replaceChildren(estadoDesdeError(new Error("No se pudo cargar el módulo."), { reintentar: () => cargar(destino, true, true) }));
    }
  });
  window.addEventListener("popstate", () => cargar(location.href, true));
  window.addEventListener("hashchange", () => cargar(location.href, true));
  window.uiMarcoNavegacion = { navegar: cargar };
  cargar(location.href, true);
}
