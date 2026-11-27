import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { setBtnLoading } from "../assets/btn-loading.js";
import { crearOperacion, ocultarModalSeguro } from "../assets/operacion-financiera.js";
import { turnoPropio, fresco, importe, activo } from "../assets/caja-api.js";
import { toast, mostrarSkeletonTabla } from "../assets/componentes-ui.js";

document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main");
  if (main.dataset.creditosInicializados) return;
  main.dataset.creditosInicializados = "true";
  let cuentas = [];
  let ventas = [];
  let clientes = [];
  let metodosPago = [];
  let permisosSesion = [];

  const tbodyCtas = document.querySelector("#pane-ctas tbody");
  const tbodyCobros = document.querySelector("#pane-cobros tbody");

  function fm(n) { return "S/ " + (n || 0).toFixed(2); }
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

  async function cargarCuentas() {
    if (!tbodyCtas) return;
    const retirarSkeleton = mostrarSkeletonTabla(tbodyCtas);
    try {
      ventas = (await api("GET", "/api/ventas")) || [];
      clientes = (await api("GET", "/api/clientes")) || [];
      // Usar endpoint específico de cuentas por cobrar con filtros
      const resp = await fresco("/api/cuentas-cobrar?size=100");
      cuentas = resp.content || resp || [];
      tbodyCtas.innerHTML = "";
      if (!cuentas.length) {
        tbodyCtas.innerHTML = "<tr><td colspan='9' class='text-center text-muted'>No hay cuentas pendientes.</td></tr>";
        return;
      }
      cuentas.forEach((c, i) => {
        const cliente = clientes.find(cl => String(cl.id) === String(c.idCliente));
        const venta = ventas.find(v => String(v.id) === String(c.idVenta));
        const tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" + (i + 1) + "</td>" +
          "<td>" + (cliente ? (cliente.nombrePersona || "") : "") + "</td>" +
          "<td>Venta #" + (c.idVenta || "") + "</td>" +
          "<td>" + (c.fEmision || "").split("T")[0] + "</td>" +
          "<td>" + fm(c.montoTotal || 0) + "</td>" +
          "<td>" + fm(c.saldo || 0) + "</td>" +
          "<td><span class='badge " + (c.situacion === "C" ? "text-bg-success" : "text-bg-warning") + "'>" + (c.situacion === "C" ? "Cancelada" : "Pendiente") + "</span></td>" +
          (puede("CRE_COBRAR") && c.situacion !== "C"
            ? "<td><button class='btn btn-success btn-sm' data-cobrar='" + c.id + "'><i class='bi bi-cash-coin'></i> Cobrar</button></td>"
            : "<td></td>") +
          "<td>" + (venta ? "Venta #" + venta.id : "-") + "</td>";
        tbodyCtas.appendChild(tr);
      });
    } catch (err) {
      if (!irALoginLocal(err)) {
        tbodyCtas.innerHTML = "<tr><td colspan='9' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
      }
    } finally {
      retirarSkeleton();
    }
  }

  async function cargarCobros() {
    if (!tbodyCobros) return;
    const retirarSkeleton = mostrarSkeletonTabla(tbodyCobros);
    try {
      // Cargar todas las cuentas para poder filtrar pagos
      const respCtas = await fresco("/api/cuentas-cobrar?size=200");
      const todasCuentas = respCtas.content || respCtas || [];
      
      let todosPagos = [];
      for (const cta of todasCuentas) {
        const respPagos = await fresco("/api/cuentas-cobrar/" + cta.id + "/pagos?size=50");
        const pagos = respPagos.content || respPagos || [];
        pagos.forEach(p => {
          const ctaInfo = todasCuentas.find(c => c.id === cta.id);
          const cliente = clientes.find(cl => String(cl.id) === String(ctaInfo?.idCliente));
          const venta = ventas.find(v => String(v.id) === String(ctaInfo?.idVenta));
          todosPagos.push({
            ...p,
            cuentaId: cta.id,
            clienteNombre: cliente ? cliente.nombrePersona : "",
            ventaDoc: venta ? "Venta #" + venta.id : ""
          });
        });
      }
      
      // Ordenar por fecha descendente
      todosPagos.sort((a, b) => new Date(b.fPago) - new Date(a.fPago));
      
      tbodyCobros.innerHTML = "";
      if (!todosPagos.length) {
        tbodyCobros.innerHTML = "<tr><td colspan='8' class='text-center text-muted'>Sin cobros registrados.</td></tr>";
        return;
      }
      todosPagos.forEach((p, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" + (i + 1) + "</td>" +
          "<td>" + (p.fPago || "").split("T")[0] + "</td>" +
          "<td>" + (p.clienteNombre || "") + "</td>" +
          "<td>" + (p.ventaDoc || "Venta #" + p.cuentaId) + "</td>" +
          "<td>" + fm(p.monto || 0) + "</td>" +
          "<td>" + (p.documento || "-") + "</td>" +
          "<td>" + (p.observacion || "-") + "</td>" +
          "<td>" + (p.estado || "REGISTRADO") + "</td>";
        tbodyCobros.appendChild(tr);
      });
    } catch (err) {
      if (!irALoginLocal(err)) {
        tbodyCobros.innerHTML = "<tr><td colspan='8' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
      }
    } finally {
      retirarSkeleton();
    }
  }

  // Modal para registrar cobro
  function crearModalCobro() {
    if (document.getElementById("modalRegistrarCobro")) return;
    const html = `
<div class="modal fade" id="modalRegistrarCobro" tabindex="-1" aria-labelledby="modalRegistrarCobroLabel" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="modalRegistrarCobroLabel"><i class="bi bi-cash-coin me-2"></i>Registrar Cobro</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
      </div>
      <div class="modal-body">
        <div id="cobro-alerta" class="alert alert-danger d-none mb-3"></div>
        <input type="hidden" id="cobro-cuenta-id">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Cliente</label>
            <input type="text" class="form-control" id="cobro-cliente" readonly>
          </div>
          <div class="col-md-6">
            <label class="form-label">Venta / Documento</label>
            <input type="text" class="form-control" id="cobro-venta" readonly>
          </div>
          <div class="col-md-6">
            <label class="form-label">Saldo Pendiente</label>
            <input type="text" class="form-control" id="cobro-saldo" readonly>
          </div>
          <div class="col-md-6">
            <label class="form-label">Método de Pago <span class="text-danger">*</span></label>
            <select class="form-select" id="cobro-metodo-pago" required>
              <option value="">Seleccione...</option>
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label">Monto a Cobrar <span class="text-danger">*</span></label>
            <input type="number" class="form-control" id="cobro-monto" step="0.01" min="0.01" required>
          </div>
          <p class="small">El servidor asigna el turno propio vigente y el usuario. No se eligen aperturas ajenas. Solo se admiten métodos de efectivo o digitales; el servidor valida su naturaleza.</p>
          <div class="col-md-6">
            <label class="form-label">N° Documento/Referencia</label>
            <input type="text" class="form-control" id="cobro-documento" maxlength="50" placeholder="Ej: 001-000123">
          </div>
          <div class="col-12">
            <label class="form-label">Observación</label>
            <textarea class="form-control" id="cobro-observacion" rows="2" maxlength="200" placeholder="Observaciones del cobro..."></textarea>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
        <button type="button" class="btn btn-success" id="cobro-guardar"><i class="bi bi-check-circle me-1"></i> Registrar Cobro</button>
      </div>
    </div>
  </div>`;
    document.body.insertAdjacentHTML("beforeend", html);
  }
  crearModalCobro();

  const modalCobro = document.getElementById("modalRegistrarCobro");
  const selectMetodoPago = document.getElementById("cobro-metodo-pago");
  const alertaCobro = document.getElementById("cobro-alerta");
  const btnGuardarCobro = document.getElementById("cobro-guardar");
  const operacionCobro = crearOperacion(modalCobro, btnGuardarCobro);

  function mostrarAlertaCobro(msg) {
    if (alertaCobro) { alertaCobro.textContent = msg; alertaCobro.classList.remove("d-none"); }
  }
  function limpiarAlertaCobro() {
    if (alertaCobro) { alertaCobro.textContent = ""; alertaCobro.classList.add("d-none"); }
  }

  function llenarSelectCobros() {
    // Métodos de pago
    llenarSelect(selectMetodoPago, metodosPago.filter(activo), m => m.id, m => m.nombre);
  }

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

  window.abrirCobro = async function(idCuenta, saldo, clienteNombre) {
    if (!puede("CRE_COBRAR")) {
      alert("No tiene permiso para registrar cobros.");
      return;
    }
    if (operacionCobro.pendiente) {
      mostrarAlertaCobro("Cobro pendiente de confirmar. Reintente la misma operación antes de iniciar otro cobro.");
      bootstrap.Modal.getOrCreateInstance(modalCobro).show(); return;
    }
    try {
      const cuentaActual = await fresco(`/api/cuentas-cobrar/${idCuenta}`);
      if (cuentaActual.situacion === "C" || Number(cuentaActual.saldo) <= 0) throw new Error("La cuenta no tiene saldo pendiente.");
      saldo = cuentaActual.saldo;
    limpiarAlertaCobro();
    document.getElementById("cobro-cuenta-id").value = idCuenta;
    document.getElementById("cobro-cliente").value = clienteNombre;
    document.getElementById("cobro-saldo").value = fm(saldo);
    document.getElementById("cobro-monto").value = saldo; // Por defecto cobrar total
    document.getElementById("cobro-monto").max = saldo;
    document.getElementById("cobro-documento").value = "";
    document.getElementById("cobro-observacion").value = "";
    document.getElementById("cobro-venta").value = ""; // Se podría buscar la venta asociada
    
    // Cargar catálogos si no están cargados
    if (!metodosPago.length) {
      metodosPago = (await api("GET", "/api/metodos-pago")) || [];
    }
    llenarSelectCobros();

    const mInstance = bootstrap.Modal.getInstance(modalCobro) || new bootstrap.Modal(modalCobro);
    mInstance.show();
    } catch (err) { toast(err.mensaje || err.message, { tipo: "error" }); }
  };
  tbodyCtas.addEventListener("click", e => {
    const boton = e.target.closest("[data-cobrar]");
    if (!boton) return;
    const cuenta = cuentas.find(c => String(c.id) === boton.dataset.cobrar);
    if (!cuenta) return;
    const cliente = clientes.find(c => c.id === cuenta.idCliente);
    window.abrirCobro(cuenta.id, cuenta.saldo, cliente?.nombrePersona || "");
  });

  if (btnGuardarCobro) {
    btnGuardarCobro.addEventListener("click", async () => {
      if (btnGuardarCobro.disabled || !puede("CRE_COBRAR")) return;
      limpiarAlertaCobro();
      if (operacionCobro.pendiente) {
        setBtnLoading(btnGuardarCobro, true, "Reintentando…");
        try {
          await operacionCobro.enviar("POST", "");
          toast("Cobro confirmado.", { tipo: "exito" });
          ocultarModalSeguro(modalCobro); await cargarCuentas(); await cargarCobros();
        } catch (err) { if (!irALoginLocal(err)) mostrarAlertaCobro(err.mensaje || err.message); }
        finally { setBtnLoading(btnGuardarCobro, false); operacionCobro.actualizarBoton(); }
        return;
      }
      const idCuenta = document.getElementById("cobro-cuenta-id").value;
      const idMetodoPago = selectMetodoPago.value;
      const monto = document.getElementById("cobro-monto").value;
      const documento = document.getElementById("cobro-documento").value.trim();
      const observacion = document.getElementById("cobro-observacion").value.trim();

      if (!idCuenta) { mostrarAlertaCobro("Error: cuenta no seleccionada."); return; }
      if (!idMetodoPago) { mostrarAlertaCobro("Seleccione método de pago."); return; }
      if (!monto || parseFloat(monto) <= 0) { mostrarAlertaCobro("Ingrese monto válido."); return; }

      let valor;
      try { valor = importe(monto); } catch (err) { mostrarAlertaCobro(err.message); return; }

      const payload = {
        idCuenta: Number(idCuenta),
        idMetodoPago: Number(idMetodoPago),
        monto: valor,
        documento: documento,
        observacion: observacion
      };

      setBtnLoading(btnGuardarCobro, true, "Registrando...");
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        const cuentaActual = await fresco(`/api/cuentas-cobrar/${idCuenta}`);
        if (cuentaActual.situacion === "C" || valor > Number(cuentaActual.saldo)) throw new Error("El importe supera el saldo pendiente actualizado.");
        await turnoPropio();
        await operacionCobro.enviar("POST", "/api/cuentas-cobrar/" + idCuenta + "/pagos", payload);
        toast("Cobro registrado.", { tipo: "exito" });
        ocultarModalSeguro(modalCobro);
        await cargarCuentas(); await cargarCobros();
      } catch (err) {
        if (!irALoginLocal(err)) mostrarAlertaCobro(err.mensaje || err.message || "No se pudo registrar el cobro.");
      } finally {
        setBtnLoading(btnGuardarCobro, false);
        operacionCobro.actualizarBoton();
      }
    });
  }

  obtenerSesion().then(() => {
    cargarCuentas().then(cargarCobros);
  });
  window.addEventListener("pageshow", e => { if (e.persisted) cargarCuentas().then(cargarCobros); });
});
