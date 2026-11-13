# Bodeguita Frontend

Static frontend (vanilla HTML/ES-module JS/CSS, Bootstrap 5 via CDN) for "Bodega Tía Martha". **No build step, no framework, no tests, no lint, no CI.**

## Run locally

```sh
npm install        # only to get `serve` (devDependency)
npm start          # stages the public files, then runs serve on port 3000 (same as `npm dev`)
```

- Entry point: `index.html` redirects to `/login/login.html`.
- `serve.json` disables clean URLs, disables directory listings, and rewrites only `/` to `index.html`; missing routes return 404 (no SPA fallback).
- `scripts/serve-public.js` copies only the explicit frontend manifest to a temporary public directory at startup. `serve` never receives the repository root; restart the server after editing static files. Add new public files to this manifest deliberately.
- Each module is a folder: `<name>/<name>.html` + `<name>/<name>.js` (e.g. `ventas/ventas.js`). Shared code lives in `assets/`.
- Modules are ES modules (`<script type="module">`). Do not treat `.js` files as classic scripts.

## API configuration (most common mistake)

API_BASE / CODIGO_API are **injected at runtime**, not compiled:

- `window.__ENV__ = { API_BASE: "{{API_BASE}}", CODIGO_API: "{{CODIGO_API}}" }` is set in `login/login.html` and `assets/inject-sidebar.js` (the login page uses the local API fallback when placeholders are unresolved on localhost).
- `assets/config.js` resolves config as: `window.__ENV__` > `window[key]` > fallback (`http://127.0.0.1:8080` for API_BASE locally; `""` for CODIGO_API).
- The Dockerfile (`node:20-alpine` + `serve@14.2.0`) runs `sed` at container startup replacing `{{API_BASE}}` and `{{CODIGO_API}}` in exactly: `index.html`, `login/login.html`, `assets/inject-sidebar.js`. There is **no Node build** — do not add one.
- Local dev expects a backend at `http://127.0.0.1:8080` (config.js fallback). The frontend alone is not functional without it.
- `CODIGO_API` default `"ESTENOESELTOKEN"` is a placeholder: `login/login.js` ignores it unless it differs from that string. Never commit a real secret; `.env` is gitignored. Copy `.env.example` for reference only.

Required env vars (Railway / Docker): `API_BASE`, `CODIGO_API`, `PORT`. `FRONTEND_URL` is for backend CORS.

## Auth / fetch conventions

- Session-based auth (no JWT). Every `fetch` uses `credentials: "include"`.
- API hub: `login/login.js` → `api(metodo, ruta, cuerpo)`, `login(logeo, clave)`, `yo()`, `logout()`, `puede(permiso)`, CSRF helpers. All modules import from here.
- CSRF: header `X-CSRF-TOKEN`, token obtained from login/`/api/auth/me`; on a 403 CSRF failure `renovarCsrf()` re-fetches `/api/auth/me` and retries once.
- `X-CODIGO-Key` header sent when `CODIGO_API` is set.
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
