import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { setBtnLoading } from "../assets/btn-loading.js";
import { mostrarNotificacionGlobal, ocultarNotificacionGlobal } from "../assets/caja-notificacion-global.js";

document.addEventListener("DOMContentLoaded", () => {
  let cajas = [];
  let aperturas = [];
  let idUsuarioSesion = null;
  let permisosSesion = [];
  let aperturaActiva = null; // Apertura de caja actualmente abierta

  const tbodyAperturas = document.querySelector("#pane-apertura tbody");
  const btnAperturar = document.getElementById("btnAperturarCaja");
  const btnCerrar = document.getElementById("btnCerrarCaja");
  const btnFinalizarDia = document.getElementById("btnFinalizarDia");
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

  // Verificar si ya hay una caja abierta al cargar (usa notificación global)
  async function verificarCajaAbierta() {
    try {
      const todasAperturas = (await api("GET", "/api/aperturas-caja")) || [];
      const abierta = todasAperturas.find(a => a.situacion !== "C" && a.situacion !== "0");
      if (abierta) {
        aperturaActiva = abierta;
        // Mostrar notificación global
        mostrarNotificacionGlobal(abierta, cajas);
        // Deshabilitar botón de abrir caja
        if (btnAperturar) btnAperturar.disabled = true;
        if (selectCaja) selectCaja.disabled = true;
        if (inputMonto) inputMonto.disabled = true;
      } else {
        ocultarNotificacionGlobal();
        if (btnAperturar) btnAperturar.disabled = false;
        if (selectCaja) selectCaja.disabled = false;
        if (inputMonto) inputMonto.disabled = false;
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
        mostrarNotificacionGlobal(abierta, cajas);
        if (btnAperturar) btnAperturar.disabled = true;
        if (selectCaja) selectCaja.disabled = true;
        if (inputMonto) inputMonto.disabled = true;
      } else {
        aperturaActiva = null;
        ocultarNotificacionGlobal();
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
        ocultarNotificacionGlobal();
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
      // Obtener la fecha de la última finalización de día
      let ultimaFinalizacion = null;
      try {
        const respuesta = await api("GET", "/api/cierres-dia/ultimo");
        if (respuesta && respuesta.fecha) {
          ultimaFinalizacion = new Date(respuesta.fecha);
        }
      } catch (e) {
        // Fallback a localStorage
        const local = localStorage.getItem("dia_finalizado");
        if (local) ultimaFinalizacion = new Date(local);
      }
      
      const historial = (await api("GET", "/api/aperturas-caja")) || [];
      // Buscar la última caja cerrada de esta caja
      let cierresFiltrados = [...historial]
        .filter(a => a.idCaja == idCaja && (a.situacion === "C" || a.situacion === "0"));
      
      // Si hay finalización de día, solo considerar cierres POSTERIORES a esa fecha
      if (ultimaFinalizacion) {
        cierresFiltrados = cierresFiltrados.filter(a => {
          const fechaCierre = a.fCierre ? new Date(a.fCierre) : null;
          return fechaCierre && fechaCierre > ultimaFinalizacion;
        });
      }
      
      const ultimaCerrada = cierresFiltrados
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
      const montoTotal = document.getElementById("montoTotalApertura")?.value;
      const numeroTurno = inputTurno ? inputTurno.value : "";
      
      if (!idCaja) { alert("Seleccione una caja."); return; }
      
      // Verificar si ya hay una caja abierta
      if (aperturaActiva) {
        alert("Ya hay una caja abierta. Debe cerrar la caja actual antes de abrir otra.");
        return;
      }
      
      // Permitir monto 0 o positivo (el total ya incluye heredado)
      if (montoInicial === "" || montoInicial === null) { alert("Ingrese monto inicial."); return; }
      if (Number(montoInicial) < 0) { alert("El monto inicial no puede ser negativo."); return; }
      
      if (!idUsuarioSesion) {
        await obtenerSesion();
        if (!idUsuarioSesion) { alert("No se pudo identificar el usuario de sesión."); return; }
      }
      
      // Usar el total calculado (monto inicial + heredado)
      const montoFinal = parseFloat(montoTotal) || Number(montoInicial);
      
      // Obtener heredado para observación
      const montoHeredado = parseFloat(document.getElementById("montoHeredado")?.value) || 0;
      
      setBtnLoading(btnAperturar, true, "Aperturando...");
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        await api("POST", "/api/aperturas-caja", {
          idCaja: Number(idCaja),
          idUsuario: idUsuarioSesion,
          numeroTurno: numeroTurno,
          montoInicial: montoFinal,
          observacion: montoHeredado > 0 ? `Monto heredado: ${fm(montoHeredado)} | Monto ingresado: ${fm(Number(montoInicial))} | Total: ${fm(montoFinal)}` : `Monto ingresado: ${fm(Number(montoInicial))}`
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

  // Actualizar monto heredado y total al abrir modal o cambiar caja
  async function actualizarMontosApertura() {
    const idCaja = selectCaja ? selectCaja.value : null;
    const inputHeredado = document.getElementById("montoHeredado");
    const inputTotal = document.getElementById("montoTotalApertura");
    const inputInicial = document.getElementById("montoInicial");
    
    if (!idCaja || !inputHeredado || !inputTotal) return;
    
    // Obtener saldo heredado (monto declarado del último cierre)
    const saldoHeredado = await obtenerSaldoCajaAnterior(idCaja);
    inputHeredado.value = saldoHeredado.toFixed(2);
    
    // Calcular total
    const montoInicial = parseFloat(inputInicial.value) || 0;
    const total = montoInicial + saldoHeredado;
    inputTotal.value = total.toFixed(2);
  }

  // Event listeners para recalcular al cambiar valores
  if (inputMonto) {
    inputMonto.addEventListener("input", actualizarMontosApertura);
  }
  if (selectCaja) {
    selectCaja.addEventListener("change", actualizarMontosApertura);
  }

  // Actualizar al mostrar modal
  if (modalAbrir) {
    modalAbrir.addEventListener("show.bs.modal", actualizarMontosApertura);
  }

  // ===== FINALIZAR EL DÍA =====
  if (btnFinalizarDia) {
    btnFinalizarDia.addEventListener("click", async () => {
      // Verificar si ya se finalizó el día hoy
      const hoy = new Date().toISOString().split('T')[0];
      let yaFinalizado = false;
      
      try {
        const respuesta = await api("GET", "/api/cierres-dia/ultimo");
        if (respuesta && respuesta.fecha === hoy) {
          yaFinalizado = true;
        }
      } catch (e) {
        // Fallback a localStorage
        const local = localStorage.getItem("dia_finalizado");
        if (local === hoy) yaFinalizado = true;
      }
      
      if (yaFinalizado) {
        alert("⚠️ El día ya fue finalizado hoy.\nSolo se puede finalizar una vez por día.");
        return;
      }
      
      if (!confirm("¿Está seguro de finalizar el día?\n\nEsto documentará el sobrante de todas las cajas abiertas.\nAl día siguiente NO se heredarán estos montos (se reinician a 0).\nEsta acción no se puede deshacer.")) {
        return;
      }
      
      if (!puede("CAJ_CERRAR")) {
        alert("No tiene permiso para cerrar cajas.");
        return;
      }
      
      setBtnLoading(btnFinalizarDia, true, "Finalizando día...");
      
      try {
        if (!tieneCsrf()) await obtenerSesionRemota();
        
        // Obtener todas las aperturas abiertas
        const todasAperturas = (await api("GET", "/api/aperturas-caja")) || [];
        const abiertas = todasAperturas.filter(a => a.situacion !== "C" && a.situacion !== "0");
        
        if (abiertas.length === 0) {
          alert("No hay cajas abiertas para finalizar.");
          return;
        }
        
        let resumen = `CIERRE DE DÍA - ${new Date().toLocaleDateString()}\n\n`;
        let totalSobrante = 0;
        let totalInicial = 0;
        let totalDeclarado = 0;
        
        const cierresCaja = [];
        
        for (const apertura of abiertas) {
          const nombreCaja = cajas.find(c => c.id === apertura.idCaja)?.nombre || `Caja #${apertura.idCaja}`;
          const montoInicial = Number(apertura.montoInicial || 0);
          // Usar monto declarado si existe, sino el inicial
          const montoDeclarado = apertura.montoDeclarado !== null && apertura.montoDeclarado !== undefined 
            ? Number(apertura.montoDeclarado) 
            : montoInicial;
          
          const sobrante = montoDeclarado - montoInicial;
          
          resumen += `• ${nombreCaja} (${apertura.nombreUsuario}):\n`;
          resumen += `  - Monto inicial: ${fm(montoInicial)}\n`;
          resumen += `  - Monto declarado: ${fm(montoDeclarado)}\n`;
          resumen += `  - Sobrante: ${fm(sobrante)}\n\n`;
          
          totalInicial += montoInicial;
          totalDeclarado += montoDeclarado;
          totalSobrante += sobrante;
          
          cierresCaja.push({
            idApertura: apertura.idAperturaCaja,
            idCaja: apertura.idCaja,
            nombreCaja,
            usuario: apertura.nombreUsuario,
            montoInicial,
            montoDeclarado,
            sobrante
          });
        }
        
        resumen += `================================\n`;
        resumen += `TOTAL INICIAL: ${fm(totalInicial)}\n`;
        resumen += `TOTAL DECLARADO: ${fm(totalDeclarado)}\n`;
        resumen += `TOTAL SOBRANTE DEL DÍA: ${fm(totalSobrante)}`;
        
        // Intentar guardar el cierre de día en el backend
        let cierreGuardado = false;
        try {
          await api("POST", "/api/cierres-dia", {
            fecha: new Date().toISOString().split('T')[0],
            totalInicial,
            totalDeclarado,
            totalSobrante,
            detalle: cierresCaja
          });
          cierreGuardado = true;
        } catch (e) {
          // Si falla el backend, guardar en localStorage como respaldo
          console.warn("No se pudo guardar en backend, guardando localmente:", e);
          const historial = JSON.parse(localStorage.getItem("cierres_dia") || "[]");
          historial.push({
            fecha: new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString(),
            totalInicial,
            totalDeclarado,
            totalSobrante,
            detalle: cierresCaja
          });
          localStorage.setItem("cierres_dia", JSON.stringify(historial));
          cierreGuardado = true;
        }
        
        if (cierreGuardado) {
          // Marcar que el día ha finalizado (para que no herede montos mañana)
          localStorage.setItem("dia_finalizado", new Date().toISOString().split('T')[0]);
          
          alert(resumen + "\n\n✅ Día finalizado correctamente.\nEl sobrante ha sido documentado.\nMañana las cajas iniciarán sin montos heredados.");
        } else {
          alert(resumen + "\n\n⚠️ No se pudo guardar el cierre. Verifique la conexión.");
        }
        
        // IMPORTANTE: NO cerrar las cajas automáticamente
        // Solo documentamos el sobrante. Las cajas siguen abiertas si el usuario quiere seguir operando
        // Pero al día siguiente, obtenerSaldoCajaAnterior retornará 0 por el flag dia_finalizado
        
        await cargarAperturas();
        
      } catch (err) {
        if (!irALoginLocal(err)) alert(err.mensaje || "Error al finalizar el día.");
      } finally {
        setBtnLoading(btnFinalizarDia, false);
      }
    });
  }

  obtenerSesion().then(() => {
    Promise.all([cargarCajas(), cargarAperturas()]);
    // Verificar si hay caja abierta al cargar
    verificarCajaAbierta();
  });
});
