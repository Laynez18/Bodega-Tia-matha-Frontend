# Bodeguita Frontend

Static frontend (vanilla HTML/ES-module JS/CSS, Bootstrap 5 via CDN) for "Bodega Tía Martha". **No build step, no framework, no tests, no lint, no CI.**

## Run locally

```sh
npm install        # only to get `serve` (devDependency)
npm start          # serve -s . -l 3000  (same as `npm dev`)
```

- Entry point: `index.html` redirects to `/login/` → `login/index.html`.
- Each module is a folder: `<name>/<name>.html` + `<name>/<name>.js` (e.g. `ventas/ventas.js`). Shared code lives in `assets/`.
- Modules are ES modules (`<script type="module">`). Do not treat `.js` files as classic scripts.

## API configuration (most common mistake)

API_BASE / CODIGO_API are **injected at runtime**, not compiled:

- `window.__ENV__ = { API_BASE: "{{API_BASE}}", CODIGO_API: "{{CODIGO_API}}" }` is set in `login/index.html` and `assets/inject-sidebar.js`.
- `assets/config.js` resolves config as: `window.__ENV__` > `window[key]` > fallback (`http://127.0.0.1:8080` for API_BASE locally; `""` for CODIGO_API).
- The Dockerfile (`node:20-alpine` + `serve@14.2.0`) runs `sed` at container startup replacing `{{API_BASE}}` and `{{CODIGO_API}}` in exactly: `index.html`, `login/index.html`, `assets/inject-sidebar.js`. There is **no Node build** — do not add one.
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
- `assets/verificar-sesion.js`: guards module pages — redirects to `../login/` on 401 / network error.

## Module conventions

- Sidebar is fetched from `/assets/sidebar.html` by `assets/inject-sidebar.js`; menu items with `data-permiso` are hidden unless the user's permission set (from `/api/auth/me`) contains them (or `*`).
- Money is formatted `S/ 0.00`; IGV is 18% (`ventas.js`).
- On 401 from a module, redirect to `../login/` (see `irALogin` pattern in `ventas.js`).

## Deploy

- Railway, Dockerfile build. `railway.json` healthcheck: `/login/` (100s timeout), restart `ON_FAILURE`.
- `CMD ["/app/entrypoint.sh"]` replaces placeholders then runs `serve -s . -l "${PORT:-3000}"`.
- Do not edit the three placeholder files expecting local changes to survive deploys; config comes from Railway variables at container start.

## What does NOT exist (do not invent)

- No `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, format command, or CI workflow. `package.json` has only `start`/`dev`.
- `docs/archive/PLAN_BACKEND_SPRINGBOOT.md` and `Basededatos.sql` are backend/SQL reference only, not part of this frontend repo.
