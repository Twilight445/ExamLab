#!/bin/sh
set -eu
dest=apps/web/src/lib/supabase/database.types.ts
tmp=$(mktemp "$dest.XXXXXX")
trap 'rm -f "$tmp"' EXIT
supabase gen types --lang typescript --schema public > "$tmp"
grep -q 'export type Database' "$tmp"
pnpm --filter web exec prettier --parser typescript --write "$PWD/$tmp"
mv "$tmp" "$dest"
