import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { setBtnLoading } from "../assets/btn-loading.js";
import { crearOperacion, ocultarModalSeguro } from "../assets/operacion-financiera.js";
import { turnoPropio, importe, fechaComercialLima, activo, fresco } from "../assets/caja-api.js";
import { toast, mostrarSkeletonTabla } from "../assets/componentes-ui.js";

document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main");
  if (main.dataset.comprasInicializadas) return;
  main.dataset.comprasInicializadas = "true";
  let proveedores = [];
  let productos = [];
  let metodosPago = [];
  let carrito = [];
  let comprasDia = [];
  let permisosSesion = [];

  const modalCompra = document.getElementById("modalNuevaCompra");
  const btnGuardarCompra = modalCompra.querySelector("#compra-modal-guardar");
  const tbodyCompras = document.querySelector("#tbody-ordenes-compra");
  const inputProveedor = document.getElementById("compra-modal-proveedor");
  const inputProveedorId = document.getElementById("compra-modal-proveedor-id");
  const selectMetodoPago = document.getElementById("compra-modal-metodo-pago");
  const inputProducto = document.getElementById("compra-modal-producto");
  const inputProductoId = document.getElementById("compra-modal-producto-id");
  const inputCantidad = document.getElementById("compra-modal-cantidad");
  const inputCosto = document.getElementById("compra-modal-costo");
  const btnAgregar = document.getElementById("compra-modal-agregar-producto");
  const btnLimpiar = document.getElementById("compra-modal-limpiar");
  const tblCarrito = document.querySelector("#compra-modal-carrito tbody");
  const lblSubtotal = document.getElementById("compra-modal-subtotal");
  const lblIGV = document.getElementById("compra-modal-igv");
  const lblTotal = document.getElementById("compra-modal-total");
  const alerta = document.getElementById("compra-modal-alerta");
  const operacionCompra = crearOperacion(modalCompra, btnGuardarCompra);
  const pagarConCaja = document.getElementById("compra-pagar-caja");
  const montoPagado = document.getElementById("compra-monto-pagado");
  const almacen = document.getElementById("compra-almacen");
  function actualizarPago() {
    if (operacionCompra.pendiente) return;
    selectMetodoPago.disabled = montoPagado.disabled = !pagarConCaja.checked;
  }
  pagarConCaja.addEventListener("change", actualizarPago);
  actualizarPago();

  // --- Proveedores ---
  const btnNuevoProveedor = document.getElementById("btn-nuevo-proveedor");
  const modalProv = document.getElementById("modalNuevoProveedor");
  const btnGuardarProv = modalProv.querySelector("#proveedor-modal-guardar");
  const tbodyProv = document.querySelector("#tbody-proveedores");
  const alertaProv = document.getElementById("proveedor-modal-alerta");

  function mostrarAlerta(el, msg) {
    if (el) { el.textContent = msg; el.classList.remove("d-none"); }
  }
  function limpiarAlerta(el) {
    if (el) { el.textContent = ""; el.classList.add("d-none"); }
  }
  function irALogin(err) {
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
      btnGuardarCompra.hidden = !puede("COM_REGISTRAR");
      btnNuevoProveedor.hidden = !puede("MAN_PROVEEDOR");
    } catch (e) { permisosSesion = []; }
  }
  function fm(n) { return "S/ " + (n || 0).toFixed(2); }

  function llenarSelect(select, items, idFn, textoFn) {
    if (!select) return;
    const ph = select.querySelector('option[value=""]');
    select.innerHTML = "";
    if (ph) select.appendChild(ph);
    items.forEach(it => {
      const o = document.createElement("option");
      o.value = idFn(it);
      o.textContent = textoFn(it);
      select.appendChild(o);
    });
  }

  function llenarDatalist(datalist, items, idFn, textoFn) {
    if (!datalist) return;
    datalist.innerHTML = "";
    items.forEach(it => {
      const o = document.createElement("option");
      o.value = textoFn(it);
      o.dataset.id = idFn(it);
      datalist.appendChild(o);
    });
  }

  function setupSearchInput(input, hiddenId, items, idFn, textoFn) {
    if (!input) return;
    input.addEventListener("input", () => {
      const texto = input.value.trim();
      const match = items.find(it => textoFn(it).toLowerCase().includes(texto.toLowerCase()));
      if (match && textoFn(match).toLowerCase() === texto.toLowerCase()) {
        hiddenId.value = idFn(match);
      } else if (!texto) {
        hiddenId.value = "";
      }
    });
    input.addEventListener("blur", () => {
      const texto = input.value.trim();
      const match = items.find(it => textoFn(it) === texto);
      if (match) {
        hiddenId.value = idFn(match);
      } else {
        hiddenId.value = "";
      }
    });
  }

  async function cargarDatosIniciales() {
    await obtenerSesion();
    limpiarAlerta(alerta);
    try {
      const [prov, prod, mp, almacenes] = await Promise.all([
        api("GET", "/api/proveedores").catch(e => { throw e; }),
        api("GET", "/api/productos").catch(e => { throw e; }),
        api("GET", "/api/metodos-pago").catch(e => { throw e; }),
        api("GET", "/api/almacenes")
      ]);
      proveedores = prov || [];
      productos = prod || [];
      metodosPago = (mp || []).filter(m => activo(m) && Number(m.id) === 1);
      llenarSelect(selectMetodoPago, metodosPago, p => p.id, p => p.nombre);
      llenarSelect(almacen, (almacenes || []).filter(activo), a => a.id, a => a.nombre);
      llenarDatalist(document.getElementById("datalist-proveedores"), proveedores, p => p.id, p => p.nombrePersona + " (" + (p.nDocumento || "") + ")");
      llenarDatalist(document.getElementById("datalist-productos"), productos, p => p.id, p => p.nombre + " - S/ " + (p.precioVenta || 0));
      setupSearchInput(inputProveedor, inputProveedorId, proveedores, p => p.id, p => p.nombrePersona + " (" + (p.nDocumento || "") + ")");
      setupSearchInput(inputProducto, inputProductoId, productos, p => p.id, p => p.nombre + " - S/ " + (p.precioVenta || 0));
      await listarComprasDia();
      await listarProveedores();
    } catch (err) {
      console.error("Error cargando datos iniciales:", err);
      if (!irALogin(err)) {
        let msg = err.mensaje || "No se pudo cargar.";
        if (err.codigo === 0) {
          msg = "No se pudo conectar con el backend.";
        }
        mostrarAlerta(alerta, msg);
      }
    }
  }

  async function listarComprasDia() {
    if (!tbodyCompras) return;
    const retirarSkeleton = mostrarSkeletonTabla(tbodyCompras);
    try {
      const compras = (await fresco("/api/compras")) || [];
      comprasDia = compras;
      tbodyCompras.innerHTML = "";
      if (!compras.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 8;
        td.className = "text-center text-muted";
        td.textContent = "No hay órdenes de compra registradas.";
        tr.appendChild(td);
        tbodyCompras.appendChild(tr);
        return;
      }
      compras.forEach(c => {
        const tr = document.createElement("tr");
        const estado = c.estado || "COMPLETADA";
        const activo = estado !== "0" && estado !== "ANULADA";
        if (!activo) tr.classList.add("text-muted", "opacity-75");
        tr.innerHTML =
          "<td>" + (c.id || "") + "</td>" +
          "<td>" + (c.nombreProveedor || "") + "</td>" +
          "<td>" + (c.documento || "") + "</td>" +
          "<td>" + (c.fCompra || "") + "</td>" +
          "<td>" + fm(c.total) + "</td>" +
          "<td><span class='badge " + (activo ? "text-bg-success" : "text-bg-secondary") + "'>" + estado + "</span></td>" +
          "<td><div class='d-flex gap-1'>" +
          '<button class="btn btn-sm btn-outline-primary" title="Ver" data-accion="ver" data-id="' + c.id + '"><i class="bi bi-eye"></i></button>' +
          "</div></td>";
        tbodyCompras.appendChild(tr);
      });
    } catch (err) {
      if (!irALogin(err)) {
        tbodyCompras.innerHTML = "<tr><td colspan='8' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
      }
    } finally {
      retirarSkeleton();
    }
  }

  async function listarProveedores() {
    if (!tbodyProv) return;
    const retirarSkeleton = mostrarSkeletonTabla(tbodyProv);
    try {
      const provs = (await api("GET", "/api/proveedores")) || [];
      proveedores = provs;
      tbodyProv.innerHTML = "";
      if (!provs.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 9;
        td.className = "text-center text-muted";
        td.textContent = "No hay proveedores registrados.";
        tr.appendChild(td);
        tbodyProv.appendChild(tr);
        return;
      }
      provs.forEach((p, i) => {
        const tr = document.createElement("tr");
        const activo = p.estado !== "0" && p.estado !== false;
        if (!activo) tr.classList.add("text-muted", "opacity-75");
        tr.innerHTML =
          "<td>" + (i + 1) + "</td>" +
          "<td>" + (p.nDocumento || "") + "</td>" +
          "<td>" + (p.nombrePersona || "") + "</td>" +
          "<td>" + (p.contacto || "") + "</td>" +
          "<td>" + (p.telefonoContacto || "") + "</td>" +
          "<td>" + (p.emailContacto || "") + "</td>" +
          "<td>" + (p.direccion || "") + "</td>" +
          "<td><span class='badge " + (activo ? "text-bg-success" : "text-bg-secondary") + "'>" + (activo ? "Activo" : "Inactivo") + "</span></td>" +
          "<td><div class='d-flex gap-1'>" +
          (activo
            ? '<button class="btn btn-sm btn-outline-primary" title="Editar" data-accion="editar" data-id="' + p.id + '"><i class="bi bi-pencil"></i></button>' +
              '<button class="btn btn-sm btn-outline-danger" title="Desactivar" data-accion="desactivar" data-id="' + p.id + '"><i class="bi bi-toggle-on"></i></button>'
            : '<button class="btn btn-sm btn-outline-secondary" title="Inactivo" disabled><i class="bi bi-toggle-off opacity-50"></i></button>') +
          "</div></td>";
        tbodyProv.appendChild(tr);
      });
    } catch (err) {
      if (!irALogin(err)) {
        tbodyProv.innerHTML = "<tr><td colspan='9' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
      }
    } finally {
      retirarSkeleton();
    }
  }

  function calcularTotales() {
    const subtotal = carrito.reduce((s, d) => s + d.subtotal, 0);
    const igv = subtotal * 0.18;
    const total = subtotal + igv;
    if (lblSubtotal) lblSubtotal.textContent = fm(subtotal);
    if (lblIGV) lblIGV.textContent = fm(igv);
    if (lblTotal) lblTotal.textContent = fm(total);
  }
  function renderCarrito() {
    if (!tblCarrito) return;
    tblCarrito.innerHTML = "";
    carrito.forEach((d, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + d.nombreProducto + "</td>" +
        "<td class='text-center'>" + d.cantidad + "</td>" +
        "<td class='text-end'>" + fm(d.precioUnitario) + "</td>" +
        "<td class='text-end'>" + fm(d.subtotal) + "</td>" +
        "<td class='text-center'><button class='btn btn-sm btn-outline-danger' data-idx='" + idx + "'>Quitar</button></td>";
      tblCarrito.appendChild(tr);
    });
    calcularTotales();
  }

  // ============ Modal: Nueva Compra ============
  if (modalCompra) {
    modalCompra.addEventListener("show.bs.modal", () => {
      if (operacionCompra.pendiente) { mostrarAlerta(alerta, "Compra pendiente de confirmar. Reintente la misma operación."); return; }
      pagarConCaja.checked = false; montoPagado.value = ""; actualizarPago();
      carrito = [];
      renderCarrito();
      limpiarAlerta(alerta);
      if (inputProveedor) inputProveedor.value = "";
      if (inputProveedorId) inputProveedorId.value = "";
      if (inputProducto) inputProducto.value = "";
      if (inputProductoId) inputProductoId.value = "";
      const mDoc = document.getElementById("compra-modal-numero-documento");
      const mEstado = document.getElementById("compra-modal-estado");
      if (mDoc) mDoc.value = "";
      if (mEstado) mEstado.value = "1";
    });
  }

  if (btnAgregar) {
    btnAgregar.addEventListener("click", () => {
      const idProd = inputProductoId ? inputProductoId.value : null;
      const cantidad = inputCantidad ? parseInt(inputCantidad.value) : 0;
      const costo = inputCosto ? parseFloat(inputCosto.value) : 0;
      if (!idProd || !cantidad || cantidad <= 0) { mostrarAlerta(alerta, "Seleccione producto y cantidad válida."); return; }
      if (costo <= 0) { mostrarAlerta(alerta, "Ingrese el costo unitario."); return; }
      const producto = productos.find(p => String(p.id) === String(idProd));
      if (!producto) return;
      const existente = carrito.findIndex(d => String(d.idProducto) === String(idProd));
      if (existente >= 0) {
        carrito[existente].cantidad += cantidad;
        carrito[existente].subtotal = carrito[existente].cantidad * carrito[existente].precioUnitario;
      } else {
        carrito.push({
          idProducto: producto.id,
          nombreProducto: producto.nombre,
          cantidad: cantidad,
          precioUnitario: costo,
          subtotal: costo * cantidad
        });
      }
      if (inputProducto) inputProducto.value = "";
      if (inputProductoId) inputProductoId.value = "";
      inputCantidad.value = 1;
      inputCosto.value = "";
      renderCarrito();
    });
  }

  if (tblCarrito) {
    tblCarrito.addEventListener("click", e => {
      const btn = e.target.closest("button[data-idx]");
      if (!btn) return;
      carrito.splice(parseInt(btn.dataset.idx), 1);
      renderCarrito();
    });
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener("click", () => {
      carrito = [];
      renderCarrito();
      limpiarAlerta(alerta);
    });
  }

  if (btnGuardarCompra) {
    btnGuardarCompra.addEventListener("click", async () => {
      if (btnGuardarCompra.disabled || !puede("COM_REGISTRAR")) return;
      if (operacionCompra.pendiente) {
        setBtnLoading(btnGuardarCompra, true, "Reintentando…");
        try {
          await operacionCompra.enviar("POST", "/api/compras");
          toast("Compra confirmada.", { tipo: "exito" });
          ocultarModalSeguro(modalCompra); await listarComprasDia();
        } catch (err) { if (!irALogin(err)) mostrarAlerta(alerta, err.mensaje || err.message); }
        finally { setBtnLoading(btnGuardarCompra, false); operacionCompra.actualizarBoton(); }
        return;
      }
    limpiarAlerta(alerta);
    const idProveedor = inputProveedorId ? inputProveedorId.value : null;
    const idMetodoPago = selectMetodoPago ? selectMetodoPago.value : null;
      const numeroDocumento = document.getElementById("compra-modal-numero-documento") ? document.getElementById("compra-modal-numero-documento").value : "";
      if (!idProveedor) { mostrarAlerta(alerta, "Seleccione un proveedor."); return; }
      if (!numeroDocumento) { mostrarAlerta(alerta, "Ingrese número de documento."); return; }
      if (!carrito.length) { mostrarAlerta(alerta, "Agregue al menos un producto."); return; }
      if (!almacen.value) { mostrarAlerta(alerta, "Seleccione un almacén de recepción."); return; }
      let pago;
      try {
        if (pagarConCaja.checked) {
          if (!idMetodoPago) throw new Error("Seleccione un método efectivo activo.");
          pago = importe(montoPagado.value);
          const totalVisual = Number((carrito.reduce((s, d) => s + d.subtotal, 0) * 1.18).toFixed(2));
          if (pago > totalVisual) throw new Error("El pago no puede superar el total visual.");
        }
      } catch (err) { mostrarAlerta(alerta, err.message); return; }

      const payload = {
        idProveedor: Number(idProveedor),
        documento: numeroDocumento.trim(),
        fCompra: fechaComercialLima(),
        estado: "1",
        idAlmacen: Number(almacen.value),
        pagarConCaja: pagarConCaja.checked,
        ...(pagarConCaja.checked ? { idMetodoPago: Number(idMetodoPago), montoPagado: pago } : {}),
        detalles: carrito.map(d => ({
          idProducto: d.idProducto,
          cantidad: d.cantidad,
          precioUnitario: d.precioUnitario
        }))
      };

      setBtnLoading(btnGuardarCompra, true, "Guardando compra...");
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        if (pagarConCaja.checked) await turnoPropio();
        await operacionCompra.enviar("POST", "/api/compras", payload);
        toast("Compra registrada.", { tipo: "exito" });
        carrito = [];
        renderCarrito();
        limpiarAlerta(alerta);
        ocultarModalSeguro(modalCompra);
        await listarComprasDia();
      } catch (err) {
        if (!irALogin(err)) mostrarAlerta(alerta, err.mensaje || err.message || "No se pudo registrar la compra.");
      } finally {
        setBtnLoading(btnGuardarCompra, false);
        operacionCompra.actualizarBoton();
      }
    });
  }

  tbodyCompras.addEventListener("click", async (e) => {
    const boton = e.target.closest("button[data-accion]");
    if (!boton) return;
    const id = boton.dataset.id;
    const compra = comprasDia.find(c => String(c.id) === String(id));
    if (!compra) return;
    if (boton.dataset.accion === "ver") {
      alert("Detalles de compra #" + compra.id + "\nProveedor: " + (compra.nombreProveedor || "") + "\nTotal: " + fm(compra.total) + "\nEstado: " + (compra.estado || ""));
    }
  });

  // --- Proveedores CRUD ---
  if (btnNuevoProveedor) {
    btnNuevoProveedor.addEventListener("click", () => {
      limpiarAlerta(alertaProv);
      const form = modalProv.querySelector("form");
      if (form) form.reset();
      const mInstance = bootstrap.Modal.getInstance(modalProv) || new bootstrap.Modal(modalProv);
      mInstance.show();
    });
  }

  if (btnGuardarProv) {
    btnGuardarProv.addEventListener("click", async () => {
      limpiarAlerta(alertaProv);
      const razonSocial = document.getElementById("proveedor-modal-razon-social").value.trim();
      const telefono = document.getElementById("proveedor-modal-telefono").value.trim();
      const email = document.getElementById("proveedor-modal-email").value.trim();
      const direccion = document.getElementById("proveedor-modal-direccion").value.trim();
      if (!razonSocial) { mostrarAlerta(alertaProv, "La razón social es obligatoria."); return; }
      mostrarAlerta(alertaProv, "Requiere seleccionar una persona válida (funcionalidad pendiente de endpoint /api/personas).");
    });
  }

  tbodyProv.addEventListener("click", async (e) => {
    const boton = e.target.closest("button[data-accion]");
    if (!boton) return;
    const id = boton.dataset.id;
    const prov = proveedores.find(p => String(p.id) === String(id));
    if (!prov) return;
    if (boton.dataset.accion === "desactivar") {
      if (!window.confirm("¿Desactivar al proveedor " + prov.nombrePersona + "?")) return;
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        await api("DELETE", "/api/proveedores/" + prov.id);
        await listarProveedores();
      } catch (err) {
        if (!irALogin(err)) window.alert(err.mensaje || "No se pudo desactivar el proveedor.");
      }
    }
  });

  cargarDatosIniciales();
  window.addEventListener("pageshow", e => { if (e.persisted) listarComprasDia(); });
});
