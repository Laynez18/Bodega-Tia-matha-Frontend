import { api, obtenerSesion } from "../login/login.js";

let graficoVentas = null;
let chartRango = 7;

const rangoSelect = document.getElementById("grafico-rango");

async function obtenerFechas() {
  const fin = new Date();
  const inicio = new Date();
  inicio.setDate(fin.getDate() - (chartRango - 1));
  const fmt = d => d.toISOString().split("T")[0];
  return { inicio: fmt(inicio), fin: fmt(fin) };
}

async function cargarKPIs() {
  try {
    const hoy = new Date().toISOString().split("T")[0];
    const [ventasHoyResp, productosResp, ventasResp] = await Promise.all([
      api("GET", `/api/reportes/ventas/resumen?fechaInicio=${hoy}&fechaFin=${hoy}`),
      api("GET", "/api/productos"),
      api("GET", "/api/ventas")
    ]);

    const ventasHoy = ventasHoyResp || {};
    const elVentasHoy = document.getElementById("kpi-ventas-hoy");
    const elVentasCambio = document.getElementById("kpi-ventas-hoy-cambio");
    if (elVentasHoy) elVentasHoy.textContent = "S/ " + (ventasHoy.montoTotal || 0).toFixed(2);
    if (elVentasCambio) elVentasCambio.innerHTML =
      '<i class="bi bi-arrow-up"></i> <span>' + (ventasHoy.totalVentas || 0) + " venta(s) hoy</span>";

    const productos = productosResp || [];
    const totalStock = productos.reduce((s, p) => s + (p.stock || 0), 0);
    const bajoStock = productos.filter(p => (p.stock || 0) <= (p.stockMinimo || 0)).length;
    const elStock = document.getElementById("kpi-productos-stock");
    const elStockCambio = document.getElementById("kpi-productos-cambio");
    if (elStock) elStock.textContent = totalStock;
    if (elStockCambio) elStockCambio.innerHTML =
      '<i class="bi bi-exclamation-triangle"></i> <span>' + bajoStock + " por reponer</span>";

    const ventas = ventasResp || [];
    const creditosPendientes = ventas.filter(v => (v.saldo || 0) > 0);
    const saldoTotal = creditosPendientes.reduce((s, c) => s + Number(c.saldo || 0), 0);
    const elCreditos = document.getElementById("kpi-creditos");
    const elCreditosCambio = document.getElementById("kpi-creditos-cambio");
    if (elCreditos) elCreditos.textContent = "S/ " + saldoTotal.toFixed(2);
    if (elCreditosCambio) elCreditosCambio.innerHTML =
      '<i class="bi bi-person-circle"></i> <span>' + creditosPendientes.length + " cliente(s)</span>";
  } catch (err) {
    console.error("Error cargando KPIs:", err);
  }
}

async function cargarGrafico() {
  try {
    const { inicio, fin } = await obtenerFechas();
    const ventasPorDia = (await api("GET", `/api/reportes/ventas/por-dia?fechaInicio=${inicio}&fechaFin=${fin}`)) || [];

    const datosPorFecha = {};
    ventasPorDia.forEach(v => {
      const fecha = v.fecha;
      if (!datosPorFecha[fecha]) datosPorFecha[fecha] = { cantidad: 0, monto: 0 };
      datosPorFecha[fecha].cantidad += v.cantidad || 0;
      datosPorFecha[fecha].monto += Number(v.monto || 0);
    });

    const fechas = [];
    const montos = [];
    const cantidades = [];
    const dInicio = new Date(inicio);
    const dFin = new Date(fin);
    for (let d = new Date(dInicio); d <= dFin; d.setDate(d.getDate() + 1)) {
      const clave = d.toISOString().split("T")[0];
      fechas.push(clave);
      montos.push(datosPorFecha[clave] ? datosPorFecha[clave].monto : 0);
      cantidades.push(datosPorFecha[clave] ? datosPorFecha[clave].cantidad : 0);
    }

    const ctx = document.getElementById("graficoVentas").getContext("2d");
    if (graficoVentas) {
      graficoVentas.destroy();
    }

    graficoVentas = new Chart(ctx, {
      type: "bar",
      data: {
        labels: fechas,
        datasets: [{
          label: "Ventas (S/)",
          data: montos,
          backgroundColor: getComputedStyle(document.documentElement).getPropertyValue("--color-chart-1").trim(),
          borderColor: getComputedStyle(document.documentElement).getPropertyValue("--color-chart-1").trim(),
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: getComputedStyle(document.documentElement).getPropertyValue("--color-text-secondary").trim(), callback: v => "S/ " + v },
            grid: { color: getComputedStyle(document.documentElement).getPropertyValue("--color-chart-grid").trim() }
          },
          x: {
            ticks: { color: getComputedStyle(document.documentElement).getPropertyValue("--color-text-secondary").trim(), maxRotation: 45, minRotation: 45 },
            grid: { display: false }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => "S/ " + ctx.parsed.y.toFixed(2) } }
        }
      }
    });
  } catch (err) {
    console.error("Error cargando gráfico:", err);
  }
}

// Solo presentación: al sincronizar tema desde el marco no se consulta la API.
new MutationObserver(() => {
  if (!graficoVentas) return;
  const css = getComputedStyle(document.documentElement);
  graficoVentas.data.datasets[0].backgroundColor = css.getPropertyValue("--color-chart-1").trim();
  graficoVentas.data.datasets[0].borderColor = css.getPropertyValue("--color-chart-1").trim();
  for (const eje of ["x", "y"]) graficoVentas.options.scales[eje].ticks.color = css.getPropertyValue("--color-text-secondary").trim();
  graficoVentas.options.scales.y.grid.color = css.getPropertyValue("--color-chart-grid").trim();
  graficoVentas.update("none");
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

async function cargarProductosTop() {
  try {
    const productos = (await api("GET", "/api/productos")) || [];
    const top = productos
      .sort((a, b) => (b.stock || 0) - (a.stock || 0))
      .slice(0, 5);

    const lista = document.getElementById("lista-productos-top");
    if (!lista) return;
    lista.innerHTML = "";

    if (!top.length) {
      lista.innerHTML = '<li class="list-group-item text-center text-muted">Sin productos</li>';
      return;
    }

    top.forEach((p, i) => {
      const li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between align-items-center py-2";
      li.innerHTML =
        "<div>" +
        "<div>" + (p.nombre || "") + "</div>" +
        "<small class='text-muted'>" + (p.codigo || "") + "</small>" +
        "</div>" +
        "<span class='badge " + (i === 0 ? "badge-rojo" : "badge-gris") + " rounded-pill'>" + (p.stock || 0) + "</span>";
      lista.appendChild(li);
    });
  } catch (err) {
    console.error("Error cargando productos top:", err);
  }
}

(async function() {
  try {
    // Cargar sesión UNA sola vez (compartida con sidebar)
    await obtenerSesion();

    if (rangoSelect) {
      rangoSelect.addEventListener("change", e => {
        chartRango = parseInt(e.target.value) || 7;
        cargarGrafico();
      });
    }

    // Cargar datos en PARALELO (no secuencial)
    await Promise.all([
      cargarKPIs(),
      cargarGrafico(),
      cargarProductosTop()
    ]);
  } catch (err) {
    if (err.status === 401) {
      window.location.href = "../login/login.html";
    } else {
      console.error("Error inicializando dashboard:", err);
    }
  }
})();
