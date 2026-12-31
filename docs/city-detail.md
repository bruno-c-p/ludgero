# City detail

What `pipeline/detail.mjs` adds to the finished city blocks, and how to run it.

It reads the finished block files, so it also reaches the 375 blocks whose street sheets are not in the repository. It adds meshes marked `detail` and never edits what is already there. Everything is chosen by a seed taken from the position of the building, so the same city always comes out.

## The rules

| Rule | Which buildings | Where |
|---|---|---|
| Beaten-earth yard, drive to the road, fence or hedge with an open gate, two to five yard things | houses in `b_sitio`, `b_resto` and `z_gap` blocks with grass around them | `yards.mjs`, `props.mjs` |
| Earth strip around the walls | farm sheds over 90 m² | `drawApron` |
| Feed silos | poultry and pig houses | `silos` |
| Windows, side door, base course, downpipes | a wall that faces a street with 6 m or more of nothing on it (5 m on a farm) | `walls.mjs`, `faces.mjs` |
| Pilasters, high windows, roller door, base course | sheds | `walls.mjs` |
| Parapet, water tank, air conditioning, solar panels, antenna, stair box | flat roofs in town with nothing on them | `roofs.mjs` |
| Translucent strips and vents | sheds with a sheet roof over 260 m² | `roofs.mjs` |
| Name sign, awning, cross | buildings next to a named place in `pipeline/raw/poi.json.gz`, and the shops of `comercio.blood` | `places.mjs`, `signs.mjs`, `letters.mjs` |
| Sidewalk and curb, lot stakes, for-sale signs, houses under construction | residential streets with grass on both sides of the curb line | `lots.mjs` |
| Railing, stands, floodlights, gate sign, flagpoles, price totems | named landmarks | `landmarks.mjs` |
| Last steps down to the ground | entry stairs that end above it | `steps.mjs` |

Three more rules edit the finished blocks and live in `pipeline/repair_blocks.mjs`: near-black tile roofs become terracotta or aged tile (about one in six stays dark), a front fence opens where a street crosses it, and the lines of a pitch face up.

Nothing is placed in a street, on a sidewalk, in water, on a pitch, on a parking spot, within the reach of a shop of `comercio.blood`, in front of a door, in the ring a person needs to walk around a house, or on the way from a door or garage to its road: those ways are reserved before the first fence. `tests/propriedades/city_detail.test.mjs` checks it.

## What it costs, and where

- A repeated shape is stored once per block and placed many times.
- Small parts sit after `l` in the index list, so the far version of the block leaves them out.
- The blocks of the opening (`pipeline/blood/startup_files.json`) get no yards, walls or roofs, and the ones the opening loads in their far version keep that file as it was.
- The walls of the blocks themselves are split between `quadras.json` and `far_walls.bin` by `world.mjs`; the detail is in neither. Its collision travels in the block file, in `props`: `[x, z, cos, sin, half length, half width, base, top]`, heights from the ground. `Cidade.put_props` installs it when the near version of the block arrives. `drawn_solids.mjs` skips meshes marked `detail`.
- Tall grass does not grow on drawn ground, nor on pitches (`relva_em` in `capim.blood`).

## Running it

Needs `Pillow` in the Python that `PYTHON` names, to read which lots are paved.

```sh
node pipeline/detail.mjs --dry --names   # counts and signs only, writes nothing
node pipeline/repair_blocks.mjs          # only after building blocks again
pipeline/slopes.sh                       # pads, foundations, detail, far versions, lists and packs
```

`slopes.sh` runs the steps in order. A second run changes nothing. `foundations.mjs` and `repair_blocks.mjs` remove the detail of the blocks they rewrite, so never stop between them and `detail.mjs`.
