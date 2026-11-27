// Prueba real de DOM sin dependencias. Requiere Chrome instalado.
// Uso: node scripts/comprobar-ui.cjs [ruta-a-chrome]
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const chrome = process.argv[2] || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
if (!fs.existsSync(chrome)) throw new Error("Indique la ruta del ejecutable de Chrome como argumento.");
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "bodega-ui-test-"));
// Lista cerrada: nunca publica .env, SQL ni archivos del repositorio arbitrarios.
const permitidos = new Set([
  "/ui/componentes.html", "/assets/fonts.css", "/assets/themes.css", "/assets/global.css",
  "/assets/componentes-ui.css", "/assets/componentes-ui.js", "/assets/btn-loading.js", "/assets/ui-demo.js",
  "/assets/navegacion-persistente.js", "/ui/componentes-otra.html",
]);
const servidor = http.createServer((req, res) => {
  const ruta = new URL(req.url, "http://localhost").pathname;
  if (!permitidos.has(ruta)) { res.writeHead(404).end(); return; }
  res.setHeader("Content-Type", ruta.endsWith(".js") ? "text/javascript" : ruta.endsWith(".css") ? "text/css" : "text/html");
  fs.createReadStream(path.join(root, ruta === "/ui/componentes-otra.html" ? "/ui/componentes.html" : ruta)).pipe(res);
});

async function probar() {
  await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
  const navegador = spawn(chrome, [
    "--headless=new", "--no-first-run", "--no-default-browser-check",
    `--user-data-dir=${perfil}`, "--remote-debugging-pipe", "about:blank",
  ], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  const pendientes = new Map();
  let secuencia = 0, buffer = "";
  navegador.stdio[4].on("data", datos => {
    buffer += datos.toString();
    let fin;
    while ((fin = buffer.indexOf("\0")) !== -1) {
      const mensaje = JSON.parse(buffer.slice(0, fin));
      buffer = buffer.slice(fin + 1);
      const pendiente = pendientes.get(mensaje.id);
      if (pendiente) {
        pendientes.delete(mensaje.id);
        mensaje.error ? pendiente.reject(new Error(mensaje.error.message)) : pendiente.resolve(mensaje.result);
      }
    }
  });
  const enviar = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++secuencia;
    pendientes.set(id, { resolve, reject });
    navegador.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
  const limite = setTimeout(() => { console.error("Tiempo de prueba agotado."); navegador.kill(); process.exitCode = 1; servidor.close(); }, 45000);
  try {
    const { targetId } = await enviar("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await enviar("Target.attachToTarget", { targetId, flatten: true });
    const evaluar = async expression => {
      const respuesta = await enviar("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (respuesta.exceptionDetails) throw new Error(JSON.stringify(respuesta.exceptionDetails));
      return respuesta.result.value;
    };
    await enviar("Page.navigate", { url: `http://127.0.0.1:${servidor.address().port}/ui/componentes.html` }, sessionId);
    const resultado = await evaluar(`(async () => {
      if (document.readyState !== "complete") await new Promise(r => window.addEventListener("load", r, {once:true}));
      const ui = await import("/assets/componentes-ui.js");
      const pruebas = [];
      const ok = (condicion, texto) => { if (!condicion) throw new Error(texto); pruebas.push(texto); };
      ok(!!window.bootstrap?.Modal, "Bootstrap CDN disponible");
      ok(document.querySelectorAll("[data-demo-skeletons] .ui-skeleton").length === 4, "Cuatro skeletons");
      ok(document.querySelectorAll("[data-demo-estados] .ui-estado").length === 5, "Cinco estados");
      for (const tipo of ["exito", "error", "advertencia", "informacion"]) ui.toast("<b>Texto</b>", {tipo, duracion:0});
      ok(document.querySelectorAll(".toast").length === 4 && !document.querySelector(".toast b"), "Toasts apilados y texto seguro");
      document.querySelector(".ui-cerrar").click();
      ok(document.querySelectorAll(".toast").length === 3, "Cierre manual");
      const auto = ui.toast("Auto", {duracion:20});
      await new Promise(r => setTimeout(r, 60));
      ok(!auto.elemento.isConnected, "Cierre automático");
      const boton = document.createElement("button");
      const icono = document.createElement("i");
      boton.append(icono, "Guardar");
      document.body.append(boton);
      const original = boton.innerHTML;
      let veces = 0, liberar;
      const operacion = ui.conBotonCargando(boton, () => { veces++; return new Promise(r => liberar = r); });
      await ui.conBotonCargando(boton, () => veces++);
      ok(veces === 1 && boton.disabled && boton.getAttribute("aria-busy") === "true", "Envíos duplicados bloqueados");
      liberar(); await operacion;
      ok(boton.innerHTML === original && boton.firstChild === icono && !boton.disabled && !boton.hasAttribute("aria-busy"), "Restauración de nodos y estado");
      try { await ui.conBotonCargando(boton, () => { throw new Error("simulado"); }); } catch {}
      ok(!boton.disabled && boton.innerHTML === original, "Restauración tras error");
      boton.disabled = true; ui.setBtnLoading(boton, true); ui.setBtnLoading(boton, true); ui.setBtnLoading(boton, false);
      ok(boton.disabled, "Estado deshabilitado original preservado");
      const form = document.querySelector("[data-demo-form]");
      ui.mostrarErroresFormulario(form, {nombre:"Obligatorio", desconocido:"Error general"});
      ok(form.elements.nombre.getAttribute("aria-invalid") === "true" && form.querySelectorAll("[data-ui-feedback]").length === 2, "Validación por campo y general");
      ui.limpiarValidacion(form);
      ok(form.elements.nombre.getAttribute("aria-describedby") === "demo-ayuda" && !form.elements.nombre.hasAttribute("aria-invalid"), "Limpieza accesible");
      ui.mostrarErroresFormulario(form, [{field:"correo",defaultMessage:"Duplicado"}]);
      ok(form.elements.correo.classList.contains("is-invalid"), "Validación backend");
      let intentos = 0, rechazar;
      const estado = ui.estadoInterfaz("conexion", {reintentar: () => { intentos++; return new Promise((r, j) => rechazar = j); }});
      document.body.append(estado);
      const reintento = estado.querySelector("button");
      reintento.click(); reintento.click();
      ok(intentos === 1 && reintento.disabled, "Reintento sin duplicados");
      rechazar(new Error("Reintento fallido"));
      await new Promise(r => setTimeout(r, 0));
      ok(!reintento.disabled && reintento.textContent === "Reintentar", "Reintento restaurado tras error");
      estado.remove();
      ok(!ui.estadoInterfaz("permisos", {reintentar: () => {}}).querySelector("button"), "Sin reintento para permisos");
      let promesa = ui.confirmar({mensaje:"Confirmación",sensible:true});
      document.querySelector(".ui-confirmacion .btn-danger").click();
      ok(await promesa === true && !document.querySelector(".ui-confirmacion"), "Confirmar y limpiar modal");
      promesa = ui.confirmar();
      document.querySelector(".ui-confirmacion .btn-secondary").click();
      ok(await promesa === false, "Cancelar");
      promesa = ui.confirmar();
      ok(await ui.confirmar() === false, "Confirmaciones concurrentes canceladas");
      document.querySelector(".ui-confirmacion").dispatchEvent(new KeyboardEvent("keydown", {key:"Escape",bubbles:true}));
      ok(await promesa === false, "Cancelar con Escape");
      promesa = ui.confirmar();
      window.dispatchEvent(new Event("navegacion-persistente-antes"));
      ok(await promesa === false && !document.querySelector(".modal-backdrop") && !document.body.classList.contains("modal-open"), "Cancelar al navegar sin backdrop residual");
      const total = document.querySelectorAll(".ui-skeleton").length;
      window.dispatchEvent(new Event("navegacion-persistente-cambio"));
      window.dispatchEvent(new Event("navegacion-persistente-cambio"));
      ok(document.querySelectorAll(".ui-skeleton").length === total, "Inicialización idempotente");
      for (const ruta of ["/ui/componentes-otra.html", "/ui/componentes.html"]) {
        await new Promise(resolve => {
          window.addEventListener("navegacion-persistente-cambio", resolve, {once:true});
          window.navegacionPersistente.navegarA(ruta);
        });
        ok(document.querySelectorAll("[data-demo-skeletons] .ui-skeleton").length === 4, "Demostración al navegar: " + ruta);
      }
      const antes = document.querySelectorAll(".toast").length;
      document.querySelector('[data-demo-toast="exito"]').click();
      ok(document.querySelectorAll(".toast").length === antes + 1, "Un solo listener tras volver al módulo");
      return pruebas;
    })()`);
    assert.ok(resultado.length >= 17);
    console.log(resultado.map(p => `OK: ${p}`).join("\n"));
    await enviar("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true }, sessionId);
    for (const tema of ["claro", "oscuro"]) {
      assert.equal(await evaluar(`document.documentElement.setAttribute("data-theme", "${tema}"); document.documentElement.scrollWidth <= window.innerWidth`), true, `Desborde móvil: ${tema}`);
      console.log(`OK: móvil 375px, tema ${tema}, sin desborde`);
    }
  } finally {
    clearTimeout(limite);
    navegador.kill();
    servidor.close();
    // El perfil es temporal y exclusivo de esta prueba; Chrome puede mantenerlo abierto en Windows.
    navegador.once("exit", () => fs.rm(perfil, { recursive: true, force: true, maxRetries: 5 }, () => {}));
  }
}
probar().catch(error => { console.error(error); servidor.close(); process.exitCode = 1; });
