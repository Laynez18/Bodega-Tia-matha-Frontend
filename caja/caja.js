import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { setBtnLoading } from "../assets/btn-loading.js";

document.addEventListener("DOMContentLoaded", () => {
  let cajas = [];
  let aperturas = [];
  let idUsuarioSesion = null;
  let permisosSesion = [];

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
      aperturas.forEach((a, i) => {
        const abierta = a.situacion !== "C" && a.situacion !== "0";
        const tr = document.createElement("tr");

        const tdNum = document.createElement("td"); tdNum.textContent = i + 1;
        const tdUsuario = document.createElement("td"); tdUsuario.textContent = escapeHtml(a.nombreUsuario);
        const tdFAp = document.createElement("td"); tdFAp.textContent = a.fApertura || "";
        const tdFCie = document.createElement("td"); tdFCie.textContent = a.fCierre || "-";
        const tdMonto = document.createElement("td"); tdMonto.textContent = fm(a.montoInicial);
        const tdEstado = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "badge " + (abierta ? "text-bg-success" : "text-bg-secondary");
        badge.textContent = abierta ? "Abierta" : "Cerrada";
        tdEstado.appendChild(badge);
        const tdAccion = document.createElement("td");
        const contenedor = document.createElement("div");
        contenedor.className = "d-flex gap-1";
        if (abierta && puedeCerrar(a)) {
          const btnCerrar = document.createElement("button");
          btnCerrar.className = "btn btn-warning btn-sm";
          btnCerrar.setAttribute("data-bs-toggle", "modal");
          btnCerrar.setAttribute("data-bs-target", "#modalCerrarCaja");
          btnCerrar.dataset.idApertura = a.id;
          btnCerrar.innerHTML = '<i class="bi bi-lock"></i> Cerrar';
          btnCerrar.addEventListener("click", () => { window.idAperturaSeleccionada = a.id; });
          contenedor.appendChild(btnCerrar);
        } else if (abierta) {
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
      if (!montoDecl) { alert("Ingrese el monto declarado."); return; }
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
        await cargarAperturas();
      } catch (err) {
        if (!irALoginLocal(err)) alert(err.mensaje || "No se pudo cerrar la caja.");
      } finally {
        setBtnLoading(btnCerrarModal, false);
      }
    });
  }

  if (btnAperturar) {
    btnAperturar.addEventListener("click", async () => {
      const idCaja = selectCaja ? selectCaja.value : null;
      const montoInicial = inputMonto ? inputMonto.value : null;
      const numeroTurno = inputTurno ? inputTurno.value : "";
      if (!idCaja) { alert("Seleccione una caja."); return; }
      if (!montoInicial || Number(montoInicial) < 0) { alert("Ingrese monto inicial válido."); return; }
      if (!idUsuarioSesion) {
        await obtenerSesion();
        if (!idUsuarioSesion) { alert("No se pudo identificar el usuario de sesión."); return; }
      }
      setBtnLoading(btnAperturar, true, "Aperturando...");
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        await api("POST", "/api/aperturas-caja", {
          idCaja: Number(idCaja),
          idUsuario: idUsuarioSesion,
          numeroTurno: numeroTurno,
          montoInicial: Number(montoInicial),
          observacion: ""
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

  obtenerSesion().then(() => {
    Promise.all([cargarCajas(), cargarAperturas()]);
  });
});
