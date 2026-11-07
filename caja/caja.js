import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { setBtnLoading } from "../assets/btn-loading.js";

document.addEventListener("DOMContentLoaded", () => {
  let cajas = [];
  let aperturas = [];
  let idUsuarioSesion = null;
  let permisosSesion = [];
  let aperturaActiva = null; // Apertura de caja actualmente abierta

  const tbodyAperturas = document.querySelector("#pane-apertura tbody");
  const btnAperturar = document.getElementById("btnAperturarCaja");
  const btnCerrar = document.getElementById("btnCerrarCaja");
  const selectCaja = document.getElementById("cajaSeleccionada");
  const inputMonto = document.getElementById("montoInicial");
  const inputTurno = document.getElementById("numeroTurno");
  const modalAbrir = document.getElementById("modalAbrirCaja");
  const modalCerrar = document.getElementById("modalCerrarCaja");
  const inputMontoDeclarado = document.getElementById("montoDeclarado");
  const inputObservacion = document.getElementById("observacionCierre");
  const notificacionCaja = document.getElementById("notificacionCajaAbierta");
  const notificacionTexto = document.getElementById("notificacionCajaTexto");
  const btnCerrarNotificacion = document.getElementById("btnCerrarNotificacionCaja");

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
      idUsuarioSesion = sesion.idUsuario;
      permisosSesion = sesion.permisos || [];

      // Ocultar botón Abrir Caja si no tiene permiso
      if (btnAperturar && !puede("CAJ_APERTURAR")) {
        btnAperturar.style.display = "none";
      }
    } catch (e) { idUsuarioSesion = null; permisosSesion = []; }
  }

  // ===== NOTIFICACIÓN DE CAJA ABIERTA =====
  function mostrarNotificacionCaja(apertura) {
    if (!notificacionCaja || !notificacionTexto) return;
    const nombreCaja = cajas.find(c => c.id === apertura.idCaja)?.nombre || `Caja #${apertura.idCaja}`;
    notificacionTexto.textContent = `Estás usando la ${nombreCaja} (Turno: ${apertura.numeroTurno || apertura.idAperturaCaja})`;
    notificacionCaja.classList.remove("d-none");
    notificacionCaja.classList.add("show");
  }

  function ocultarNotificacionCaja() {
    if (!notificacionCaja) return;
    notificacionCaja.classList.remove("show");
    notificacionCaja.classList.add("d-none");
  }

  // Verificar si ya hay una caja abierta al cargar
  async function verificarCajaAbierta() {
    try {
      const todasAperturas = (await api("GET", "/api/aperturas-caja")) || [];
      const abierta = todasAperturas.find(a => a.situacion !== "C" && a.situacion !== "0");
      if (abierta) {
        aperturaActiva = abierta;
        mostrarNotificacionCaja(abierta);
        // Deshabilitar botón de abrir caja
        if (btnAperturar) btnAperturar.disabled = true;
        if (selectCaja) selectCaja.disabled = true;
        if (inputMonto) inputMonto.disabled = true;
      }
    } catch (e) {
      console.error("Error verificando caja abierta:", e);
    }
  }

  async function cargarCajas() {
    try {
      cajas = (await api("GET", "/api/cajas")) || [];
      selectCaja.innerHTML = "";
      cajas.forEach(c => {
        const o = document.createElement("option");
        o.value = c.id;
        o.textContent = (c.nombre || "Caja") + " - " + (c.ubicacion || "");
        selectCaja.appendChild(o);
      });
    } catch (e) { console.error("Error cargando cajas:", e); }
  }

  function escapeHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto === null || texto === undefined ? "" : texto;
    return div.innerHTML;
  }

  function puedeCerrar(apertura) {
    const esDueno = apertura.idUsuario && apertura.idUsuario === idUsuarioSesion;
    const esAdmin = puede("SEG_USUARIO") || puede("SEG_ROL");
    return puede("CAJ_CERRAR") && (esDueno || esAdmin);
  }

  async function cargarAperturas() {
    if (!tbodyAperturas) return;
    try {
      aperturas = (await api("GET", "/api/aperturas-caja")) || [];
      tbodyAperturas.innerHTML = "";
      if (!aperturas.length) {
        tbodyAperturas.innerHTML = "<tr><td colspan='8' class='text-center text-muted'>No hay aperturas registradas.</td></tr>";
        return;
      }
      
      // Buscar caja abierta
      const abierta = aperturas.find(a => a.situacion !== "C" && a.situacion !== "0");
      if (abierta) {
        aperturaActiva = abierta;
        mostrarNotificacionCaja(abierta);
        if (btnAperturar) btnAperturar.disabled = true;
        if (selectCaja) selectCaja.disabled = true;
        if (inputMonto) inputMonto.disabled = true;
      } else {
        aperturaActiva = null;
        ocultarNotificacionCaja();
        if (btnAperturar) btnAperturar.disabled = false;
        if (selectCaja) selectCaja.disabled = false;
        if (inputMonto) inputMonto.disabled = false;
      }

      aperturas.forEach((a, i) => {
        const estaAbierta = a.situacion !== "C" && a.situacion !== "0";
        const tr = document.createElement("tr");

        const tdNum = document.createElement("td"); tdNum.textContent = i + 1;
        const tdUsuario = document.createElement("td"); tdUsuario.textContent = escapeHtml(a.nombreUsuario);
        const tdFAp = document.createElement("td"); tdFAp.textContent = a.fApertura || "";
        const tdFCie = document.createElement("td"); tdFCie.textContent = a.fCierre || "-";
        const tdMonto = document.createElement("td"); tdMonto.textContent = fm(a.montoInicial);
        const tdEstado = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "badge " + (estaAbierta ? "text-bg-success" : "text-bg-secondary");
        badge.textContent = estaAbierta ? "Abierta" : "Cerrada";
        tdEstado.appendChild(badge);
        const tdAccion = document.createElement("td");
        const contenedor = document.createElement("div");
        contenedor.className = "d-flex gap-1";
        if (estaAbierta && puedeCerrar(a)) {
          const btnCerrar = document.createElement("button");
          btnCerrar.className = "btn btn-warning btn-sm";
          btnCerrar.setAttribute("data-bs-toggle", "modal");
          btnCerrar.setAttribute("data-bs-target", "#modalCerrarCaja");
          btnCerrar.dataset.idApertura = a.id;
          btnCerrar.innerHTML = '<i class="bi bi-lock"></i> Cerrar';
          btnCerrar.addEventListener("click", () => { window.idAperturaSeleccionada = a.id; });
          contenedor.appendChild(btnCerrar);
        } else if (estaAbierta) {
          const btnNo = document.createElement("button");
          btnNo.className = "btn btn-outline-secondary btn-sm";
          btnNo.disabled = true;
          btnNo.title = "Solo quien abrio la caja o un administrador puede cerrarla";
          btnNo.innerHTML = '<i class="bi bi-lock"></i> Cerrar';
          contenedor.appendChild(btnNo);
        } else {
          const btnDes = document.createElement("button");
          btnDes.className = "btn btn-outline-secondary btn-sm";
          btnDes.disabled = true;
          btnDes.innerHTML = '<i class="bi bi-lock-fill"></i>';
          contenedor.appendChild(btnDes);
        }
        tdAccion.appendChild(contenedor);

        tr.appendChild(tdNum);
        tr.appendChild(tdUsuario);
        tr.appendChild(tdFAp);
        tr.appendChild(tdFCie);
        tr.appendChild(tdMonto);
        tr.appendChild(tdEstado);
        tr.appendChild(tdAccion);
        tbodyAperturas.appendChild(tr);
      });
    } catch (err) {
      if (!irALoginLocal(err)) {
        tbodyAperturas.innerHTML = "<tr><td colspan='8' class='text-center text-danger'>Error: " + (err.mensaje || "No se pudo cargar.") + "</td></tr>";
      }
    }
  }

  const btnCerrarModal = document.getElementById("btnCerrarCaja");
  if (btnCerrarModal) {
    btnCerrarModal.addEventListener("click", async () => {
      const idApertura = window.idAperturaSeleccionada;
      if (!idApertura) { alert("No se seleccionó ninguna apertura."); return; }
      const montoDecl = inputMontoDeclarado.value.trim();
      const obs = inputObservacion.value.trim();
      // Permitir 0 como valor válido
      if (montoDecl === "" || montoDecl === null) { alert("Ingrese el monto declarado."); return; }
      if (Number(montoDecl) < 0) { alert("El monto declarado no puede ser negativo."); return; }
      setBtnLoading(btnCerrarModal, true, "Cerrando...");
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        await api("PUT", "/api/aperturas-caja/" + idApertura, {
          montoDeclarado: Number(montoDecl),
          observacion: obs
        });
        const modalInst = bootstrap.Modal.getInstance(modalCerrar);
        modalInst.hide();
        inputMontoDeclarado.value = "";
        inputObservacion.value = "";
        window.idAperturaSeleccionada = null;
        
        // Ocultar notificación y reactivar botones
        ocultarNotificacionCaja();
        aperturaActiva = null;
        if (btnAperturar) btnAperturar.disabled = false;
        if (selectCaja) selectCaja.disabled = false;
        if (inputMonto) inputMonto.disabled = false;
        
        await cargarAperturas();
      } catch (err) {
        if (!irALoginLocal(err)) alert(err.mensaje || "No se pudo cerrar la caja.");
      } finally {
        setBtnLoading(btnCerrarModal, false);
      }
    });
  }

  // Función para obtener saldo de caja anterior (para combinar al reabrir)
  async function obtenerSaldoCajaAnterior(idCaja) {
    try {
      const historial = (await api("GET", "/api/aperturas-caja")) || [];
      // Buscar la última caja cerrada de esta caja
      const ultimaCerrada = [...historial]
        .filter(a => a.idCaja == idCaja && (a.situacion === "C" || a.situacion === "0"))
        .sort((a, b) => new Date(b.fCierre || b.fApertura) - new Date(a.fCierre || a.fApertura))[0];
      
      if (ultimaCerrada) {
        // El saldo final sería el monto declarado al cerrar, o el monto inicial si no hay declarado
        return Number(ultimaCerrada.montoDeclarado || ultimaCerrada.montoInicial || 0);
      }
      return 0;
    } catch (e) {
      console.error("Error obteniendo saldo anterior:", e);
      return 0;
    }
  }

  if (btnAperturar) {
    btnAperturar.addEventListener("click", async () => {
      const idCaja = selectCaja ? selectCaja.value : null;
      const montoInicial = inputMonto ? inputMonto.value : null;
      const numeroTurno = inputTurno ? inputTurno.value : "";
      
      if (!idCaja) { alert("Seleccione una caja."); return; }
      
      // Verificar si ya hay una caja abierta
      if (aperturaActiva) {
        alert("Ya hay una caja abierta. Debe cerrar la caja actual antes de abrir otra.");
        return;
      }
      
      // Permitir monto 0 o positivo
      if (montoInicial === "" || montoInicial === null) { alert("Ingrese monto inicial."); return; }
      if (Number(montoInicial) < 0) { alert("El monto inicial no puede ser negativo."); return; }
      
      if (!idUsuarioSesion) {
        await obtenerSesion();
        if (!idUsuarioSesion) { alert("No se pudo identificar el usuario de sesión."); return; }
      }
      
      // Obtener saldo anterior para combinar
      const saldoAnterior = await obtenerSaldoCajaAnterior(idCaja);
      const montoIngresado = Number(montoInicial);
      const montoCombinado = montoIngresado + saldoAnterior;
      
      // Confirmar si hay saldo anterior
      let montoFinal = montoIngresado;
      if (saldoAnterior > 0) {
        const confirmar = confirm(
          `Esta caja tiene un saldo anterior de ${fm(saldoAnterior)}.\n` +
          `Monto ingresado: ${fm(montoIngresado)}\n` +
          `Total combinado: ${fm(montoCombinado)}\n\n` +
          `¿Desea usar el monto combinado (${fm(montoCombinado)}) como monto inicial?`
        );
        if (confirmar) {
          montoFinal = montoCombinado;
        }
      }
      
      setBtnLoading(btnAperturar, true, "Aperturando...");
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        await api("POST", "/api/aperturas-caja", {
          idCaja: Number(idCaja),
          idUsuario: idUsuarioSesion,
          numeroTurno: numeroTurno,
          montoInicial: montoFinal,
          observacion: saldoAnterior > 0 ? `Saldo anterior combinado: ${fm(saldoAnterior)}` : ""
        });
        const modalInst = bootstrap.Modal.getInstance(modalAbrir);
        modalInst.hide();
        inputMonto.value = "";
        await cargarAperturas();
      } catch (err) {
        if (!irALoginLocal(err)) alert(err.mensaje || "No se pudo aperturar la caja.");
      } finally {
        setBtnLoading(btnAperturar, false);
      }
    });
  }

  // Event listener para cerrar notificación manualmente
  if (btnCerrarNotificacion) {
    btnCerrarNotificacion.addEventListener("click", () => {
      ocultarNotificacionCaja();
    });
  }

  obtenerSesion().then(() => {
    Promise.all([cargarCajas(), cargarAperturas()]);
    // Verificar si hay caja abierta al cargar
    verificarCajaAbierta();
  });
});
