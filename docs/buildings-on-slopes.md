# Buildings on slopes

How a building meets the ground, and what to run when the city or the terrain changes.

## The rules

| Rule | Where |
|---|---|
| The floor starts from five ground samples: four corners and the middle of the front. `alt` in the block file moves it from there | `floorAt` in `pipeline/ground.mjs` |
| Where the ground climbs more than 0.45 m above the floor, a level pad is cut around the building, with a bank behind it | `make_pads` in `pipeline/pads.py` |
| Below a building longer than 30 m, the yard is filled by up to 3 m | `make_pads` |
| Ground under pavement, poles, street furniture, water and raised driveways never moves, because those meshes have fixed heights | `pipeline/baked_ground.mjs`, `pipeline/raised_yards.mjs` |
| If the pad is not enough because a street holds the ground, the floor rises to the street. A house whose front would then hang gets a terrace with stairs. A town house with a garage never rises above its driveway | `lift_floors` in `pipeline/pads.py` |
| More than 1 m of wall below the floor gets a plinth. More than 2 m gets a lower storey: door, garage or windows on a house, pilasters on a shed | `buildBase` in `pipeline/foundations.mjs` |
| The solid part of a wall goes down to the ground, so nobody walks through the base | `buildBase` |
| Lots on steep ground are grass and earth instead of paving | `pipeline/steep_lots.py` |

## Running it

Needs `numpy`, `scipy`, `Pillow` and `deflate`.

```sh
python3 pipeline/pads.py --dry      # counts only, writes nothing
python3 pipeline/pads.py            # height.bin and the floor offsets
node pipeline/foundations.mjs       # bases; safe to repeat
node pipeline/blocks.mjs <blocks>   # list and far copies of the blocks that changed
node pipeline/blood/world.mjs
python3 pipeline/steep_lots.py      # after skin.mjs, which paints the lots again
python3 pipeline/blood/small_copies.py
python3 pipeline/blood/ground_tiles.py
python3 pipeline/blood/recompress.py game/arv/q game/blood/chao game/data/height.bin
pipeline/blood/compila.sh
```

`pads.py` keeps every floor where it is unless a rule moves it. Running it again on terrain it already changed moves a few more points.

`pipeline/cidade/assemble.py` runs `foundations.mjs` for the block it builds.
