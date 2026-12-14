#!/usr/bin/env bash
# Prueba las migraciones, el seed y los tests pgTAP en un Postgres común (sin Docker).
# Uso: scripts/db-harness/run.sh [host-socket] [puerto]   (por defecto /tmp/pg y 54399)
# Requiere: un Postgres 15+ corriendo, la extensión pgtap instalada y pg_prove.
set -euo pipefail
cd "$(dirname "$0")/../.."
H="${1:-/tmp/pg}"; P="${2:-54399}"
PSQL=(psql -h "$H" -p "$P" -U postgres -v ON_ERROR_STOP=1 -q)
"${PSQL[@]}" -d postgres -c "drop database if exists pedidos_test" -c "create database pedidos_test"
for r in anon authenticated service_role; do "${PSQL[@]}" -d postgres -c "drop role if exists $r" 2>/dev/null || true; done
"${PSQL[@]}" -d pedidos_test -f scripts/db-harness/supabase-stub.sql
"${PSQL[@]}" -d postgres -c "alter database pedidos_test set search_path = public, extensions"
for f in supabase/migrations/*.sql; do echo "→ $f"; "${PSQL[@]}" -d pedidos_test -f "$f"; done
echo "→ seed.sql"; "${PSQL[@]}" -d pedidos_test -f supabase/seed.sql
pg_prove -h "$H" -p "$P" -U postgres -d pedidos_test supabase/tests/*.test.sql
