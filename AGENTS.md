# Bodeguita Frontend

Static frontend (vanilla HTML/ES-module JS/CSS, Bootstrap 5 via CDN) for "Bodega Tía Martha". **No build step, no framework, no test runner dependencies, no lint, no CI.**

## Run locally

```sh
npm install        # only to get `serve` (devDependency)
npm start          # local same-origin proxy on 127.0.0.1:3000 (same as `npm dev`)
```

- Entry point: `index.html` redirects to `/login/login.html`.
- `serve.json` disables clean URLs, disables directory listings, and rewrites only `/` to `index.html`; missing routes return 404 (no SPA fallback).
- `scripts/serve-public.js` copies only the explicit frontend manifest to a temporary public directory at startup. `serve` never receives the repository root; restart the server after editing static files. Add new public files to this manifest deliberately.
- `scripts/dev-proxy.js` is the single server for local and Railway: it serves the static files and forwards `/api/**` to `API_BASE`. The browser only uses relative `/api/**` routes.
- Each module is a folder: `<name>/<name>.html` + `<name>/<name>.js` (e.g. `ventas/ventas.js`). Shared code lives in `assets/`.
- Modules are ES modules (`<script type="module">`). Do not treat `.js` files as classic scripts.
- Shared UI: `assets/componentes-ui.js` and the existing `assets/btn-loading.js`; styles load through `assets/global.css`. Usage and demo: `docs/frontend/COMPONENTES_UI.md`, `/ui/componentes.html`.
- Optional real-browser smoke checks: `node scripts/comprobar-ui.cjs [chrome-executable]` (requires installed Chrome and access to the Bootstrap CDN; no npm test script).

## API configuration (most common mistake)

Configuration is server-only; it is never compiled or injected in HTML/JS:

- `APP_ENV=local`: `scripts/dev-proxy.js` reads `.env` (ignored by Git) and defaults `API_BASE` to `http://127.0.0.1:8080` only if omitted.
- `APP_ENV=production`: the Docker entrypoint starts the same proxy and reads `API_BASE`, `CODIGO_API`, and `PORT` exclusively from Railway. It fails on startup if `API_BASE` is absent.
- The proxy adds `X-API-Key` from `CODIGO_API` to `/api/**`; the key is never sent to the browser.
- Railway should set `APP_ENV=production`, `API_BASE`, and `CODIGO_API`; `PORT` is provided by Railway. The Docker entrypoint defaults `APP_ENV` to `production` as a safe fallback. `FRONTEND_URL` is for backend CORS.

## Auth / fetch conventions

- Session-based auth (no JWT). Every `fetch` uses `credentials: "include"`.
- API hub: `login/login.js` → `api(metodo, ruta, cuerpo)`, `login(logeo, clave)`, `yo()`, `logout()`, `puede(permiso)`, CSRF helpers. All modules import from here.
- CSRF: header `X-CSRF-TOKEN`, token obtained from login/`/api/auth/me`; on a 403 CSRF failure `renovarCsrf()` re-fetches `/api/auth/me` and retries once.
- The server proxy sends `X-API-Key` when `CODIGO_API` is set; browser modules do not handle API keys.
- GET responses are cached 30 s in `login.js` (`cacheGet`); assume stale data possible.
- Session cache: `assets/sesion-compartida.js` (`obtenerSesion()` deduplicates `/api/auth/me`). Call `limpiarSesionCache()` after logout.
- `assets/sesion.js`: auto-logout after 15 min of inactivity (`window.cerrarSesion`).
- `assets/verificar-sesion.js`: guards module pages — redirects to `../login/login.html` on 401 (the current local guard does not redirect on network errors).

## Module conventions

- Sidebar is fetched from `/assets/sidebar.html` by `assets/inject-sidebar.js`; menu items with `data-permiso` are hidden unless the user's permission set (from `/api/auth/me`) contains them (or `*`).
- Money is formatted `S/ 0.00`; IGV is 18% (`ventas.js`).
- On 401 from a module, redirect to `../login/login.html` (see `irALogin` pattern in `ventas.js`).

## Deploy

- Railway, Dockerfile build. `railway.json` healthcheck: `/login/login.html` (100s timeout), restart `ON_FAILURE`.
- `CMD ["/app/entrypoint.sh"]` replaces placeholders then runs `scripts/serve-public.js`, which starts `serve` on `${PORT:-3000}` using the public directory.
- Do not edit the three placeholder files expecting local changes to survive deploys; config comes from Railway variables at container start.

## What does NOT exist (do not invent)

- No `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, format command, or CI workflow. `package.json` has only `start`/`dev`.
- `docs/archive/PLAN_BACKEND_SPRINGBOOT.md` and `Basededatos.sql` are backend/SQL reference only, not part of this frontend repo.

## Reglas de trabajo para agentes

### Alcance y eficiencia
- Inspeccionar primero el módulo solicitado.
- Leer archivos compartidos solo cuando sean relevantes.
- No analizar todo el repositorio por defecto.
- No repetir auditorías ya documentadas.
- Preferir cambios pequeños y verificables.
- No realizar refactorizaciones fuera del alcance.
- Antes de una modificación extensa, presentar un plan.

### Seguridad
- No introducir secretos reales en HTML o JavaScript público.
- No modificar el mecanismo de autenticación sin autorización.
- No eliminar validaciones de sesión, permisos o CSRF.
- Mantener credentials: "include" donde corresponda.
- No registrar contraseñas ni tokens en consola.

### Validación
- Verificar sintaxis e imports de los archivos modificados.
- Revisar rutas relativas y recursos estáticos.
- Comprobar que los módulos siguen utilizando la API central.
- No inventar comandos de pruebas inexistentes.
- Si no es posible probar en navegador, indicarlo.

### Entrega
- Resumir archivos modificados.
- Explicar el motivo de cada cambio.
- Informar verificaciones realizadas.
- Identificar problemas pendientes.
- No afirmar que algo funciona sin haberlo comprobado.
