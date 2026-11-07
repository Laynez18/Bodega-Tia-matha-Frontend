// ============================================================
// NOTIFICACIÓN GLOBAL DE CAJA ABIERTA
// Se incluye en TODAS las páginas para mostrar si hay caja activa
// ============================================================

import { api, obtenerSesion } from "../login/login.js";

let notificacionInyectada = false;
let cajaActivaGlobal = null;

// Crear e inyectar el elemento de notificación en el DOM
function inyectarNotificacion() {
  if (notificacionInyectada) return;
  
  const main = document.querySelector("main.flex-grow-1") || document.querySelector("main") || document.body;
  if (!main) return;
  
  // Verificar si ya existe
  if (document.getElementById("notificacionCajaGlobal")) return;
  
  const notificacion = document.createElement("div");
  notificacion.id = "notificacionCajaGlobal";
  notificacion.className = "alert alert-info d-flex justify-content-between align-items-center mb-3 d-none";
  notificacion.setAttribute("role", "alert");
  notificacion.style.cssText = "border-left: 4px solid #0d6efd; font-size: 0.875rem; position: sticky; top: 0; z-index: 1020;";
  notificacion.innerHTML = `
    <div id="notificacionCajaGlobalTexto" class="mb-0 fw-semibold"></div>
    <button type="button" id="btnCerrarNotificacionCajaGlobal" class="btn-close" aria-label="Cerrar notificación" style="flex-shrink: 0;"></button>
  `;
  
  // Insertar al principio del main
  if (main.firstChild) {
    main.insertBefore(notificacion, main.firstChild);
  } else {
    main.appendChild(notificacion);
  }
  
  notificacionInyectada = true;
  
  // Event listener para cerrar
  const btnCerrar = document.getElementById("btnCerrarNotificacionCajaGlobal");
  if (btnCerrar) {
    btnCerrar.addEventListener("click", () => {
      ocultarNotificacionGlobal();
    });
  }
}

function mostrarNotificacionGlobal(apertura, cajas) {
  inyectarNotificacion();
  
  const notificacion = document.getElementById("notificacionCajaGlobal");
  const texto = document.getElementById("notificacionCajaGlobalTexto");
  
  if (!notificacion || !texto) return;
  
  const nombreCaja = cajas?.find(c => c.id === apertura.idCaja)?.nombre || `Caja #${apertura.idCaja}`;
  texto.textContent = `📦 Caja activa: ${nombreCaja} (Turno: ${apertura.numeroTurno || apertura.idAperturaCaja || apertura.id}) — Usuario: ${apertura.nombreUsuario || "—"}`;
  notificacion.classList.remove("d-none");
  notificacion.classList.add("show");
  
  cajaActivaGlobal = apertura;
}

function ocultarNotificacionGlobal() {
  const notificacion = document.getElementById("notificacionCajaGlobal");
  if (!notificacion) return;
  notificacion.classList.remove("show");
  notificacion.classList.add("d-none");
  cajaActivaGlobal = null;
}

// Función principal: verificar y mostrar si hay caja abierta
export async function verificarYMostrarCajaActiva() {
  try {
    // Obtener sesión para permisos
    const sesion = await obtenerSesion();
    const idUsuario = sesion.idUsuario;
    
    // Obtener cajas y aperturas
    const [cajas, aperturas] = await Promise.all([
      api("GET", "/api/cajas").catch(() => []),
      api("GET", "/api/aperturas-caja").catch(() => [])
    ]);
    
    const abierta = (aperturas || []).find(a => a.situacion !== "C" && a.situacion !== "0");
    
    if (abierta) {
      mostrarNotificacionGlobal(abierta, cajas);
    } else {
      ocultarNotificacionGlobal();
    }
    
    return abierta;
  } catch (e) {
    console.warn("No se pudo verificar caja activa:", e);
    ocultarNotificacionGlobal();
    return null;
  }
}

// Exportar para uso manual si se necesita
export { mostrarNotificacionGlobal, ocultarNotificacionGlobal, cajaActivaGlobal };

// Auto-ejecutar al cargar (si se importa como módulo)
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", verificarYMostrarCajaActiva);
} else {
  verificarYMostrarCajaActiva();
}