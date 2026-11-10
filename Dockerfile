# Dockerfile for Railway deployment  (FUENTE ÚNICA DE VERDAD del deploy)
#
# Frontend estático. Los placeholders {{API_BASE}} y {{CODIGO_API}} se
# reemplazan en tiempo de arranque del contenedor con las variables de entorno
# definidas en Railway. NO hay paso de build de Node (sitio 100% estático).

FROM node:20-alpine

WORKDIR /app

# Servidor de archivos estáticos
RUN npm install -g serve@14.2.0

# Copiar la aplicación
COPY . .

# Script de arranque: reemplaza placeholders y levanta el servidor estático.
# Archivos que contienen placeholders:
#   - index.html
#   - login/index.html
#   - assets/inject-sidebar.js
RUN printf '#!/bin/sh\n\
set -e\n\
echo "Replacing environment placeholders..."\n\
for file in index.html login/index.html assets/inject-sidebar.js; do\n\
  if [ -f "$file" ]; then\n\
    sed -i "s|{{API_BASE}}|${API_BASE:-}|g" "$file"\n\
    sed -i "s|{{CODIGO_API}}|${CODIGO_API:-}|g" "$file"\n\
  fi\n\
done\n\
echo "Starting server on port ${PORT:-3000}..."\n\
exec serve -s . -l "${PORT:-3000}"\n' > /app/entrypoint.sh && chmod +x /app/entrypoint.sh

# Expose port
EXPOSE 3000

# Start
CMD ["/app/entrypoint.sh"]
