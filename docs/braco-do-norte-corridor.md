# Map north to Braço do Norte

The world ends at z = -3196. The center of Braço do Norte is at 28°16'30"S 49°09'57"W, which is x = 1007, z = -5720. That coordinate is the one on [Wikipedia](https://pt.wikipedia.org/wiki/Braço_do_Norte), and it falls about 180 m from the Igreja Matriz de Braço do Norte stored in `pipeline/raw/poi.json.gz`.

The map grows in strips of 2048 m, the size `south.py` and `join_south.mjs` already use. [`world_bounds.py`](../pipeline/world_bounds.py) names the regions:

| Region | North edge | World height | Elevation tiles | New buildings in the stored map |
|---|---|---|---|---|
| `current` | z = -3196 | 10240 m | 54 | |
| `braco-corridor` | z = -5244 | 12288 m | the same 54 | 6465 |
| `braco-do-norte` | z = -7292 | 14336 m | 60 | 3283 more, cut at z = -5720 |

```sh
python3 pipeline/elevation_tiles.py braco-corridor --dry-run
```

The dry run downloads nothing. `build.py` and `dem.py` still use `current`.

## Next: the playable corridor

The first strip, from z = -3196 to z = -5244. The player leaves São Ludgero on Rodovia Daniel Bruning at (2514, -3036), passes (2164, -4292) and enters Avenida Felipe Schmidt near (1803, -4679). The strip ends at the southern part of the avenue, about 320 m before the church.

It is done when a car drives that route in both directions with ground, buildings, traffic and the map screen, and nothing changes south of z = -3196 except the join.

1. **Engine limits.** Two packed positions do not fit a world 12288 m tall. Both clamp without an error, so the far south would be drawn in the wrong place.
   - `aperta_lugar` in `folhas.blood` and `lugar_` in `sombreado.blood` hold 22 bits at 400 steps per meter, which ends at 10485 m.
   - The lamps in `noite.blood` and `lampada` in `sombreado.blood` hold 16 bits at 6 steps per meter, which ends at 10922 m.
   - Lower the two scales and add a test at the south edge of the taller world. 288 and 4 steps per meter also fit the 14336 m of the last region.
2. **One origin.** `Z0` = -3196 is written by hand in `mundo.blood`, `sombreado.blood`, `mapa.js`, `recovery.js`, `world.mjs`, `join_south.mjs` and `south.py`, and `hills.mjs` assumes the horizon starts at -6000. Moving `Z0` north adds four rows of chunks before the existing ones, so every chunk number goes up by 64. Give these files one source for the bounds before moving it.
3. **Source data.** The satellite box in `sat.py` stops at z = -3503, so it needs a new download that reaches the strip. The stored streets, buildings and relief already cover it.
4. **Build and join the strip.** In a separate checkout, set `CURRENT` in `world_bounds.py` to `braco-corridor`, which moves both the north edge and the horizon. Run `build.py`, then `banks.py`, `street_profiles.py` and `embankments.py`. Join it at the north edge with a general version of `south.py` and `join_south.mjs`, which today only join to the south. Check that height, streets, river level and curbs match at the join.
5. **Playtest and cost.** Drive the corridor, and measure download size, memory and frame time on a weak phone before and after.

Step 1 is a small pull request of its own and does not depend on the data. Steps 2 and 3 can run in parallel. Step 4 needs both.

## After the corridor

The last strip brings the center, the church and the city hall. It needs a new Overture download, because the box in `overture.py` ends at z = -5720. The 10 m relief ends at z = -5913 and starts to fade out 400 m before that, so the north of the city uses the coarser elevation tiles unless the relief is extended.
