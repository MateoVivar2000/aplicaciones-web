#!/usr/bin/env bash
# Respaldo de la base en Atlas con mongodump (MongoDB Database Tools).
# Uso:  MONGODB_URI="mongodb+srv://..." ./scripts/backup.sh
# Restaurar: mongorestore --uri "$MONGODB_URI" --drop --gzip --archive=backups/<archivo>.gz
set -euo pipefail
: "${MONGODB_URI:?Define MONGODB_URI (usa un usuario de solo lectura para respaldos)}"
mkdir -p backups
archivo="backups/gestion_tareas_$(date +%Y%m%d_%H%M%S).gz"
mongodump --uri "$MONGODB_URI" --gzip --archive="$archivo"
echo "Respaldo creado: $archivo"
