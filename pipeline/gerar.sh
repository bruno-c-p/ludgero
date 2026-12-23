#!/bin/sh
# Refaz game/data a partir dos dados brutos. "gerar.sh mapa" baixa de novo o OpenStreetMap/Overture antes.
set -e
cd "$(dirname "$0")/raw"
q() { python3 ../q.py "$@"; }
if [ "$1" = mapa ]; then
  q theme=buildings/type=building bld id,height,num_floors,subtype,class,names,sources
  q theme=base/type=land_cover cover id,subtype
  q theme=base/type=land_use landuse id,subtype,class,names
  q theme=places/type=place poi id,names,confidence,addresses,basic_category
  q theme=transportation/type=segment seg id,subtype,class,names,road_surface,road_flags
  q theme=base/type=water water id,subtype,class,names
fi
mkdir -p dem
for x in $(seq 5950 5958); do for y in $(seq 9532 9541); do
  [ -s dem/$x-$y.png ] || curl -sf --retry 3 -o dem/$x-$y.png https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/$x/$y.png
done; done
[ -s sat.npz ] || python3 ../sat.py
python3 ../build.py
python3 ../margem.py
python3 ../perfil_ruas.py
python3 ../barranco.py
python3 ../plato.py
python3 ../vaca.py
