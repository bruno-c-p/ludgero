#!/bin/bash
# tests/foto.sh cenario.js saida.jpg [largura altura] — roda o cenário no jogo desta pasta e monta as fotos numa imagem só
cd "$(dirname "$0")/.."; export CHROME=${CHROME:-$(ls /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)}; T=$(mktemp -d)
python3 tests/play.py "$T/f" "$1" ${3:-1280} ${4:-720}; F=$(ls -v "$T"/f[1-9]*.jpg); N=$(echo "$F" | wc -l)
if [ "$N" = 1 ]; then cp "$F" "$2"; else python3 tests/mm.py "$2" $F; fi; rm -r "$T"
