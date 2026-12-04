# Arquitectura frontend

Referencia estática verificada puntualmente en BOD-DOC-01-F (2026-12-04); no auditoría general.

## Estructura real

| Ruta | Responsabilidad |
|---|---|
| `index.html` | Entrada que redirige al login |
| `login/` | Formulario y API central `login/login.js` |
| `inicio/`, `caja/`, `creditos/`, `compras/`, `inventario/`, `mantenimiento/`, `ventas/`, `seguridad/`, `reportes/` | Páginas y controladores de módulos; Seguridad tiene varias subpáginas |
| `assets/` | Componentes, estilos, sesión, permisos, navegación e integración compartida |
| `ui/componentes.html` | Demostración pública de componentes |
| `scripts/` | Proxy, publicación estática por manifiesto y comprobaciones históricas Chrome/CDP |
| `docs/` | Contexto persistente y evidencia de intervenciones |

HTML estático, CSS, JS con ES modules y Bootstrap 5 vía CDN. Sin framework, compilación frontend, lint, CI ni runner de pruebas instalado. `package.json` solo define `start` y `dev`; requiere Node >=18 y declara `serve` como dependencia de desarrollo. Docker usa Node 20 y `serve` global.

Los scripts administrativos se difieren mediante `template#scripts-protegidos` hasta la autorización de página. No convertir ES modules a scripts clásicos. Ciclo de página y preferencias: [NAVEGACION.md](frontend/NAVEGACION.md). Cliente/seguridad/caché: [INTEGRACION_API.md](frontend/INTEGRACION_API.md).

## Ejecución y publicación

```text
Navegador
  └─ scripts/dev-proxy.js (puerto externo)
       ├─ /api/** → backend API_BASE (+ X-API-Key si CODIGO_API está definida)
       └─ estáticos → scripts/serve-public.js → serve (puerto interno)
```

- `npm start` / `npm run dev` arrancan el mismo proxy local.
- En modo local se admite `.env` y `API_BASE` por defecto apunta a `http://127.0.0.1:8080`. No leer ni copiar secretos a documentación.
- En producción se usan variables de entorno; `API_BASE` es obligatoria. `CODIGO_API` permanece en el proxy y no se inyecta en HTML/JS. El navegador solo conoce rutas relativas `/api/**`.
- `Dockerfile` genera `/app/entrypoint.sh` dentro de la imagen (no es archivo fuente en la raíz). El entrypoint ejecuta el proxy con `APP_ENV=production` por defecto. No reemplaza placeholders.
- `scripts/serve-public.js` copia un manifiesto explícito a un directorio temporal; nunca publica la raíz. Reiniciar el servidor después de editar estáticos; incorporar deliberadamente los nuevos recursos públicos.
- `serve.json`: sin clean URLs ni listado de directorios; solo `/` se reescribe a `index.html`, sin fallback SPA.
- `railway.json`: Dockerfile, healthcheck `/login/login.html`, timeout 100 s y reinicio `ON_FAILURE`. Es configuración del repositorio, no comprobación de producción.

Los nombres `APP_ENV`, `API_BASE`, `CODIGO_API` y `PORT` son configuración, no credenciales documentadas. `FRONTEND_URL` corresponde a CORS del backend según las instrucciones previas; no es una variable consumida por este proxy.

## Responsabilidades y límites

El proxy transporta solicitudes; no es el backend de negocio. Filtrar rutas y botones mejora la interfaz, pero no autoriza operaciones. Los importes definitivos, saldos, stock, permisos e idempotencia del servidor no se reemplazan por cálculos o almacenamiento locales.

`Basededatos.sql` y el plan en `docs/archive/` son referencias, no una implementación backend ejecutable por este frontend.

## Validación disponible

Existen `scripts/comprobar-ui.cjs`, `comprobar-seguridad.cjs` y `comprobar-caja.cjs` con Chrome/CDP y API simulada; sus resultados históricos están en los informes originales. No equivalen a pruebas reales de integración ni sustituyen validación visual humana.

BOD-DOC-01-F no arrancó servicios, instaló dependencias, ejecutó builds/suites ni accedió a producción.
