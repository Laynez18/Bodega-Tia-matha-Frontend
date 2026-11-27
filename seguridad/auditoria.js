import { api, tieneCsrf, obtenerSesion as obtenerSesionRemota } from "../login/login.js";
import { mostrarSkeletonTabla } from "../assets/componentes-ui.js";

const tbody = document.getElementById("tbody-auditoria");
const selUsuario = document.getElementById("auditoriaUsuario");
const selModulo = document.getElementById("auditoriaModulo");
const inputDesde = document.getElementById("auditoriaDesde");
const inputHasta = document.getElementById("auditoriaHasta");

let registros = [];

function irALogin(err) {
  if (err.status === 401) {
    window.location.href = "../login/login.html";
    return true;
  }
  return false;
}

function celda(texto) {
  const td = document.createElement("td");
  td.textContent = texto === null || texto === undefined ? "-" : texto;
  return td;
}

function filaRegistro(r) {
  const tr = document.createElement("tr");
  tr.appendChild(celda(r.fEvento || r.fec_cre || ""));
  tr.appendChild(celda(r.usuario || r.logeo || "-"));
  tr.appendChild(celda(r.modulo || r.nTabla || "-"));
  tr.appendChild(celda(r.accion || r.action || "-"));
  tr.appendChild(celda(r.detalle || (r.valorAnterior !== null || r.valorNuevo !== null ? (r.valorAnterior || "") + " -> " + (r.valorNuevo || "") : "-")));
  tr.appendChild(celda((r.ip || "") + (r.terminal ? " / " + r.terminal : "")));
  return tr;
}

function filaVacia() {
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = 7;
  td.className = "text-center text-muted py-4";
  td.innerHTML = '<i class="bi bi-journal-text fs-3 me-1"></i> Sin registros de auditoría.';
  tr.appendChild(td);
  return tr;
}

function pintar(lista) {
  tbody.replaceChildren(...(lista.length ? lista.map(filaRegistro) : [filaVacia()]));
}

async function cargar() {
  const retirarSkeleton = mostrarSkeletonTabla(tbody);
  try {
    registros = (await api("GET", "/api/auditoria")) || [];
    aplicarFiltros();
  } catch (err) {
    if (!irALogin(err)) {
      tbody.replaceChildren([
        (() => {
          const tr = document.createElement("tr");
          const td = document.createElement("td");
          td.colSpan = 7;
          td.className = "text-center text-danger py-4";
          td.textContent = "No se pudo cargar la auditoría: " + (err.mensaje || "Endpoint no disponible.");
          tr.appendChild(td);
          return tr;
        })(),
      ]);
    }
  } finally {
    retirarSkeleton();
  }
}

function aplicarFiltros() {
  const u = selUsuario.value.toLowerCase();
  const m = selModulo.value.toLowerCase();
  const d = inputDesde.value;
  const h = inputHasta.value;

  const filtrados = registros.filter((r) => {
    const nom = String(r.usuario || r.logeo || "").toLowerCase();
    const mod = String(r.modulo || r.nTabla || "").toLowerCase();
    const fecha = String(r.fEvento || r.fec_cre || "").slice(0, 10);

    const coincideUsuario = !u || nom.includes(u);
    const coincideModulo = !m || mod.includes(m);
    const coincideDesde = !d || fecha >= d;
    const coincideHasta = !h || fecha <= h;

    return coincideUsuario && coincideModulo && coincideDesde && coincideHasta;
  });

  pintar(filtrados);
}

async function llenarFiltros() {
  try {
    const usuarios = (await api("GET", "/api/usuarios")) || [];
    const nombres = new Set();
    usuarios.forEach((us) => {
      const log = us.logeo || us.usuario || "";
      if (log) nombres.add(log);
    });
    selUsuario.querySelectorAll('option:not([value=""])').forEach((o) => o.remove());
    [...nombres].sort().forEach((n) => {
      const o = document.createElement("option");
      o.value = n;
      o.textContent = n;
      selUsuario.appendChild(o);
    });
  } catch (e) {}
}

selUsuario.addEventListener("change", aplicarFiltros);
selModulo.addEventListener("change", aplicarFiltros);
inputDesde.addEventListener("change", aplicarFiltros);
inputHasta.addEventListener("change", aplicarFiltros);

obtenerSesionRemota().then(() => {
  llenarFiltros();
  cargar();
}).catch((err) => {
  if (err.status === 401 || err.status === 0) {
    window.location.href = "../login/login.html";
  } else {
    cargar();
  }
});
