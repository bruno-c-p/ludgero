# Map north to Braço do Norte

The published world ends at z = -5244. Its last 2048 m, north of z = -3196, are the corridor: Rodovia Daniel Bruning from São Ludgero to Avenida Felipe Schmidt. The center of Braço do Norte is at 28°16'30"S 49°09'57"W, which is x = 1007, z = -5720. That coordinate is the one on [Wikipedia](https://pt.wikipedia.org/wiki/Braço_do_Norte), and it falls about 180 m from the Igreja Matriz de Braço do Norte stored in `pipeline/raw/poi.json.gz`.

The map grows in strips of 2048 m. [`world_bounds.py`](../pipeline/world_bounds.py) names the regions:

| Region | North edge | World height | Elevation tiles |
|---|---|---|---|
| `current` | z = -5244 | 12288 m | 54 |
| `braco-do-norte` | z = -7292 | 14336 m | 60 |

```sh
python3 pipeline/elevation_tiles.py braco-do-norte --dry-run
```

The dry run downloads nothing.

## How the corridor works

The strip costs nothing to whoever stays in town: `jogo/north.blood` asks for `game/blood/north` when the 8 by 8 window of chunks first reaches it, about 1.7 km before z = -3196. The files of the town keep their content, their names and the number of every road, so ids like `v-1001` still point to the same place. The roads of the strip come after them, and they count for the version of the room.

What had to fit a world 12288 m tall:

- Positions of meshes on the GPU (`aperta_lugar` and `lugar_`): 22 bits, now at 288 steps per meter. At 400 they ended at 10485 m.
- Lamps (`noite.blood` and `lampada`): 16 bits, now at 4 steps per meter. At 6 they ended at 10922 m.
- The origin: `Z0` in `mundo.blood`, `MUNDO` in `sombreado.blood`, `mapa.js` and `recovery.js`. The generators read it from `world.json`.
- The map screen had more different ground squares than its 16-bit index holds. `map.mjs` now stores equal squares once.

The first two also fit 14336 m. Messages between players and saves hold plain meters, so they have no limit to raise.

## Adding a strip to the north

1. In `world_bounds.py`, set `current` to the new bounds. The satellite box and the elevation tiles come from there.
2. In a copy of the repository, run `sat.py`, `build.py`, `banks.py`, `street_profiles.py` and `embankments.py` from `pipeline/raw`, then `gullies.py` on `game/data`. This builds the 8192 m window at the north end.
3. `python3 pipeline/north.py <published game/data> <window game/data> game/data game/blood/north` joins it. It stops if a road that reached the old edge does not go on.
4. In another copy, with the joined data, `MAP_WINDOW=north MAP_UNTIL=<old edge + 252> node pipeline/blood/skin.mjs` records the pavement of the strip. In the old game only this window has it. `node pipeline/blood/join_north.mjs <published copy> <recorded copy> .` brings it over.
5. `world.mjs`, `ground_tiles.py`, `hills.mjs` and `map.mjs` in `pipeline/blood`, then `compila.sh`.
6. `node --test tests/propriedades/north.test.mjs` and `node tests/blood/north.mjs` drive it.

The tools and `north.blood` hold one strip, the one north of `TOWN_Z0`. For the next one, either rebuild that strip 4096 m tall, with `NORTH = 8`, or teach `north.blood` to hold two. Two is better for whoever only goes to the first.

## Still missing for Braço do Norte

- **Map data.** The box in `overture.py` ends at z = -5720, so the center, the church and the city hall need a new Overture download. The 10 m relief ends at z = -5913 and fades out 400 m before that. North of it the ground comes from the coarser elevation tiles, unless the relief is extended.
- **Landmarks.** Nothing in the strip was made by hand. Its buildings have the real footprint and position, and invented walls.
- **Street detail.** Wires, walls, signs, shop windows, planted trees and the grass along the sidewalks are recorded by `detail.mjs`, `weeds.mjs` and `verges.mjs`, which only the town has.
- **Life.** Deliveries, shops, fixed parked cars and people with a role are all in town.
