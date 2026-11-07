#!/bin/bash
# Railway startup script - Replace environment placeholders in static files

set -e

echo "🔧 Replacing environment placeholders..."

# Files to process
FILES=(
  "login/login.html"
  "assets/inject-sidebar.js"
)

for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "Processing $file..."
    # Replace placeholders with actual environment variables
    sed -i "s|{{API_BASE}}|${API_BASE:-}|g" "$file"
    sed -i "s|{{API_KEY}}|${API_KEY:-}|g" "$file"
  else
    echo "Warning: $file not found"
  fi
done

echo "✅ Environment placeholders replaced"
echo "🚀 Starting server on port ${PORT:-3000}..."

# Start the server
exec npx serve -s . -l "${PORT:-3000}"