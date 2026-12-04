// BOD-INV-03-F: implementación heredada conservada, sin navegación ni autoejecución.
// Integrar en Reportes solo tras conciliar navegación, DTO y permisos.
import { api } from "../login/login.js";
import { skeleton, estadoDesdeError } from "../assets/componentes-ui.js";

export async function cargarKardex(tbody, permisos = []) {
  if (!permisos.includes("INV_KARDEX") && !permisos.includes("*")) return;
  const celda = texto => {
    const td = document.createElement("td");
    td.textContent = texto ?? "No informado";
    return td;
  };
  const mensaje = contenido => {
    const tr = document.createElement("tr");
    const td = celda("");
    td.colSpan = 8;
    td.append(contenido);
    tr.append(td);
    tbody.replaceChildren(tr);
  };
  mensaje(skeleton("tabla", { filas: 6, columnas: 8 }));
  try {
    const movimientos = await api("GET", "/api/movimientos-inventario");
    if (!Array.isArray(movimientos)) throw new Error("Lista de movimientos incompatible.");
    tbody.replaceChildren();
    movimientos.forEach((m, i) => {
      const tr = document.createElement("tr");
      // Semántica de signo heredada, pendiente de cotejo backend.
      tr.append(celda(i + 1), celda(m.fMovimiento), celda(m.nombreProducto),
        celda(m.nombreTipoMovimientoInv), celda(m.cantidad > 0 ? m.cantidad : "—"),
        celda(m.cantidad < 0 ? Math.abs(m.cantidad) : "—"), celda(m.stockNuevo), celda("—"));
      tbody.append(tr);
    });
    if (!movimientos.length) mensaje(document.createTextNode("No hay movimientos."));
  } catch (error) {
    if (error.status === 401) location.href = "../login/login.html";
    else mensaje(estadoDesdeError(error));
  }
}
