// Exporta únicamente la tabla renderizada: nunca consulta ni pagina la API.
// Reportes posee una función privada ligada a sus datos. Este adaptador reutiliza
// su formato CSV con BOM, sin importar/ejecutar ese módulo de negocio.
function contenidoTabla(tabla) {
  if (!tabla) return { encabezados: [], filas: [] };
  const columnas = [...(tabla.tHead?.rows[0]?.cells || [])]
    .map((celda, indice) => ({ celda, indice }))
    .filter(({ celda }) => !celda.hasAttribute("data-no-exportar") && !celda.hidden && getComputedStyle(celda).display !== "none");
  const texto = celda => {
    if (!celda) return "";
    const copia = celda.cloneNode(true);
    copia.querySelectorAll("button, input, select, textarea, [data-no-exportar], [hidden]").forEach(n => n.remove());
    return copia.textContent.trim();
  };
  const filas = [...tabla.tBodies].flatMap(cuerpo => [...cuerpo.rows])
    .filter(fila => !fila.hidden && getComputedStyle(fila).display !== "none")
    .map(fila => columnas.map(({ indice }) => texto(fila.cells[indice])));
  return { encabezados: columnas.map(({ celda }) => texto(celda)), filas };
}

export function exportarTablaCSV(tabla, nombre = "tabla") {
  const { encabezados, filas } = contenidoTabla(tabla);
  if (!encabezados.length || !filas.length) return false;
  const celdaCSV = valor => {
    let texto = String(valor ?? "");
    // Evita que texto administrativo se ejecute como fórmula al abrir en Excel.
    if (/^[\s\uFEFF]*[=+@-]/.test(texto)) texto = "'" + texto;
    return `"${texto.replace(/"/g, '""')}"`;
  };
  const csv = "\uFEFFsep=;\r\n" + [encabezados, ...filas].map(fila => fila.map(celdaCSV).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `${nombre.replace(/[^\p{L}\p{N}_-]/gu, "_")}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(enlace);
  enlace.click(); enlace.remove();
  // Liberación después de que el navegador procese el enlace, sin esperar para exportar.
  setTimeout(() => URL.revokeObjectURL(url), 0);
  return true;
}

export function vincularExportacion({ boton, contenedor, nombre, validar = () => true, filtros }) {
  const tablaActual = () => contenedor.querySelector("table[data-exportable]");
  const disponible = () => validar() && contenedor.getAttribute("aria-busy") !== "true"
    && contenidoTabla(tablaActual()).filas.length > 0;
  const actualizar = () => { boton.disabled = !disponible(); };
  const exportar = () => { if (disponible()) exportarTablaCSV(tablaActual(), nombre); };
  boton.addEventListener("click", exportar);
  filtros?.addEventListener("input", actualizar);
  filtros?.addEventListener("change", actualizar);
  const observador = new MutationObserver(actualizar);
  observador.observe(contenedor, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-busy", "hidden", "style"] });
  actualizar();
  return { actualizar, destruir() {
    observador.disconnect(); boton.removeEventListener("click", exportar);
    filtros?.removeEventListener("input", actualizar); filtros?.removeEventListener("change", actualizar);
  } };
}
