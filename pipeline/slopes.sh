#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PYTHON=${PYTHON:-python3}
"$PYTHON" -u pipeline/pads.py
node pipeline/foundations.mjs
node pipeline/detail.mjs
names=$(ls game/arv/q/*.bin | sed 's#.*/##; s#[.]bin$##')
for k in 0 1 2 3 4 5 6 7; do
  node pipeline/blocks.mjs $(echo "$names" | awk "NR % 8 == $k") >/dev/null &
done
wait
node pipeline/blocks.mjs $(echo "$names" | head -1) | tail -1
node pipeline/blood/world.mjs
"$PYTHON" pipeline/steep_lots.py
"$PYTHON" -c "import sys; sys.path.insert(0, 'pipeline/blood'); import small_copies as s; s.ground(f'{s.GAME}/blood/quintal.webp'); [s.light(t) for t in s.LIGHT if t[1] == 'yard']"
"$PYTHON" pipeline/blood/ground_tiles.py
"$PYTHON" pipeline/blood/recompress.py game/arv/q game/blood/chao game/blood/guias.bin game/data/height.bin
"$PYTHON" pipeline/restore_same.py
pipeline/blood/compila.sh
