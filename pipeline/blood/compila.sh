#!/usr/bin/env bash
# Builds everything the game needs that git does not keep: jogo.wasm, somas.js, proto.js and readouts.js. Run it after any change in game/ or blood/.
# Compiles only when the Blood code changed since the last build.
set -euo pipefail
cd "$(dirname "$0")/../.."
if ! node pipeline/blood/built.mjs 2>/dev/null; then
  [[ -d ~/.blood/toolchains/v0.0.20 ]] && PATH="$HOME/.blood/toolchains/v0.0.20:$PATH"
  if [[ -d /opt/homebrew/opt/llvm@20 ]]; then export BLOOD_CC=${BLOOD_CC:-/opt/homebrew/opt/llvm@20/bin/clang} BLOOD_WASM_LD=${BLOOD_WASM_LD:-/opt/homebrew/opt/lld@20/bin/wasm-ld}; fi
  command -v blood >/dev/null || { echo 'Blood 0.0.20 is not installed. blood/README.md, "Building", says what to install.'; exit 1; }
  key=$(node pipeline/blood/built.mjs --key)
  # Blood 0.0.20 produces a different binary from the same code when it starts from the database of another build.
  db=$(mktemp -d); trap 'rm -rf "$db"' EXIT
  (cd blood && blood build jogo --cdylib --target wasm32-unknown-unknown --opt 3 --db "$db/db" -o "$db/jogo.wasm")
  cp "$db/jogo.wasm" game/blood/jogo.wasm
  node pipeline/blood/built.mjs --record "$key"
fi
node pipeline/blood/versao.mjs
