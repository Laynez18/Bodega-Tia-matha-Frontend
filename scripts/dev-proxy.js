// Local-only same-origin proxy. Docker/Railway run serve-public.js directly.
const http = require("node:http");
const https = require("node:https");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const { spawn } = require("node:child_process");

function leerEntornoLocal() {
  const archivo = path.join(__dirname, "..", ".env");
  if (!fs.existsSync(archivo)) return {};
  const variables = {};

  for (const linea of fs.readFileSync(archivo, "utf8").split(/\r?\n/)) {
    const coincidencia = linea.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!coincidencia) continue;
    const [, clave, valor] = coincidencia;
    variables[clave] = valor.replace(/^("|')(.*)\1$/, "$2");
  }
  return variables;
}

const archivoLocal = leerEntornoLocal();
const appEnv = process.env.APP_ENV || archivoLocal.APP_ENV || "local";
if (appEnv !== "local" && appEnv !== "production") {
  throw new Error("APP_ENV debe ser 'local' o 'production'.");
}
if (appEnv === "local") {
  for (const [clave, valor] of Object.entries(archivoLocal)) {
    if (process.env[clave] === undefined) process.env[clave] = valor;
  }
}

const frontendPort = Number(process.env.PORT || 3000);
const apiBase = process.env.API_BASE || (appEnv === "local" ? "http://127.0.0.1:8080" : "");
if (!apiBase) throw new Error("API_BASE es obligatoria cuando APP_ENV=production.");
const backendUrl = new URL(apiBase);
const codigoApi = process.env.CODIGO_API;

function puertoLibre() {
  return new Promise((resolve, reject) => {
    const listener = net.createServer();
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const port = listener.address().port;
      listener.close(() => resolve(port));
    });
  });
}

function esperarServidorEstatico(port, intentos = 50) {
  return new Promise((resolve, reject) => {
    const intentar = restantes => {
      const solicitud = http.get(`http://127.0.0.1:${port}/login/login.html`, respuesta => {
        respuesta.resume();
        resolve();
      });
      solicitud.on("error", () => {
        if (restantes <= 1) {
          reject(new Error("El servidor estático no inició."));
          return;
        }
        setTimeout(() => intentar(restantes - 1), 100);
      });
    };
    intentar(intentos);
  });
}

async function iniciar() {
  const staticPort = await puertoLibre();
  const staticServer = spawn(process.execPath, [path.join(__dirname, "serve-public.js")], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, PORT: String(staticPort) },
    stdio: "inherit",
  });
  await esperarServidorEstatico(staticPort);

  const server = http.createServer((req, res) => {
    const api = req.url.startsWith("/api/");
    const target = api ? backendUrl : new URL(`http://127.0.0.1:${staticPort}`);
    const headers = { ...req.headers, host: target.host };
    if (api) {
      delete headers["x-api-key"];
      if (codigoApi) headers["x-api-key"] = codigoApi;
    }
    const transporte = target.protocol === "https:" ? https : http;
    const upstream = transporte.request({
      hostname: target.hostname,
      port: target.port || undefined,
      path: req.url,
      method: req.method,
      headers,
    }, response => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    });

    upstream.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
      }
      res.end("Servicio local no disponible.");
    });
    req.pipe(upstream);
  });

  staticServer.on("error", error => {
    console.error("No se pudo iniciar el servidor estático:", error);
    if (server.listening) server.close();
  });
  staticServer.on("exit", () => {
    if (server.listening) server.close();
  });
  server.on("error", error => {
    console.error(`No se pudo abrir el puerto ${frontendPort}; cierra el servidor anterior:`, error.message);
    staticServer.kill();
    process.exitCode = 1;
  });
  server.on("close", () => staticServer.kill());
  const host = appEnv === "production" ? "0.0.0.0" : "127.0.0.1";
  server.listen(frontendPort, host, () => {
    console.log(`Frontend ${appEnv}: http://127.0.0.1:${frontendPort}`);
    if (!codigoApi) console.warn("CODIGO_API no configurada; los endpoints protegidos pueden devolver 401.");
  });
  process.on("SIGINT", () => server.close());
  process.on("SIGTERM", () => server.close());
}

iniciar().catch(error => {
  console.error("No se pudo iniciar el proxy local:", error);
  process.exitCode = 1;
});
