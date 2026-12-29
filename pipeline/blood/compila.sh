#!/usr/bin/env bash
# Blood 0.0.20 produces a different binary from the same code when it starts from the database of another build.
set -euo pipefail
cd "$(dirname "$0")/../../blood"
db=$(mktemp -d); trap 'rm -rf "$db"' EXIT
blood build jogo --cdylib --target wasm32-unknown-unknown --opt 3 --db "$db/db" -o "$db/jogo.wasm"
if [[ ${1:-} == --confere ]]; then
  cmp "$db/jogo.wasm" ../game/blood/jogo.wasm && { echo 'jogo.wasm matches this code'; exit 0; }
  echo 'game/blood/jogo.wasm was not built from this code. Run pipeline/blood/compila.sh and commit what changes.'; exit 1
fi
cp "$db/jogo.wasm" ../game/blood/jogo.wasm
node ../pipeline/blood/versao.mjs
