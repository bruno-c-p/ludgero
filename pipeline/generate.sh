#!/bin/sh
set -e
cd "$(dirname "$0")/raw"
q() { python3 ../overture.py "$@"; }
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
python3 ../banks.py
python3 ../street_profiles.py
python3 ../embankments.py
python3 ../plateau.py
python3 ../cow.py
