#!/bin/bash
# Railway startup script - Replace environment placeholders in static files

set -e

echo "🔧 Replacing environment placeholders..."

# Validar que las variables de entorno requeridas estén definidas
if [ -z "${API_BASE}" ]; then
  echo "❌ ERROR: Variable de entorno API_BASE no está definida en Railway."
  echo "   Configura API_BASE en las variables del servicio Railway."
  echo "   Ejemplo: https://tu-backend.up.railway.app"
  exit 1
fi

if [ -z "${CODIGO_API}" ]; then
  echo "⚠️  WARNING: Variable de entorno CODIGO_API no está definida."
  echo "   Si el backend requiere API Key, configúrala en Railway."
fi

echo "✅ API_BASE configurado: ${API_BASE}"
echo "✅ CODIGO_API configurado: ${CODIGO_API:+(oculto)}"

# Files to process
FILES=(
  "index.html"
  "login/index.html"
  "assets/inject-sidebar.js"
)

for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "Processing $file..."
    # Replace placeholders with actual environment variables
    sed -i "s|{{API_BASE}}|${API_BASE}|g" "$file"
    sed -i "s|{{CODIGO_API}}|${CODIGO_API}|g" "$file"
  else
    echo "Warning: $file not found"
  fi
done

echo "✅ Environment placeholders replaced"
echo "🚀 Starting server on port ${PORT:-3000}..."

# Start the server
exec npx serve -s . -l "${PORT:-3000}"