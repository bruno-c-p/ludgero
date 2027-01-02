#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
stale=()
for name in game server; do node pipeline/blood/built.mjs "$name" 2>/dev/null || stale+=("$name"); done
if [[ ${#stale[@]} -gt 0 ]]; then
  [[ -d ~/.blood/toolchains/v0.0.28 ]] && PATH="$HOME/.blood/toolchains/v0.0.28:$PATH"
  if [[ -d /opt/homebrew/opt/llvm@20 ]]; then export BLOOD_CC=${BLOOD_CC:-/opt/homebrew/opt/llvm@20/bin/clang} BLOOD_WASM_LD=${BLOOD_WASM_LD:-/opt/homebrew/opt/lld@20/bin/wasm-ld}; fi
  command -v blood >/dev/null || { echo 'Blood 0.0.28 is not installed. blood/README.md, "Building", says what to install.'; exit 1; }
  db=$(mktemp -d); trap 'rm -rf "$db"' EXIT
  build() { (cd blood && blood build "$1" --cdylib --target wasm32-unknown-unknown --opt 3 --db "$db/$1" -o "$db/$1.wasm"); }
  key=$(node pipeline/blood/built.mjs server --key)
  build worker & worker=$!
  if [[ " ${stale[*]} " == *' game '* ]]; then
    game_key=$(node pipeline/blood/built.mjs game --key)
    build jogo
    cp "$db/jogo.wasm" game/blood/jogo.wasm
    node pipeline/blood/built.mjs game --record "$game_key"
  fi
  wait "$worker"
  if ! cmp -s "$db/worker.wasm" servidor/src/server.wasm; then
    [[ -z ${CI:-} ]] || { echo '::error::servidor/src/server.wasm is not what this Blood code builds. Run pipeline/blood/compila.sh and commit it with servidor/src/server.json'; exit 1; }
    cp "$db/worker.wasm" servidor/src/server.wasm
    chmod 644 servidor/src/server.wasm
  fi
  node pipeline/blood/built.mjs server --record "$key"
fi
node pipeline/blood/versao.mjs
