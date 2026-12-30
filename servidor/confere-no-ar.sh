#!/usr/bin/env bash
set -euo pipefail
checksum() { sha256sum | cut -d' ' -f1; }
matches() {
  local f
  for f in index.html blood/index.html $(cd "$2" && ls js/*.js blood/*.js blood/*.css blood/*.wasm blood/*.bin blood/portas/* blood/piso/* blood/pac/* data/*.b.bin data/frota/*.b.bin gente/*.b.bin arv/*/*.b.bin 2>/dev/null); do
    [[ -f $2/$f ]] || continue
    [[ $(curl -fsSL --retry 2 --max-time 90 "$1/${f%index.html}" | checksum) == $(checksum < "$2/$f") ]] || { echo "different: $f"; return 1; }
  done
  if [[ -f $2/blood/partes.js ]]; then [[ $(curl -fsSL --max-time 30 "$1/blood/?partes" | checksum) == $(checksum < "$2/blood/index.html") ]] || { echo "different: blood/?partes"; return 1; }; fi
  if grep -q immutable "$2/_headers" 2>/dev/null; then
    cache_header() { curl -fsSI --retry 2 --max-time 30 "$1" | grep -i '^cache-control' || true; }
    for f in blood/ blood/ponte.js js/menu.js menu.css; do [[ $(cache_header "$1/$f") != *immutable* ]] || { echo "cached for a year: $f"; return 1; }; done
    for f in blood/jogo.wasm blood/mundo.json data/world.json; do [[ $(cache_header "$1/$f") == *immutable* ]] || { echo "not cached: $f"; return 1; }; done
  fi
  [[ $(curl -fsS --max-time 30 "$1/sala/") == '{"gtasl":1}' ]] || { echo 'the rooms do not answer'; return 1; }
}
for i in $(seq "${TENTATIVAS:-6}"); do
  if matches "$1" "$2"; then echo "Live and identical: $1"; exit 0; fi
  sleep 10
done
echo "The address does not match the commit"; exit 1
