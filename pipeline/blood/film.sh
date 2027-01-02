#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
out=${1:?usage: pipeline/blood/film.sh OUT.mp4 [--quality N] [--port N]}; shift
case $out in /*) ;; *) out=$PWD/$out ;; esac
pipeline/blood/compila.sh
[[ -d ~/.blood/toolchains/v0.0.28 ]] && PATH="$HOME/.blood/toolchains/v0.0.28:$PATH"
if [[ -d /opt/homebrew/opt/llvm@20 ]]; then export BLOOD_CC=${BLOOD_CC:-/opt/homebrew/opt/llvm@20/bin/clang} BLOOD_WASM_LD=${BLOOD_WASM_LD:-/opt/homebrew/opt/lld@20/bin/wasm-ld}; fi
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
cd blood
blood build director --cdylib --target wasm32-unknown-unknown --opt 3 -o "$work/director.wasm"
blood build video.main --opt 3 -o "$work/video"
"$work/video" "$out" --game ../game --director "$work/director.wasm" "$@"
