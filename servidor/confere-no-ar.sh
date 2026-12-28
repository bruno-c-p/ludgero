#!/usr/bin/env bash
# Confere que o endereço entrega os mesmos arquivos desta pasta e que as salas respondem.
# Uso: confere-no-ar.sh https://endereco pasta/game
set -euo pipefail
soma() { sha256sum | cut -d' ' -f1; }
confere() {
  local f
  for f in index.html blood/index.html $(cd "$2" && ls js/*.js blood/*.js blood/*.css blood/*.wasm blood/*.bin blood/portas/* blood/piso/* blood/pac/* data/*.b.bin data/frota/*.b.bin gente/*.b.bin arv/*/*.b.bin 2>/dev/null); do
    [[ -f $2/$f ]] || continue # cada versão confere os que tem
    # o endereço com /index.html é redirecionado para a pasta
    [[ $(curl -fsSL --retry 2 --max-time 90 "$1/${f%index.html}" | soma) == $(soma < "$2/$f") ]] || { echo "diferente: $f"; return 1; }
  done
  if [[ -f $2/blood/partes.js ]]; then [[ $(curl -fsSL --max-time 30 "$1/blood/?partes" | soma) == $(soma < "$2/blood/index.html") ]] || { echo "diferente: blood/?partes"; return 1; }; fi
  # com _headers, o que leva a soma no endereço fica guardado por um ano; a página e os programas, nunca: senão ninguém recebe a versão seguinte
  if grep -q immutable "$2/_headers" 2>/dev/null; then
    guarda() { curl -fsSI --retry 2 --max-time 30 "$1" | grep -i '^cache-control' || true; }
    for f in blood/ blood/ponte.js js/menu.js menu.css; do [[ $(guarda "$1/$f") != *immutable* ]] || { echo "guardado por um ano: $f"; return 1; }; done
    for f in blood/jogo.wasm data/world.json; do [[ $(guarda "$1/$f") == *immutable* ]] || { echo "não fica guardado: $f"; return 1; }; done
  fi
  [[ $(curl -fsS --max-time 30 "$1/sala/") == '{"gtasl":1}' ]] || { echo 'as salas não respondem'; return 1; }
}
for i in $(seq "${TENTATIVAS:-6}"); do
  if confere "$1" "$2"; then echo "No ar e igual: $1"; exit 0; fi
  sleep 10
done
echo "O endereço não ficou igual ao commit"; exit 1
