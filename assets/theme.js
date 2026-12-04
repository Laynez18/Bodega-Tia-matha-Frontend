// Identidad compartida: también en documentos heredados y en el marco.
const uiMarcaURL = new URL("marca/isotipo.svg", document.currentScript.src).href;
let uiFavicon = document.querySelector('link[rel="icon"]');
if (!uiFavicon) {
  uiFavicon = document.createElement("link");
  uiFavicon.rel = "icon";
  document.head.append(uiFavicon);
}
uiFavicon.type = "image/svg+xml";
uiFavicon.href = uiMarcaURL;
document.title = document.title.replace(/Mini Market/g, "Bodega Tía Martha");
const uiMenuTitulo = document.getElementById("menuMovilLabel");
if (uiMenuTitulo) {
  const isotipo = document.createElement("img");
  isotipo.src = uiMarcaURL;
  isotipo.className = "ui-marca-icono me-2";
  isotipo.alt = "";
  uiMenuTitulo.replaceChildren(isotipo, document.createTextNode("Bodega Tía Martha"));
}

document.querySelectorAll("[data-theme-option]").forEach(function (b) {
  b.addEventListener("click", function () {
    setTema(b.getAttribute("data-theme-option"));
    console.log(b.getAttribute("data-theme-option"));
  });
});

function setTema(nombre) {
  document.documentElement.setAttribute("data-theme", nombre);

  localStorage.setItem("mm-theme", nombre);

  document.querySelectorAll("[data-theme-option]").forEach(function (b) {
    let activo = b.getAttribute("data-theme-option") === nombre;
    b.classList.toggle("border-primary", activo);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  let tema = localStorage.getItem("mm-theme") || "claro";

  setTema(tema);
});

/* BOD-UI-07: mejoras de presentación sin listeners de negocio ni requests.
   También cubre las filas creadas después de consultar la API. */
(function mejorarPresentacion() {
  if (window.uiPresentacionRegistrada || !document.documentElement.classList.contains("ui-visual")) return;
  window.uiPresentacionRegistrada = true;
  const nombres = {
    "bi-pencil": "Editar", "bi-pencil-square": "Editar",
    "bi-trash": "Desactivar o quitar registro", "bi-trash3": "Quitar registro",
    "bi-eye": "Ver detalle", "bi-cash-coin": "Cobrar",
    "bi-toggle-on": "Desactivar", "bi-toggle-off": "Activar",
    "bi-x-lg": "Quitar", "bi-x-circle": "Limpiar", "bi-search": "Buscar",
    "bi-arrow-clockwise": "Actualizar",
  };
  function actualizar() {
    document.querySelectorAll("button").forEach(boton => {
      if (boton.textContent.trim() || boton.hasAttribute("aria-label") || boton.hasAttribute("aria-labelledby")) return;
      const icono = boton.querySelector(".bi");
      const nombre = boton.title || (icono && Object.keys(nombres).find(clase => icono.classList.contains(clase)));
      if (nombre) boton.setAttribute("aria-label", nombres[nombre] || nombre);
    });
    document.querySelectorAll("table").forEach(tabla => {
      const cabeceras = [...(tabla.tHead?.rows[0]?.cells || [])];
      if (tabla.id === "tablaPermisos") {
        [...tabla.tBodies].forEach(cuerpo => [...cuerpo.rows].forEach(fila => {
          [...fila.cells].forEach((td, indice) => {
            const input = td.querySelector('input[type="checkbox"]');
            if (input && !input.hasAttribute("aria-label")) {
              input.setAttribute("aria-label", (cabeceras[indice]?.textContent.trim() || "Rol") + ": " + fila.cells[0].textContent.trim());
            }
          });
        }));
      }
      cabeceras.forEach((th, indice) => {
        if (!/^(stock|stock mínimo|cantidad|entrada|salida|saldo|stock nuevo|monto|total|subtotal|precio|precio unit\.|costo unit\.)$/i.test(th.textContent.trim())) return;
        th.classList.add("text-end");
        [...tabla.tBodies].forEach(cuerpo => [...cuerpo.rows].forEach(fila => {
          const td = fila.cells[indice];
          if (td && td.colSpan === 1) td.classList.add("text-end");
        }));
      });
    });
  }
  let pendiente = false;
  const observar = new MutationObserver(() => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; actualizar(); });
  });
  observar.observe(document.body, { childList: true, subtree: true });
  actualizar();
})();
