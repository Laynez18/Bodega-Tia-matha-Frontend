// Serve only the frontend files, never the repository root.
// The temporary directory is populated at startup; there is no build step.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const files = [
  "index.html",
  "serve.json",
  "assets/ilustraciones/bodega-login.svg",
  "assets/marca/isotipo.svg",
  "assets/downloads/Bodega-Tia-Martha.apk",
  "assets/vendor/zxing-0.21.3/index.min.js",
  "assets/vendor/zxing-0.21.3/LICENSE",
  ...[
    "btn-loading.js", "componentes-ui.js", "componentes-ui.css", "ui-demo.js", "exportar-tabla.js", "analitica-ui.js",
    "caja-notificacion-global.js", "caja-api.js", "operacion-financiera.js", "config.js",
    "constatar-documento.js", "fonts.css", "global.css",
    "inject-sidebar.js", "navegacion-persistente.js", "marco-navegacion.js", "pestanas.js",
    "sesion-compartida.js", "sesion.js", "sidebar.html", "rutas-protegidas.js", "proteccion-inicial.css",
    "style-modular.css", "theme.js", "themes.css", "verificar-sesion.js",
  ].map(file => `assets/${file}`),
  ...[
    ["login", "login.html", "login.css", "login.js", "loginForm.js"],
    ["inicio", "inicio.html", "inicio.js"],
    ["ui", "componentes.html"],
    ["caja", "caja.html", "caja.js", "cajas-fisicas.js"],
    ["compras", "compras.html", "compras.js", "compras.css"],
    ["creditos", "creditos.html", "creditos.js"],
    ["inventario", "inventario.html", "inventario.js", "inventario.css", "kardex.js", "codigos.js"],
    ["mantenimiento", "mantenimiento.html", "mantenimiento.js", "empleados.js"],
    ["reportes", "reportes.html", "reportes.js"],
    ["seguridad", "seguridad.html", "auditoria.html", "auditoria.js",
      "empleados.html", "empleados.js", "permisos.html", "permisos.js",
      "roles.html", "roles.js", "usuarios.html", "usuarios.js"],
    ["ventas", "ventas.html", "ventas.js", "operaciones.js", "comprobante.js", "lector-camara.js", "ventas.css"],
  ].flatMap(([directory, ...names]) => names.map(name => `${directory}/${name}`)),
];

const root = process.cwd();
const publicDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "bodeguita-public-"));

try {
  for (const file of files) {
    const source = path.join(root, file);
    if (!fs.lstatSync(source).isFile()) throw new Error(`No es un archivo público: ${file}`);
    const destination = path.join(publicDirectory, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
  }
} catch (error) {
  fs.rmSync(publicDirectory, { recursive: true, force: true });
  throw error;
}

const windows = process.platform === "win32";
const command = windows ? process.execPath : "serve";
const args = windows
  ? [require.resolve("serve/build/main.js"), publicDirectory, "-l", process.env.PORT || "3000"]
  : [publicDirectory, "-l", process.env.PORT || "3000"];
const server = spawn(command, args, {
  stdio: "inherit",
});

process.on("SIGINT", () => server.kill("SIGINT"));
process.on("SIGTERM", () => server.kill("SIGTERM"));
server.on("error", error => {
  console.error("No se pudo iniciar serve:", error);
  fs.rmSync(publicDirectory, { recursive: true, force: true });
  process.exitCode = 1;
});
server.on("exit", (code, signal) => {
  fs.rmSync(publicDirectory, { recursive: true, force: true });
  if (signal) process.exitCode = 1;
  else process.exitCode = code || process.exitCode || 0;
});
