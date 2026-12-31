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
| The stairs of a terrace go down along the front or straight out of it, whichever way meets no wall, porch or neighbour, until the ground under the last step. A terrace with no such way gets no stairs | `treads` and `buildBase` in `pipeline/foundations.mjs` |
| More than 1 m of wall below the floor gets a plinth. More than 2 m gets a lower storey: door, garage or windows on a house, pilasters on a shed | `buildBase` in `pipeline/foundations.mjs` |
| The solid part of a wall goes down to the ground, so nobody walks through the base | `buildBase` |
| Lots on steep ground are grass and earth instead of paving | `pipeline/steep_lots.py` |

## Running it

Needs `numpy`, `scipy`, `Pillow` and `deflate` in the Python that `PYTHON` names (default `python3`).

```sh
pipeline/slopes.sh                  # everything below, in order
python3 pipeline/pads.py --dry      # counts only, writes nothing
```

| Step | Writes |
|---|---|
| `pipeline/pads.py` | `game/data/height.bin` and the floor offset (`alt`) in `game/arv/q/*.bin` |
| `pipeline/foundations.mjs [blocks]` | bases, terraces and stairs in `game/arv/q/*.bin` |
| `pipeline/detail.mjs` | yards, fences, signs and the rest of the [street detail](city-detail.md) in `game/arv/q/*.bin`. `foundations.mjs` removes it, so it always runs after |
| `pipeline/blocks.mjs <blocks>` | `game/arv/q/longe/*.bin` and `game/arv/q/lista.json` |
| `pipeline/blood/world.mjs` | `quadras.json`, `mundo.json` and `guias.bin` in `game/blood` |
| `pipeline/steep_lots.py` | `game/blood/quintal.webp`. Run it again after `skin.mjs`, which paints the lots |
| `small_copies.py`, only the yard photo | `quintal.*.webp` and `light/yard.webp` |
| `pipeline/blood/ground_tiles.py` | `game/blood/chao/*.bin` |
| `pipeline/blood/recompress.py` | the same files, smaller |
| `pipeline/restore_same.py` | puts back the committed bytes of files whose content did not change |
| `pipeline/blood/compila.sh` | packs, `.b.bin` copies and `jogo.wasm` |

Every step can run again on its own output. `pads.py` marks the buildings it settled with `lift` in the block file and does not raise them twice. A block that `pipeline/cidade/assemble.py` builds again has no mark, so the next run settles it.

After merging a branch that also changed the generated files, take `game/` and `pipeline/blood/packs.json` from the same side, whole, and run `pipeline/slopes.sh`. With `packs.json` from another moment, `versao.mjs` takes old packs for new ones; `node tests/blood/pacotes.mjs` catches it.

## The corridor to the north

The houses north of `world.json`'s `north.z` are not in block files: `Loose` in `avulsas.blood` draws them with the floor at the highest corner and the walls down to the lowest, so the ground never covers them. These steps leave that ground and `game/blood/north` alone.
