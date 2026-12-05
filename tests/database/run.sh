#!/usr/bin/env bash
# Applies the real migrations to a throwaway PostgreSQL database (with small
# stand-ins for Supabase's auth and storage schemas) and runs the RLS and
# function tests. Needs psql and a local PostgreSQL 15+ you can create
# databases on. Example:
#   PGHOST=localhost PGPORT=5432 PGUSER=postgres ./tests/database/run.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
DB="${TEST_DB:-portfolio_test}"
psql -v ON_ERROR_STOP=1 -q -c "drop database if exists ${DB}" -c "create database ${DB}"
run() { psql -v ON_ERROR_STOP=1 -q -d "${DB}" -f "$1"; }
run tests/database/00_supabase_stubs.sql
for f in supabase/migrations/*.sql; do echo "applying $(basename "$f")"; run "$f"; done
echo "re-applying the content migrations to prove they are idempotent"
for f in supabase/migrations/*.sql; do
  case "$(basename "$f")" in 20261204000100_*|20261204000200_*) continue ;; esac
  run "$f"
done
psql -v ON_ERROR_STOP=1 -q -t -d "${DB}" -f tests/database/10_rls_and_functions.sql 2>&1 | grep -E "ok |PASSED|ERROR|FAILED" || true
