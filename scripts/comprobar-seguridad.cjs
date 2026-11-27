// Chrome real + API simulada, sin dependencias ni datos de producción.
// Uso: node scripts/comprobar-seguridad.cjs [ruta-a-chrome]
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const chrome = process.argv[2] || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
if (!fs.existsSync(chrome)) throw new Error("Indique un ejecutable Chrome.");
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "bodega-seg-test-"));
const carpetas = ["assets", "login", "inicio", "seguridad", "ventas", "compras", "creditos", "inventario", "mantenimiento", "reportes", "caja"];
const permitidos = new Set(carpetas.flatMap(c => fs.readdirSync(path.join(root, c))
  .filter(f => /\.(html|js|css)$/.test(f)).map(f => `/${c}/${f}`)));
let status = 200, permisos = ["SEG_ROL"], demora = 0, logoutStatus = 204;
let csrfIntentos = 0;
const peticiones = [];
const servidor = http.createServer((req, res) => {
  const ruta = new URL(req.url, "http://localhost").pathname;
  if (ruta.startsWith("/api/")) {
    peticiones.push({ ruta, metodo: req.method, csrf: req.headers["x-csrf-token"], origen: req.headers.referer, cookie: req.headers.cookie });
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    if (ruta === "/api/auth/me") {
      const codigo = status, actuales = [...permisos];
      setTimeout(() => {
        res.writeHead(codigo);
        res.end(JSON.stringify(codigo === 200 ? { nombreCompleto: "Prueba", permisos: actuales, csrfToken: "csrf-simulado" } : { mensaje: "Simulado" }));
      }, demora);
    } else if (ruta === "/api/auth/logout") {
      res.writeHead(logoutStatus).end(logoutStatus === 204 ? "" : '{"mensaje":"Simulado"}');
      if (logoutStatus === 204) status = 401;
    } else if (ruta === "/api/prueba-csrf" && csrfIntentos++ === 0) {
      res.writeHead(403).end('{"mensaje":"CSRF inválido"}');
    } else if (ruta === "/api/prueba-prohibida") {
      res.writeHead(403).end('{"mensaje":"Sin permisos"}');
    } else {
      res.writeHead(status === 401 ? 401 : 200);
      res.end(status === 401 ? '{"mensaje":"Sesión expirada"}' : "[]");
    }
    return;
  }
  if (!permitidos.has(ruta)) { res.writeHead(404).end(); return; }
  res.setHeader("Content-Type", ruta.endsWith(".js") ? "text/javascript" : ruta.endsWith(".css") ? "text/css" : "text/html");
  fs.createReadStream(path.join(root, ruta)).pipe(res);
});

async function probar() {
  await new Promise(r => servidor.listen(0, "127.0.0.1", r));
  const navegador = spawn(chrome, ["--headless=new", "--no-first-run", "--no-default-browser-check",
    `--user-data-dir=${perfil}`, "--remote-debugging-pipe", "about:blank"],
  { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  const pendientes = new Map();
  let id = 0, buffer = "";
  navegador.stdio[4].on("data", datos => {
    buffer += datos;
    let fin;
    while ((fin = buffer.indexOf("\0")) !== -1) {
      const mensaje = JSON.parse(buffer.slice(0, fin));
      buffer = buffer.slice(fin + 1);
      const p = pendientes.get(mensaje.id);
      if (p) {
        pendientes.delete(mensaje.id);
        mensaje.error ? p.reject(new Error(mensaje.error.message)) : p.resolve(mensaje.result);
      }
    }
  });
  const enviar = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const numero = ++id;
    pendientes.set(numero, { resolve, reject });
    navegador.stdio[3].write(JSON.stringify({ id: numero, method, params, sessionId }) + "\0");
  });
  const limite = setTimeout(() => { navegador.kill(); servidor.close(); process.exitCode = 1; console.error("Tiempo agotado."); }, 120000);
  try {
    const { targetId } = await enviar("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await enviar("Target.attachToTarget", { targetId, flatten: true });
    const evaluar = async expression => {
      const r = await enviar("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
      return r.result.value;
    };
    const base = `http://127.0.0.1:${servidor.address().port}`;
    await enviar("Network.setCookie", { name: "SESION_PRUEBA", value: "simulada", url: base, httpOnly: true }, sessionId);
    const ir = ruta => enviar("Page.navigate", { url: base + ruta }, sessionId);
    // Espera acotada por condición observable (solo dentro de pruebas).
    const esperar = async expresion => {
      for (let i = 0; i < 200; i++) {
        try { if (await evaluar(expresion)) return; } catch {}
        await new Promise(r => setTimeout(r, 50));
      }
      throw new Error("No se cumplió: " + expresion);
    };
    const ok = texto => console.log("OK: " + texto);
    const lista = 'document.documentElement.hasAttribute("data-sesion-lista")';
    const login = 'location.pathname === "/login/login.html" && !!document.getElementById("formLogin")';
    demora = 800;
    await ir("/seguridad/roles.html");
    await esperar('!!document.querySelector("#estado-sesion .ui-skeleton")');
    assert.equal(await evaluar('getComputedStyle(document.querySelector("main").closest("body > div")).display'), "none");
    assert.equal(peticiones.filter(p => p.ruta !== "/api/auth/me").length, 0);
    ok("Sin destello ni peticiones administrativas durante validación");
    await esperar(lista);
    await esperar('!!document.querySelector("#sidebar-contenedor aside") && !document.getElementById("sidebar-contenedor").hidden');
    assert.equal(peticiones.filter(p => p.ruta === "/api/auth/me").length, 1);
    assert.equal(await evaluar('document.querySelector(\'#menuMovil a[href="/seguridad/usuarios.html"]\')?.hidden'), true);
    ok("Acceso válido, una validación compartida y menú móvil filtrado");
    demora = 0;
    permisos = [];
    peticiones.length = 0;
    await ir("/seguridad/usuarios.html");
    await esperar('!!document.querySelector("#estado-sesion .ui-estado")');
    assert.equal(await evaluar(lista), false);
    assert.deepEqual(peticiones.filter(p => p.origen?.includes("/seguridad/usuarios.html")).map(p => p.ruta), ["/api/auth/me"]);
    ok("URL sin permiso: acceso denegado, módulo no ejecutado");
    status = 503;
    await ir("/seguridad/roles.html");
    await esperar('!!document.querySelector("#estado-sesion button")');
    assert.equal(await evaluar('location.pathname'), "/seguridad/roles.html");
    assert.equal(await evaluar(lista), false);
    ok("Fallo servidor: contenido bloqueado, reintento y sin falso logout");
    status = 403;
    await ir("/seguridad/roles.html");
    await esperar('!!document.querySelector("#estado-sesion .ui-estado")');
    assert.equal(await evaluar('location.pathname'), "/seguridad/roles.html");
    ok("403 diferenciado de 401");
    await enviar("Network.enable", {}, sessionId);
    await enviar("Network.setBlockedURLs", { urls: ["*/api/auth/me"] }, sessionId);
    await ir("/seguridad/roles.html");
    await esperar('document.querySelector("#estado-sesion")?.textContent.includes("conexión")');
    assert.equal(await evaluar(lista), false);
    assert.equal(await evaluar('location.pathname'), "/seguridad/roles.html");
    await enviar("Network.setBlockedURLs", { urls: [] }, sessionId);
    ok("Error de conexión: contenido bloqueado y estado recuperable");
    status = 401;
    await ir("/seguridad/roles.html");
    await esperar(login);
    await esperar('document.querySelector("#ui-toasts")?.textContent.includes("expiró")');
    ok("401 directo: login y toast de sesión expirada");
    status = 200; permisos = ["SEG_ROL"];
    await ir("/seguridad/roles.html");
    await esperar(lista);
    const caches = peticiones.filter(p => p.ruta === "/api/prueba-cache").length;
    assert.equal(await evaluar(`(async () => {
      const api = await import("/login/login.js");
      await api.api("GET", "/api/prueba-cache");
      await api.api("GET", "/api/prueba-cache");
      api.limpiarSesion();
      const limpia = !api.tieneCsrf() && !(await import("/assets/sesion-compartida.js")).getSesionCache();
      await api.api("GET", "/api/prueba-cache");
      await (await import("/assets/sesion-compartida.js")).obtenerSesion();
      return limpia;
    })()`), true);
    assert.equal(peticiones.filter(p => p.ruta === "/api/prueba-cache").length, caches + 2);
    ok("Limpieza conjunta de CSRF, datos de usuario y caché GET");
    const validaciones = peticiones.filter(p => p.ruta === "/api/auth/me").length;
    await evaluar(`(async () => {
      const s = await import("/assets/sesion-compartida.js");
      await Promise.all([s.obtenerSesion({forzar:true}), s.obtenerSesion({forzar:true}), s.obtenerSesion()]);
    })()`);
    assert.equal(peticiones.filter(p => p.ruta === "/api/auth/me").length, validaciones + 1);
    ok("Revalidaciones simultáneas deduplicadas");
    const antesCsrf = peticiones.filter(p => p.ruta === "/api/auth/me").length;
    assert.equal(await evaluar(`(async () => {
      const {api} = await import("/login/login.js");
      await api("POST", "/api/prueba-csrf", {});
      try { await api("GET", "/api/prueba-prohibida"); } catch (e) { return e.status; }
    })()`), 403);
    assert.equal(csrfIntentos, 2);
    assert.equal(peticiones.filter(p => p.ruta === "/api/auth/me").length, antesCsrf + 1);
    assert.equal(await evaluar(lista), true);
    ok("Renovación CSRF y un solo reintento; 403 de operación conserva sesión");
    await evaluar('window.navegacionPersistente.navegarA("/seguridad/permisos.html")');
    await esperar('location.pathname === "/seguridad/permisos.html" && ' + lista);
    await evaluar("history.back()");
    await esperar('location.pathname === "/seguridad/roles.html" && ' + lista);
    await evaluar("history.forward()");
    await esperar('location.pathname === "/seguridad/permisos.html" && ' + lista);
    ok("Entrada, salida, Atrás y Adelante con validación e inicialización");
    await evaluar('void cerrarSesion()');
    await esperar('!!document.querySelector(".ui-confirmacion")');
    await evaluar('document.querySelector(".ui-confirmacion .btn-secondary").click()');
    assert.equal(peticiones.some(p => p.ruta === "/api/auth/logout"), false);
    ok("Cancelar logout no llama al servidor");
    logoutStatus = 503;
    await evaluar('void cerrarSesion()');
    await esperar('!!document.querySelector(".ui-confirmacion")');
    await evaluar('document.querySelector(".ui-confirmacion .btn-danger").click()');
    await esperar('document.querySelector("#ui-toasts")?.textContent.includes("No se pudo cerrar") && ' + lista);
    ok("Logout fallido no se presenta como cierre exitoso");
    logoutStatus = 204;
    await evaluar('void cerrarSesion()');
    await esperar('!!document.querySelector(".ui-confirmacion")');
    await evaluar('document.querySelector(".ui-confirmacion .btn-danger").click()');
    await esperar(login);
    assert.equal(peticiones.filter(p => p.ruta === "/api/auth/logout").at(-1).csrf, "csrf-simulado");
    assert.match(peticiones.filter(p => p.ruta === "/api/auth/logout").at(-1).cookie, /SESION_PRUEBA=simulada/);
    ok("Logout confirmado conserva cookies/CSRF y redirige");
    await evaluar("history.back()");
    await esperar(login);
    assert.equal(await evaluar(lista), false);
    ok("Atrás después de logout no revela datos protegidos");
    status = 200; permisos = ["SEG_ROL"];
    await ir("/seguridad/roles.html");
    await esperar(lista);
    status = 401;
    await evaluar(`import("/login/login.js").then(m => m.api("GET", "/api/prueba-expirada").catch(() => {}))`);
    await esperar(login);
    ok("401 durante una petición central: bloqueo y login");
    status = 200;
    await ir("/seguridad/roles.html");
    await esperar(lista);
    status = 401;
    await evaluar('window.dispatchEvent(new PageTransitionEvent("pageshow", {persisted:true}))');
    await esperar(login);
    ok("Sesión expirada al restaurar documento");
    status = 200; permisos = ["INV_KARDEX"];
    await ir("/inventario/inventario.html#pane-stock");
    await esperar('!!document.querySelector("#estado-sesion .ui-estado")');
    assert.equal(await evaluar(lista), false);
    await ir("/inventario/inventario.html");
    await esperar(lista);
    assert.equal(await evaluar("location.hash"), "#pane-kardex");
    assert.equal(await evaluar('document.getElementById("pane-stock").hidden'), true);
    await evaluar('location.hash = "#pane-stock"');
    await esperar('!!document.querySelector("#estado-sesion .ui-estado") && !document.documentElement.hasAttribute("data-sesion-lista")');
    ok("Permisos por pestaña, destino inicial autorizado y hash directo denegado");
    const rutas = await evaluar('import("/assets/rutas-protegidas.js").then(m => Object.keys(m.rutas))');
    status = 401;
    for (const ruta of rutas) {
      await ir(ruta);
      await esperar(login);
    }
    ok(`Las ${rutas.length} rutas administrativas rechazan acceso directo sin sesión`);
    status = 200; permisos = ["*"];
    for (const ruta of rutas) {
      await ir(ruta);
      try { await esperar(lista); }
      catch (error) { throw new Error(ruta + ": " + await evaluar('JSON.stringify({estado:document.getElementById("estado-sesion")?.textContent,scripts:[...document.scripts].map(s=>s.src||s.textContent.slice(0,100))})') + " / " + error.message); }
    }
    ok(`Las ${rutas.length} rutas inicializan sus scripts con sesión autorizada`);
  } finally {
    clearTimeout(limite);
    navegador.kill();
    servidor.close();
    navegador.once("exit", () => fs.rm(perfil, { recursive: true, force: true, maxRetries: 5 }, () => {}));
  }
}
probar().catch(error => { console.error(error); servidor.close(); process.exitCode = 1; });
