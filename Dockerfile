# Dockerfile for Railway deployment  (FUENTE ÚNICA DE VERDAD del deploy)
#
# El proxy de Node mantiene API_BASE y CODIGO_API en el servidor; nunca los
# inserta en los archivos estáticos servidos al navegador.

FROM node:20-alpine

WORKDIR /app

# Servidor de archivos estáticos
RUN npm install -g serve@14.2.0

# Copiar la aplicación
COPY . .

# Script de arranque de Railway: usa exclusivamente variables del entorno.
RUN printf '#!/bin/sh\n\
set -e\n\
exec env APP_ENV="${APP_ENV:-production}" node scripts/dev-proxy.js\n' > /app/entrypoint.sh && chmod +x /app/entrypoint.sh

# Expose port
EXPOSE 3000

# Start
CMD ["/app/entrypoint.sh"]
