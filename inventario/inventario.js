import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { mostrarSkeletonTabla } from "../assets/componentes-ui.js";

document.addEventListener("DOMContentLoaded", () => {
  let productos = [];
  let lotes = [];
  let movimientos = [];
  let permisosSesion = [];

  const tbodyStock = document.querySelector("#pane-stock tbody");
  const tbodyLotes = document.querySelector("#pane-lotes tbody");
  const tbodyKardex = document.querySelector("#pane-kardex tbody");

  function fm(n) { return "S/ " + (n || 0).toFixed(2); }

  function celdaTexto(texto) {
    const td = document.createElement("td");
    td.textContent = texto === null || texto === undefined ? "" : texto;
    return td;
  }

  function celdaEstado(texto, clase) {
    const td = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge " + clase;
    badge.textContent = texto;
    td.appendChild(badge);
    return td;
  }

  function celdaAccion(icono, visible = true) {
    const td = document.createElement("td");
    if (visible) {
      const boton = document.createElement("button");
      boton.className = "btn btn-outline-primary btn-sm";
      const imagen = document.createElement("i");
      imagen.className = "bi " + icono;
      boton.appendChild(imagen);
      td.appendChild(boton);
    }
    return td;
  }

  function mensajeTabla(tbody, texto, clase) {
    const tr = document.createElement("tr");
    const td = celdaTexto(texto);
    td.colSpan = 8;
    td.className = "text-center " + clase;
    tr.appendChild(td);
    tbody.replaceChildren(tr);
  }

  function irALoginLocal(err) {
    if (err && err.status === 401) { window.location.href = "../login/login.html"; return true; }
    return false;
  }
  function puede(permiso) {
    return permisosSesion.includes(permiso) || permisosSesion.includes("*");
  }

  async function obtenerSesion() {
    try {
      const sesion = await obtenerSesionRemota();
      permisosSesion = sesion.permisos || [];
    } catch (e) { permisosSesion = []; }
  }

  async function cargarStock() {
    if (!tbodyStock) return;
    const retirarSkeleton = mostrarSkeletonTabla(tbodyStock);
    try {
      productos = (await api("GET", "/api/productos")) || [];
      tbodyStock.replaceChildren();
      if (!productos.length) {
        mensajeTabla(tbodyStock, "No hay productos.", "text-muted");
        return;
      }
      productos.forEach((p, i) => {
        const bajoStock = (p.stock || 0) <= (p.stockMinimo || 0);
        const tr = document.createElement("tr");
        tr.append(
          celdaTexto(i + 1),
          celdaTexto(p.codigoBarras || ""),
          celdaTexto(p.nombre || ""),
          celdaTexto(p.stock || 0),
          celdaTexto(p.stockMinimo || 0),
          celdaTexto("-"),
          celdaEstado(bajoStock ? "Bajo stock" : "Óptimo", bajoStock ? "text-bg-danger" : "text-bg-success"),
          celdaAccion("bi-pencil"),
        );
        tbodyStock.appendChild(tr);
      });
    } catch (err) {
      if (!irALoginLocal(err)) {
        mensajeTabla(tbodyStock, "Error: " + (err.mensaje || "No se pudo cargar."), "text-danger");
      }
    } finally {
      retirarSkeleton();
    }
  }

  async function cargarLotes() {
    if (!tbodyLotes) return;
    const retirarSkeleton = mostrarSkeletonTabla(tbodyLotes);
    try {
      lotes = (await api("GET", "/api/lotes")) || [];
      tbodyLotes.replaceChildren();
      if (!lotes.length) {
        mensajeTabla(tbodyLotes, "No hay lotes.", "text-muted");
        return;
      }
      lotes.forEach((l, i) => {
        const tr = document.createElement("tr");
        const venc = new Date(l.fVencimiento);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const dias = Math.ceil((venc - hoy) / (1000 * 60 * 60 * 24));
        let estado = "Vigente";
        let clase = "text-bg-success";
        if (dias < 0) { estado = "Vencido"; clase = "text-bg-danger"; }
        else if (dias <= 30) { estado = "Próximo a vencer"; clase = "text-bg-warning"; }
        tr.append(
          celdaTexto(i + 1),
          celdaTexto(l.nLote || ""),
          celdaTexto(l.nombreProducto || ""),
          celdaTexto(l.cantidadActual || 0),
          celdaTexto(l.fVencimiento || ""),
          celdaEstado(estado, clase),
          celdaAccion("bi-eye", puede("INV_STOCK")),
        );
        tbodyLotes.appendChild(tr);
      });
    } catch (err) {
      if (!irALoginLocal(err)) {
        mensajeTabla(tbodyLotes, "Error: " + (err.mensaje || "No se pudo cargar."), "text-danger");
      }
    } finally {
      retirarSkeleton();
    }
  }

  async function cargarKardex() {
    if (!tbodyKardex) return;
    const retirarSkeleton = mostrarSkeletonTabla(tbodyKardex);
    try {
      movimientos = (await api("GET", "/api/movimientos-inventario")) || [];
      tbodyKardex.replaceChildren();
      if (!movimientos.length) {
        mensajeTabla(tbodyKardex, "No hay movimientos.", "text-muted");
        return;
      }
      movimientos.forEach((m, i) => {
        const tr = document.createElement("tr");
        tr.append(
          celdaTexto(i + 1),
          celdaTexto(m.fMovimiento || ""),
          celdaTexto(m.nombreProducto || ""),
          celdaTexto(m.nombreTipoMovimientoInv || ""),
          celdaTexto(m.cantidad > 0 ? m.cantidad : "-"),
          celdaTexto(m.cantidad < 0 ? Math.abs(m.cantidad) : "-"),
          celdaTexto(m.stockNuevo || 0),
          celdaAccion("bi-eye", puede("INV_KARDEX")),
        );
        tbodyKardex.appendChild(tr);
      });
    } catch (err) {
      if (!irALoginLocal(err)) {
        mensajeTabla(tbodyKardex, "Error: " + (err.mensaje || "No se pudo cargar."), "text-danger");
      }
    } finally {
      retirarSkeleton();
    }
  }

  obtenerSesion().then(() => {
    cargarStock();
    cargarLotes();
    cargarKardex();
  });
});
