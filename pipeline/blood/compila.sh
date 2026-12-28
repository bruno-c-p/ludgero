#!/usr/bin/env bash
# Compila o jogo e amarra a página a ele. Sempre de um banco vazio: com o banco de outra compilação a Blood gera outro binário do mesmo código.
# Uso: pipeline/blood/compila.sh, ou pipeline/blood/compila.sh --confere, que não grava nada e sai com erro se o jogo.wasm não for deste código.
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
