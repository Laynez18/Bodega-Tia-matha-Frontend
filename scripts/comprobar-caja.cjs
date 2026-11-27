// BOD-CAJA-02: navegador real, API simulada según CONTRATO_API.md, sin base de datos.
// Uso: node scripts/comprobar-caja.cjs [chrome-executable]
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const chrome = process.argv[2] || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
if (!fs.existsSync(chrome)) throw new Error("Indique el ejecutable Chrome.");
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "bodega-caja-test-"));
const permitidos = new Set(["assets", "login", "caja", "ventas", "compras", "creditos", "reportes", "inicio"].flatMap(c =>
  fs.readdirSync(path.join(root, c)).filter(f => /\.(html|js|css)$/.test(f)).map(f => `/${c}/${f}`)));
const jornada = "2026-11-27";
let permisos = ["*"], turno = null, saldoCuenta = 50, perderApertura = false, perderCierre = false;
let perderVenta = false, perderCompra = false, perderCobro = false;
let numero = 7, movimientoId = 39;
const historial = [], movimientos = [], pagos = [], solicitudes = [], claves = new Map();
const tipos = [{ id: 1, nombre: "INGRESO", abreviatura: "I", signo: "+" }, { id: 2, nombre: "EGRESO", abreviatura: "E", signo: "-" }];
const conceptos = [{ id: 3, idTipoMovimiento: 1, nombreTipoMovimiento: "INGRESO", nombre: "MONTO INICIAL" }, { id: 4, idTipoMovimiento: 1, nombreTipoMovimiento: "INGRESO", nombre: "OTROS INGRESOS" },
  { id: 6, idTipoMovimiento: 2, nombreTipoMovimiento: "EGRESO", nombre: "OTROS EGRESOS" }];
const metodos = [{ id: 1, nombre: "EFECTIVO", estado: true }, { id: 2, nombre: "YAPE", estado: true }, { id: 7, nombre: "CREDITO / FIADO", estado: true }];
const cuenta = () => ({ id: 5, idCliente: 1, idVenta: 10, montoTotal: 50, saldo: saldoCuenta, situacion: saldoCuenta ? "P" : "C", estado: "1", fEmision: jornada });
function estado(id) {
  return { idCaja: id, nombreCaja: `CAJA ${id}`, estado: id === 2 ? "1" : "0", aperturada: !!turno, primeraAperturaDiaria: !historial.length,
    jornada, apertura: turno, turnosPendientesCajero: turno?.idUsuario === 3 ? [{ idAperturaCaja: turno.idAperturaCaja, idCaja: turno.idCaja, jornada: turno.jornada }] : [] };
}
const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost"), ruta = url.pathname;
  if (!ruta.startsWith("/api/")) {
    if (!permitidos.has(ruta)) { res.writeHead(404).end(); return; }
    res.setHeader("Content-Type", ruta.endsWith(".js") ? "text/javascript" : ruta.endsWith(".css") ? "text/css" : "text/html");
    fs.createReadStream(path.join(root, ruta)).pipe(res); return;
  }
  let texto = ""; for await (const parte of req) texto += parte;
  const cuerpo = texto ? JSON.parse(texto) : null;
  solicitudes.push({ ruta, query: url.searchParams.toString(), metodo: req.method, cuerpo, csrf: req.headers["x-csrf-token"] });
  const responder = (dato, codigo = 200) => { res.writeHead(codigo, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(codigo === 204 ? "" : JSON.stringify(dato)); };
  if (ruta === "/api/auth/me") return responder({ idUsuario: 3, nombreCompleto: "Cajero prueba", permisos, csrfToken: "csrf-caja" });
  if (ruta === "/api/cajas") return responder([{ id: 2, nombre: "CAJA 02", aperturada: turno ? "1" : "0" }, { id: 9, nombre: "INACTIVA", aperturada: "0" }]);
  if (ruta.endsWith("/estado")) return responder(estado(Number(url.searchParams.get("idCaja"))));
  if (ruta.endsWith("/saldo")) {
    const apertura = historial.find(a => a.idAperturaCaja === Number(ruta.split("/")[3]));
    return responder(apertura || { mensaje: "No existe" }, apertura ? 200 : 404);
  }
  if (ruta.endsWith("/resumen-diario")) return responder([{ idCaja: 2, jornada, turnos: historial.length, abiertos: turno ? 1 : 0, ingresosEfectivo: 10, egresosEfectivo: 0, ingresosDigitales: 7, egresosDigitales: 0 }]);
  if (req.method === "POST" && cuerpo?.claveOperacion) {
    const anterior = claves.get(cuerpo.claveOperacion);
    if (anterior) {
      if (anterior.texto !== texto || anterior.ruta !== ruta) return responder({ mensaje: "Clave reutilizada" }, 409);
      return responder(anterior.dato);
    }
  }
  const guardar = dato => { claves.set(cuerpo.claveOperacion, { texto, ruta, dato }); return dato; };
  if (ruta === "/api/aperturas-caja" && req.method === "POST") {
    if (turno) return responder({ mensaje: "Turno activo" }, 409);
    turno = { idAperturaCaja: ++numero, idCaja: 2, nombreCaja: "CAJA 02", idUsuario: 3, idUsuarioCierre: null,
      jornada, fApertura: jornada + "T10:00:00-05:00", fCierre: null, tipoApertura: historial.length ? "RELEVO" : "PRIMERA",
      situacion: "A", estado: "1", montoInicial: cuerpo.montoInicial, ingresos: 0, egresos: 0, saldoEsperado: cuerpo.montoInicial,
      ingresosDigitales: 0, egresosDigitales: 0, montoDeclarado: null, diferencia: null, efectivoConfirmado: cuerpo.efectivoConfirmado, observacion: cuerpo.observacion };
    historial.unshift(turno); guardar(turno);
    if (perderApertura) { perderApertura = false; return responder({ mensaje: "Respuesta ambigua después de confirmar en servidor simulado" }, 503); }
    return responder(turno);
  }
  if (ruta === "/api/aperturas-caja") {
    const pagina = Number(url.searchParams.get("pagina") || 0);
    return responder(pagina ? [] : historial);
  }
  if (/^\/api\/aperturas-caja\/\d+$/.test(ruta) && req.method === "PUT") {
    if (!turno) return responder({ mensaje: "Ya cerrado" }, 409);
    turno.situacion = "C"; turno.montoDeclarado = cuerpo.montoDeclarado;
    turno.diferencia = Number((cuerpo.montoDeclarado - turno.saldoEsperado).toFixed(2)); turno.idUsuarioCierre = 3; turno.fCierre = jornada + "T15:00:00-05:00";
    const resultado = turno; turno = null;
    if (perderCierre) { perderCierre = false; return responder({ mensaje: "Respuesta ambigua después de cerrar en servidor simulado" }, 503); }
    return responder(resultado);
  }
  if (ruta.startsWith("/api/tipos-movimiento-caja")) return responder(ruta === "/api/tipos-movimiento-caja" ? tipos : tipos.find(t => t.id === Number(ruta.split("/").at(-1))));
  if (ruta.startsWith("/api/conceptos-caja")) return responder(ruta === "/api/conceptos-caja" ? conceptos : conceptos.find(t => t.id === Number(ruta.split("/").at(-1))));
  if (ruta.startsWith("/api/metodos-pago")) return responder(ruta === "/api/metodos-pago" ? metodos : metodos.find(t => t.id === Number(ruta.split("/").at(-1))));
  if (ruta === "/api/movimientos-caja" && req.method === "POST") {
    const m = { ...cuerpo, id: ++movimientoId, idUsuario: 3, nombreUsuario: "cajero", nombreTipoMovimiento: tipos.find(t => t.id === cuerpo.idTipoMovimiento).nombre, nombreConcepto: conceptos.find(c => c.id === cuerpo.idConcepto).nombre,
      nombreMetodoPago: cuerpo.idMetodoPago === 1 ? "EFECTIVO" : "YAPE", afectaEfectivo: cuerpo.idMetodoPago === 1,
      idCompra: null, idVenta: null, fMovimiento: jornada + "T11:00:00" };
    delete m.claveOperacion;
    movimientos.unshift(m); return responder(guardar(m), 201);
  }
  if (ruta === "/api/movimientos-caja") {
    if (Number(url.searchParams.get("pagina")) > 0) return responder([]);
    return responder(movimientos);
  }
  if (ruta.startsWith("/api/movimientos-caja/") && req.method === "DELETE") {
    movimientos.splice(movimientos.findIndex(m => m.id === Number(ruta.split("/").at(-1))), 1); return responder(null, 204);
  }
  if (ruta === "/api/clientes") return responder([{ id: 1, nombrePersona: "Cliente prueba", nDocumento: "123" }]);
  if (ruta === "/api/proveedores") return responder([{ id: 1, nombrePersona: "Proveedor prueba", nDocumento: "456", estado: "1" }]);
  if (ruta === "/api/productos") return responder([{ id: 1, nombre: "Arroz", precioVenta: 10, estado: "1" }]);
  if (ruta === "/api/almacenes") return responder([{ id: 1, nombre: "Principal", estado: "1" }]);
  if (ruta === "/api/ventas" && req.method === "POST") {
    const dato = guardar({ id: 10, idCliente: 1, total: 11.8, estado: "1" });
    if (perderVenta) { perderVenta = false; return responder({}); }
    return responder(dato);
  }
  if (ruta === "/api/compras" && req.method === "POST") {
    const dato = guardar({ id: 11, total: 11.8, documento: cuerpo.documento, estado: "1" });
    if (perderCompra) { perderCompra = false; return responder({ mensaje: "Respuesta ambigua" }, 503); }
    return responder(dato);
  }
  if (ruta === "/api/cuentas-cobrar") return responder({ content: [cuenta()] });
  if (ruta === "/api/cuentas-cobrar/5") return responder(cuenta());
  if (ruta.endsWith("/pagos") && req.method === "POST") {
    saldoCuenta -= cuerpo.monto;
    const pago = { id: pagos.length + 1, monto: cuerpo.monto, fPago: jornada, documento: cuerpo.documento, estado: "1" };
    pagos.push(pago); guardar(pago);
    if (perderCobro) { perderCobro = false; return responder({ mensaje: "Respuesta ambigua" }, 503); }
    return responder(pago);
  }
  if (ruta.endsWith("/pagos")) return responder({ content: pagos });
  responder([]);
});

async function probar() {
  await new Promise(r => servidor.listen(0, "127.0.0.1", r));
  const navegador = spawn(chrome, ["--headless=new", "--no-first-run", "--no-default-browser-check", `--user-data-dir=${perfil}`, "--remote-debugging-pipe", "about:blank"],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  let secuencia = 0, buffer = "";
  const pendientes = new Map();
  navegador.stdio[4].on("data", datos => {
    buffer += datos; let fin;
    while ((fin = buffer.indexOf("\0")) !== -1) {
      const m = JSON.parse(buffer.slice(0, fin)); buffer = buffer.slice(fin + 1);
      const p = pendientes.get(m.id); if (p) { pendientes.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
    }
  });
  const enviar = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++secuencia; pendientes.set(id, { resolve, reject });
    navegador.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
  const limite = setTimeout(() => { navegador.kill(); servidor.close(); process.exitCode = 1; console.error("Tiempo agotado."); }, 120000);
  try {
    const { targetId } = await enviar("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await enviar("Target.attachToTarget", { targetId, flatten: true });
    const evaluar = async expression => {
      const r = await enviar("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value;
    };
    const esperar = async expression => {
      for (let i = 0; i < 200; i++) {
        try { if (await evaluar(expression)) return; } catch {}
        await new Promise(r => setTimeout(r, 50));
      }
      throw new Error("No se cumplió: " + expression + "\n" + await evaluar('document.body.innerText.slice(-2500)'));
    };
    const ir = async ruta => {
      await enviar("Page.navigate", { url: `http://127.0.0.1:${servidor.address().port}${ruta}` }, sessionId);
      await esperar(`location.pathname === "${ruta.split("#")[0]}" && document.documentElement.hasAttribute("data-sesion-lista")`);
    };
    const click = id => evaluar(`document.getElementById("${id}").click()`);
    const valor = (id, value) => evaluar(`document.getElementById("${id}").value = ${JSON.stringify(value)}; document.getElementById("${id}").dispatchEvent(new Event("input", {bubbles:true})); document.getElementById("${id}").dispatchEvent(new Event("change", {bubbles:true}))`);
    const confirmar = async () => {
      await esperar('!!document.querySelector(".ui-confirmacion")');
      await evaluar('document.querySelector(".ui-confirmacion .btn-primary, .ui-confirmacion .btn-danger").click()');
    };
    const ok = mensaje => console.log("OK: " + mensaje);
    const posts = ruta => solicitudes.filter(s => s.ruta === ruta && s.metodo === "POST");
    await ir("/caja/caja.html");
    await esperar('document.getElementById("caja-estado").textContent.includes("sin turno")');
    assert.equal(await evaluar('document.getElementById("caja-fisica").options.length'), 1);
    assert.equal(await evaluar('!!document.getElementById("btnFinalizarDia")'), false);
    ok("Tres pestañas, cajas activas por estado real, sin finalización ni datos simulados");
    await valor("apertura-monto", "0");
    await click("apertura-guardar");
    await esperar('document.querySelector("#form-apertura [data-ui-feedback]") || document.querySelector("#form-apertura .invalid-feedback")');
    assert.equal(posts("/api/aperturas-caja").length, 0);
    await evaluar('document.getElementById("apertura-confirmado").checked = true');
    perderApertura = true;
    await click("apertura-guardar"); await confirmar();
    await esperar('document.getElementById("apertura-guardar").textContent.includes("Reintentar")');
    const primero = posts("/api/aperturas-caja")[0].cuerpo;
    assert.equal(primero.montoInicial, 0); assert.equal(primero.efectivoConfirmado, true);
    assert.match(primero.claveOperacion, /^[0-9a-f-]{36}$/);
    assert.equal("numeroTurno" in primero, false);
    await click("apertura-guardar");
    await esperar('document.getElementById("caja-resultado").textContent.includes("PRIMERA") && !document.getElementById("apertura-guardar").hasAttribute("aria-busy")');
    assert.deepEqual(posts("/api/aperturas-caja")[1].cuerpo, primero);
    assert.equal(historial.length, 1);
    ok("Confirmación de cero y reintento con UUID/payload idénticos tras respuesta perdida");
    await valor("cierre-monto", "0");
    perderCierre = true;
    await click("cierre-guardar"); await confirmar();
    await esperar('document.getElementById("cierre-guardar").textContent.includes("reintentar")');
    await click("cierre-guardar");
    await esperar('document.querySelectorAll("#caja-resultado dd")[4]?.textContent === "C" && !document.getElementById("cierre-guardar").hasAttribute("aria-busy") && document.getElementById("cierre-guardar").textContent.includes("Cerrar")');
    assert.equal(solicitudes.filter(s => s.metodo === "PUT").length, 1);
    assert.equal(solicitudes.find(s => s.metodo === "PUT").ruta, "/api/aperturas-caja/8");
    ok("Cierre cero por ID de apertura; consulta definitiva sin duplicar PUT tras ambigüedad");
    await esperar('document.getElementById("apertura-tipo").textContent.includes("Relevo") && !document.getElementById("apertura-guardar").disabled');
    await valor("apertura-monto", "17"); await evaluar('document.getElementById("apertura-confirmado").checked = true');
    await click("apertura-guardar"); await confirmar();
    await esperar('document.getElementById("caja-resultado").textContent.includes("RELEVO")');
    assert.equal(turno.montoInicial, 17);
    assert.notEqual(posts("/api/aperturas-caja").at(-1).cuerpo.claveOperacion, primero.claveOperacion);
    ok("Relevo explícito sin herencia, nueva intención con nuevo UUID");
    await evaluar('document.querySelector(\'[data-bs-target="#pane-movimientos"]\').click()');
    await esperar('document.getElementById("manual-tipo").options.length > 1');
    await valor("manual-tipo", "1");
    assert.equal(await evaluar('[...document.getElementById("manual-concepto").options].some(o=>o.value==="3")'), false);
    await valor("manual-concepto", "4"); await valor("manual-metodo", "2"); await valor("manual-monto", "7");
    await click("manual-guardar"); await confirmar();
    await esperar('document.getElementById("mov-lista").textContent.includes("YAPE")');
    const manual = posts("/api/movimientos-caja")[0].cuerpo;
    assert.equal(manual.idAperturaCaja, turno.idAperturaCaja);
    assert.equal("afectaEfectivo" in manual, false);
    await evaluar('document.querySelector("#mov-lista button").click()'); await confirmar();
    await esperar('document.querySelector("#mov-lista .ui-estado")');
    await valor("manual-tipo", "2"); await valor("manual-concepto", "6"); await valor("manual-metodo", "1"); await valor("manual-monto", "3");
    await click("manual-guardar"); await confirmar();
    await esperar('document.getElementById("mov-lista").textContent.includes("EGRESO")');
    assert.equal(posts("/api/movimientos-caja").at(-1).cuerpo.idMetodoPago, 1);
    await evaluar('document.querySelector("#mov-lista button").click()'); await confirmar();
    await esperar('document.querySelector("#mov-lista .ui-estado")');
    ok("Ingreso digital y egreso efectivo con catálogos compatibles y anulación manual controlada");
    movimientos.push({ id: 1, idAperturaCaja: 1, idUsuario: 3, idTipoMovimiento: 1, idConcepto: 4, idMetodoPago: 1, afectaEfectivo: true, nombreConcepto: "Histórico", nombreTipoMovimiento: "INGRESO", nombreMetodoPago: "EFECTIVO", monto: 10 });
    movimientos.push({ id: 2, idAperturaCaja: turno.idAperturaCaja, idUsuario: 3, idVenta: 12, idTipoMovimiento: 1, idConcepto: 4, afectaEfectivo: true, nombreConcepto: "Venta", monto: 5 });
    await evaluar('document.getElementById("filtro-movimientos").requestSubmit()');
    await esperar('document.querySelectorAll("#mov-lista tbody tr").length === 2');
    assert.equal(await evaluar('document.querySelectorAll("#mov-lista button").length'), 0);
    await click("mov-siguiente");
    await esperar('document.querySelector("#mov-lista .ui-estado")');
    assert.ok(solicitudes.some(s => s.ruta === "/api/movimientos-caja" && s.query.includes("pagina=1")));
    ok("Paginación real y sin edición/anulación de automáticos o históricos");
    await evaluar('document.querySelector(\'[data-bs-target="#pane-historial"]\').click()');
    await esperar('!!document.querySelector("#hist-lista button")');
    await evaluar('document.querySelector("#hist-lista button").click()');
    await esperar('document.querySelector("#hist-detalle dl")');
    await evaluar('document.getElementById("filtro-resumen").requestSubmit()');
    await esperar('document.getElementById("hist-resumen").textContent.includes("S/ 10.00")');
    assert.match(await evaluar('document.getElementById("hist-resumen").textContent'), /S\/ 10.00/);
    ok("Historial, detalle y resumen diario del servidor, sin sumar fondos de relevos");
    const ajeno = turno;
    ajeno.idUsuario = 4;
    await evaluar('document.querySelector(\'[data-bs-target="#pane-apertura"]\').click()');
    await click("caja-actualizar");
    await esperar('document.getElementById("cierre-id").value === "' + ajeno.idAperturaCaja + '"');
    await valor("cierre-monto", "0"); await click("cierre-guardar"); await confirmar();
    await esperar('document.getElementById("caja-resultado").textContent.includes("S/ -17.00")');
    assert.equal(turno, null);
    ok("CAJ_CERRAR permite turno ajeno y muestra diferencia definitiva devuelta");
    // Abrir fixture propia vigente para verificar integraciones comerciales.
    turno = { ...ajeno, idAperturaCaja: ++numero, idUsuario: 3, situacion: "A", fCierre: null, montoDeclarado: null, diferencia: null };
    historial.unshift(turno);
    await ir("/ventas/ventas.html");
    await esperar('document.getElementById("venta-modal-metodo-pago").options.length > 1');
    const prepararVenta = async credito => {
      await evaluar('bootstrap.Modal.getOrCreateInstance(document.getElementById("modalNuevaVenta")).show()');
      await esperar('document.getElementById("modalNuevaVenta").classList.contains("show")');
      await valor("venta-modal-cliente-id", "1"); await valor("venta-modal-producto-id", "1"); await valor("venta-modal-cantidad", "1");
      await click("venta-modal-agregar-producto"); await valor("venta-modal-metodo-pago", credito ? "7" : "1");
      if (credito) await evaluar('document.getElementById("venta-es-credito").checked = true; document.getElementById("venta-es-credito").dispatchEvent(new Event("change"))');
    };
    await prepararVenta(false); await valor("venta-efectivo-recibido", "20");
    assert.match(await evaluar('document.getElementById("venta-vuelto").textContent'), /8.20/);
    perderVenta = true;
    await click("venta-modal-guardar");
    await esperar('document.getElementById("venta-modal-guardar").textContent.includes("Reintentar") && !document.getElementById("venta-modal-guardar").disabled');
    assert.match(await evaluar('document.getElementById("venta-modal-alerta").textContent'), /incompleta/);
    assert.equal(await evaluar('document.getElementById("venta-modal-metodo-pago").disabled'), true);
    await evaluar('document.getElementById("venta-modal-guardar").click(); document.getElementById("venta-modal-guardar").click()');
    await esperar('document.getElementById("modalNuevaVenta").style.display === "none"');
    assert.deepEqual(posts("/api/ventas")[0].cuerpo, posts("/api/ventas")[1].cuerpo);
    assert.equal(posts("/api/ventas").length, 2);
    assert.equal(posts("/api/ventas").at(-1).cuerpo.montoPagado, 11.8);
    assert.equal("idAperturaCaja" in posts("/api/ventas").at(-1).cuerpo, false);
    await prepararVenta(true); await valor("venta-pago-parcial", "0"); await click("venta-modal-guardar");
    await esperar('document.getElementById("modalNuevaVenta").style.display === "none"');
    assert.equal(posts("/api/ventas").at(-1).cuerpo.esCredito, true);
    assert.equal(posts("/api/ventas").at(-1).cuerpo.montoPagado, 0);
    await prepararVenta(true); await valor("venta-modal-metodo-pago", "2"); await valor("venta-pago-parcial", "3");
    await click("venta-modal-guardar"); await esperar('document.getElementById("modalNuevaVenta").style.display === "none"');
    assert.equal(posts("/api/ventas").at(-1).cuerpo.montoPagado, 3);
    ok("Ventas contado/crédito con turno propio, UUID y neto sin efectivo bruto/vuelto");
    ok("Venta con pago parcial y reintento inmutable sin doble envío");
    await ir("/compras/compras.html");
    await esperar('document.getElementById("compra-almacen").options.length > 1');
    const prepararCompra = async fondos => {
      await evaluar('bootstrap.Modal.getOrCreateInstance(document.getElementById("modalNuevaCompra")).show()');
      await esperar('document.getElementById("modalNuevaCompra").classList.contains("show")');
      await valor("compra-modal-proveedor-id", "1"); await valor("compra-modal-producto-id", "1");
      await valor("compra-modal-cantidad", "1"); await valor("compra-modal-costo", "10");
      await click("compra-modal-agregar-producto"); await valor("compra-almacen", "1"); await valor("compra-modal-numero-documento", "F001");
      if (fondos) {
        await evaluar('document.getElementById("compra-pagar-caja").checked = true; document.getElementById("compra-pagar-caja").dispatchEvent(new Event("change"))');
        await valor("compra-modal-metodo-pago", "1"); await valor("compra-monto-pagado", "5");
      }
    };
    await prepararCompra(false); perderCompra = true; await click("compra-modal-guardar");
    await esperar('document.getElementById("compra-modal-guardar").textContent.includes("Reintentar") && !document.getElementById("compra-modal-guardar").disabled');
    await click("compra-modal-guardar");
    await esperar('document.getElementById("modalNuevaCompra").style.display === "none"');
    assert.deepEqual(posts("/api/compras")[0].cuerpo, posts("/api/compras")[1].cuerpo);
    const externa = posts("/api/compras").at(-1).cuerpo;
    assert.equal(externa.pagarConCaja, false); assert.equal("idMetodoPago" in externa, false); assert.equal("montoPagado" in externa, false); assert.equal(externa.idAlmacen, 1);
    await prepararCompra(true); await click("compra-modal-guardar");
    await esperar('document.getElementById("modalNuevaCompra").style.display === "none"');
    assert.equal(posts("/api/compras").at(-1).cuerpo.montoPagado, 5);
    ok("Compra externa sin afectar Caja y compra con fondos explícitos, método e importe");
    await ir("/creditos/creditos.html");
    await esperar('document.querySelector("#pane-ctas [data-cobrar]")');
    await evaluar('void window.abrirCobro(5,50,"Cliente prueba")');
    await esperar('document.getElementById("modalRegistrarCobro").classList.contains("show")');
    await valor("cobro-metodo-pago", "2"); await valor("cobro-monto", "51"); await click("cobro-guardar");
    await esperar('document.getElementById("cobro-alerta").textContent.includes("supera")');
    assert.equal(posts("/api/cuentas-cobrar/5/pagos").length, 0);
    await valor("cobro-monto", "10"); perderCobro = true; await click("cobro-guardar");
    await esperar('document.getElementById("cobro-guardar").textContent.includes("Reintentar") && !document.getElementById("cobro-guardar").disabled');
    await click("cobro-guardar");
    await esperar('document.getElementById("modalRegistrarCobro").style.display === "none"');
    assert.equal(saldoCuenta, 40);
    const cobro = posts("/api/cuentas-cobrar/5/pagos")[0].cuerpo;
    assert.deepEqual(cobro, posts("/api/cuentas-cobrar/5/pagos")[1].cuerpo);
    assert.equal("idUsuario" in cobro, false); assert.equal("idAperturaCaja" in cobro, false); assert.match(cobro.claveOperacion, /^[0-9a-f-]{36}$/);
    ok("Cobro valida saldo fresco, sin usuario/apertura arbitrarios y actualiza tras confirmar");
    ok("Compras y cobros conservan UUID/payload en reintentos ambiguos, sin duplicar cobro");
    turno.jornada = "2026-11-26";
    await ir("/caja/caja.html");
    await esperar('document.getElementById("caja-pendientes").textContent.includes("anterior")');
    assert.equal(await evaluar('document.getElementById("apertura-guardar").disabled'), true);
    ok("Turno de jornada anterior visible y bloquea nueva apertura");
    permisos = ["CAJ_APERTURAR"];
    await ir("/caja/caja.html");
    await esperar('document.getElementById("form-cierre").hidden');
    assert.equal(await evaluar('document.querySelector(\'[data-bs-target="#pane-movimientos"]\').hidden'), true);
    ok("Permisos de lectura, cierre y movimientos separados");
    assert.equal(solicitudes.some(s => s.ruta.includes("cierres-dia")), false);
    assert.equal(solicitudes.filter(s => s.metodo === "POST").every(s => s.csrf === "csrf-caja"), true);
    ok("Sin endpoints obsoletos; cookies/CSRF y UUID presentes en escrituras financieras");
    await enviar("Network.enable", {}, sessionId);
    await enviar("Network.setBlockedURLs", { urls: ["*/api/prueba-reintento"] }, sessionId);
    assert.equal(await evaluar(`(async () => {
      const {crearOperacion} = await import("/assets/operacion-financiera.js");
      const form = document.createElement("form"), input = document.createElement("input"), boton = document.createElement("button");
      form.append(input,boton); document.body.append(form);
      window.pruebaOperacion = crearOperacion(form,boton);
      try { await pruebaOperacion.enviar("POST","/api/prueba-reintento",{monto:1}); } catch(e) { return e.status; }
    })()`), 0);
    const intencionRed = await evaluar('JSON.stringify(pruebaOperacion.pendiente.cuerpo)');
    await enviar("Network.setBlockedURLs", { urls: [] }, sessionId);
    await evaluar('pruebaOperacion.enviar("POST","/api/prueba-reintento",{monto:999})');
    assert.equal(JSON.stringify(posts("/api/prueba-reintento")[0].cuerpo), intencionRed);
    ok("Error real de conexión conserva UUID y payload aunque el llamador intente cambiarlos");
    permisos = ["*"];
    await evaluar('window.navegacionPersistente.navegarA("/compras/compras.html")');
    await esperar('location.pathname === "/compras/compras.html" && document.documentElement.hasAttribute("data-sesion-lista")');
    turno.montoInicial = 99;
    await evaluar("history.back()");
    await esperar('location.pathname === "/caja/caja.html" && document.documentElement.hasAttribute("data-sesion-lista") && document.getElementById("caja-estado").textContent.includes("S/ 99.00")');
    await evaluar('document.dispatchEvent(new Event("DOMContentLoaded")); document.dispatchEvent(new Event("DOMContentLoaded"))');
    assert.equal(await evaluar('document.querySelectorAll("#form-apertura").length'), 1);
    ok("Salida/retorno de Caja con estado fresco e inicialización idempotente");
    await enviar("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true }, sessionId);
    for (const tema of ["claro", "oscuro"]) {
      assert.equal(await evaluar(`document.documentElement.dataset.theme="${tema}"; document.documentElement.scrollWidth <= innerWidth`), true);
    }
    ok("Caja sin desborde a 375 px, temas claro y oscuro");
    await ir("/reportes/reportes.html#pane-caja");
    await esperar('document.querySelectorAll("#tbody-caja tr").length >= 3');
    assert.equal(await evaluar('document.querySelector("#pane-caja").textContent.includes("heredado")'), false);
    assert.equal(solicitudes.some(s => s.ruta.includes("cierres-dia")), false);
    ok("Reportes usa detalles paginados del servidor, sin cierre diario ni herencia");
  } finally {
    clearTimeout(limite); navegador.kill(); servidor.close();
    navegador.once("exit", () => fs.rm(perfil, { recursive: true, force: true, maxRetries: 5 }, () => {}));
  }
}
probar().catch(error => { console.error(error); servidor.close(); process.exitCode = 1; });
