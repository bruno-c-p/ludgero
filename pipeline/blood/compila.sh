#!/usr/bin/env bash
# A Blood 0.0.20 gera outro binário do mesmo código quando parte do banco de outra compilação.
set -euo pipefail
cd "$(dirname "$0")/../../blood"
banco=$(mktemp -d); trap 'rm -rf "$banco"' EXIT
blood build jogo --cdylib --target wasm32-unknown-unknown --opt 3 --db "$banco/db" -o "$banco/jogo.wasm"
if [[ ${1:-} == --confere ]]; then
  cmp "$banco/jogo.wasm" ../game/blood/jogo.wasm && { echo 'jogo.wasm é deste código'; exit 0; }
  echo 'game/blood/jogo.wasm não saiu deste código. Roda pipeline/blood/compila.sh e grava no commit o que mudar.'; exit 1
fi
cp "$banco/jogo.wasm" ../game/blood/jogo.wasm
node ../pipeline/blood/versao.mjs
