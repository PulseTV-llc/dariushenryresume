#!/usr/bin/env bash
# Tests db/business-solutions on a throwaway local PostgreSQL. It never connects to Supabase or any other database.
# Needs the PostgreSQL command line tools (macOS: brew install postgresql@15). Set PG_BIN if they are somewhere else.
set -euo pipefail
export LC_ALL=C   # PostgreSQL on macOS does not start without a locale
cd "$(dirname "$0")/../db/business-solutions"
BIN="${PG_BIN:-$(dirname "$(command -v initdb || echo /opt/homebrew/opt/postgresql@15/bin/initdb)")}"
DIR=$(mktemp -d /tmp/vxbs.XXXXXX)
trap '"$BIN/pg_ctl" -D "$DIR/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"$BIN/initdb" -D "$DIR/data" -U postgres -A trust --locale=C -E UTF8 >/dev/null
"$BIN/pg_ctl" -D "$DIR/data" -o "-k $DIR -c listen_addresses=''" -l "$DIR/log" -w start >/dev/null
# env -i: no PG* variables or service files can point this at a real database
run() { env -i PATH="$PATH" "$BIN/psql" -X -q -v ON_ERROR_STOP=1 -h "$DIR" -U postgres -d postgres "$@"; }
M=20261201090000_consulting_leads
run -f test-bootstrap.sql
run -f "$M.sql"
run -f "$M.sql" 2>/dev/null          # applying it twice is safe
N=20261212090000_development_inquiries
run -f "$N.sql"
run -f "$N.sql" 2>/dev/null
if ! run -f test.sql >"$DIR/out" 2>&1; then
  grep -E 'ERROR|FAILED' "$DIR/out" >&2; echo "DATABASE TESTS FAILED" >&2; exit 1
fi
sed -E 's/^.*WARNING:  //' "$DIR/out" | grep '^ok ' || { echo "No test ran" >&2; exit 1; }
echo "$(grep -c 'WARNING:  ok ' "$DIR/out") database checks passed"
run -f "$M.down.sql"
test "$(run -tAc "select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='marketing' and c.relname like 'consulting%'")" = 0 && echo "rollback ok"
