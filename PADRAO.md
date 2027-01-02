# Game conventions (read before changing anything)

> The game is now the Blood version (`blood/README.md`). The parts here about three.js, `core.js`, materials and shader programs apply to `pipeline/gerador/`, the old game kept as the tool that records the map. The parts about finish, limits, vehicles, color and the city apply to both. The tests `tests/foto.sh` and `tests/webgpu.mjs` are gone: they are in commit `0eb5570`.

An open world of São Ludgero, Santa Catarina, in the browser. Text the player sees or hears is in Brazilian Portuguese; code and documentation are in English, following [CONTRIBUTING.md](CONTRIBUTING.md). Free sandbox: **no story and no score**. The motorcycle deliveries are optional. Money is for using the shops and for buying and repairing vehicles for the garage, and anyone who runs out earns enough to continue. The target finish is a street photo: everything the player sees from 2 meters away needs relief, thickness and wear. A smooth box, a stretched texture, a floating object or obvious repetition does not pass.

## Technique
- Three.js 0.187 in `pipeline/gerador/vendor`, ES modules with no build step and no new dependencies. Only assets with a free license recorded in `game/mat/LICENCAS.csv` get in (CC0, MIT, CC BY, Apache-2.0). Google imagery is only for looking at, never for using.
- Meters. Origin at the Igreja Matriz, x = east, z = south, y = up. `H(x,z)` ground height, `surf(x,z)` ground type (1 asphalt, 2 paving block, 3 dirt, 4 sidewalk, 5 building, 6 water, 8 square, 0 everything else), `along(rua,d)` point and direction on a street, `addSolid` car collision and closed volume. Whoever is on foot collides with the drawn mesh: every new solid mesh goes through `maciça(malha)` in `bodies.js` (repeated part: `maciça(geometria, matriz)`), and `tests/robo.sh` must report 0 for `dentro`. The sidewalk is 0.17 m above `H`, the street 0.05 m.
- Static geometry: `Geo` in `core.js` (`G.col` linear color through `hex()`, `G.par=[type,seed,width,height]`, `G.box/cyl/sph/quad/tri/torus`, `G.m` matrix). Buildings go into the mesh of their 256 m block (`W.geo(x,z)`), so new geometry there costs no draw call. The material types are in the `FC` shader in `buildings.js`: 1 wall with windows, 2 shop window, 3 metal, 4 smooth, 5/6 brick, 10 roof tile, 11 metal roofing, 12 concrete slab, 13 wood, 14 glass, 20 sign, 22 polished metal, 23 lamp, 24 plastic.
- Repeated object: `InstancedMesh`, with a simple version or distance culling.
- Materials: `std()`/`hook()` in `core.js`, with a unique `key`. Shared uniforms in `U` (`uTime`, `uNight`, `uWet`, `uSun`, `uNoise`). Everything has to work at night and in the rain.

## Limits
- Street view downtown: up to 900 draw calls and 3 million triangles, shadows included. Loading up to 15 s on an ordinary laptop. All of `game/` below 20 MB.
- Everything respects the quality `q` (0 light, 1 medium, 2 high).
- New vehicle (the format is in "Vehicle spec", at the end): each one is `nome.bin`, what is seen from the street, and `nome.perto.bin`, the detail and interior, which only downloads when someone comes within 32 m. Limits, enforced by `npm run assa` and by `node pipeline/frota/check.mjs nome`: a car with 306 thousand triangles in total, 33 thousand in the middle mesh, 4.5 thousand in the far one, 0.75 MB for the street file and 2.4 MB for both; a motorcycle with 112, 21 and 3 thousand, 0.35 and 0.8 MB. At any time, 8 different cars and 4 different motorcycles drive the streets. Do not park a new vehicle near the square: it would download during startup.
- A new mesh in `game/arv`, `game/arv/q` or `game/data/frota` goes through `node pipeline/pack.mjs arquivo.bin`: it ends up at a third of the size without losing anything, and whatever reads it with `gunzip()`, `glb()` or `Frota` already unpacks it. `npm run assa` and `assemble.py` do this at the end.
- City block: `assemble.py` already rebuilds the far version and `game/arv/q/lista.json` (`node pipeline/blocks.mjs NOME`). The game discovers the blocks through that list; there is no name to add in the code. Conflict in the list or in `q/longe/`? Run `node pipeline/blocks.mjs` with no names. The mesh is only in the scene less than 460 m from the player; wall, footprint and light always apply. For a test that depends on all of them, `?test=1` already opens with everything, and `T.Quadras.prontas()` waits for what is missing (`&aos_poucos=1` turns on arrival by distance).

## Only what is visible
- Every other frame, `occlusion.js` reads the reduced depth of what was drawn, and whatever is entirely behind it is not drawn. It only works with `?tapa=1`. It applies automatically to batches, terrain and trees. Something new and static that does not go into a batch asks `tapada(cam, x0, y0, z0, x1, y1, z1)`, with a box that contains all of it, before adding itself to that frame's scene.
- Cutout foliage: a material with `folha2()` and, next to the mesh, `previa(malha)`. The `fc` must end with the cutout ready in `diffuseColor.a`. That `previa` is the first thing in the frame, before the walls, so nothing gets painted behind the canopy.
- Changed a material or shader program? Run `node tests/webgpu.mjs` before merging: WebGPU, the default in Chrome on the Mac, rejects things WebGL accepts (code after a stray `return` in `main`, for example). When measuring with `&gpu`, check that `gpu` is still in the address: if a program fails, the page reloads itself in WebGL.
- To compare: `?medir&par=com descarte,sem previa,folha depois` alternates each version with the normal game in the same run and gives the median difference (`dif`, in ms; if `meio` does not cross zero, it is real). `&cena=bairro noite&em=x,z,ângulo` chooses the place, and `?tapa=1` turns on culling, which is off by default because the processor time it spends nearly equals what it saves. `?previa=0` turns off two-pass foliage; on touch screens it starts off until it is measured on a phone, and `?previa=1` turns it on.

## Scanned materials
`pipeline/gerador/js/mat.js` loads 31 layers (list and real size in `pipeline/materials.py`) in two stacks, `uPm` (color + roughness) and `uPn` (normal x, y, occlusion, height), available in EVERY material made with `std()`/`hook()`:
- `esc(camada, metros)` fills `mA` and `mB`; `escR` does the same without visible repetition (it rotates and shifts the material in each patch; `escD` only shifts, for tiles and boards; `escL` randomizes each hexagonal paving block); `rel(camada)` returns the color divided by the mean, to multiply by the local color.
- normal: `normal=nmap(normal, uv, (mB.xy*2.-1.)*força)` in `fn`, with the same uv passed to `esc` (use `-v` when v goes up).
- occlusion: multiply the color by `mix(1., mB.b, .8)`.
No flat color or code-generated noise where a scanned layer exists. Need another? The 48 original materials are in `/tmp/work/mat/materiais`; append to the end of the list and run only your layer. Limit of 16 textures per material (Mac): count before adding.

## Current focus
Only the surroundings of the Igreja Matriz: church, tower, square, Avenida Tombrock and the facades facing the square (a radius of about 130 m). The rest of the city is background. Real terrain from the State's aerial survey.
Yardstick: the image `/mnt/user-data/uploads/60e9fac5-image.png` (Manhattan made by agents) and the frames in `/tmp/work/v/`. Compare side by side, at eye height (1.7 m), before saying you are done.

## Color and light
The game starts in late afternoon (19:00, sun at 14° in the north-northwest, artistic license so the front of the Matriz gets side light). Photographic HDRI sky (`game/ceu`, `pipeline/skies.py`), which also provides the ambient light and reflections. Warm sun, shadows with the sky's color, light haze in the background. White, off-white, gray and sand walls are the majority; strong color only in details (door, sign, awning). Orange ceramic roof tiles, neutral dark gray asphalt, worn gray hexagonal paving blocks.

## The real city
Southern Santa Catarina, German settlement, a small and well-kept town. Masonry houses with hipped roofs, a porch, railings or a low wall with a gate, a garage with an aluminum door, split air conditioning, an antenna, a blue water tank. One- to three-story shops with a parapet, canopy, box sign, glass and a roll-up door. Buildings of about ten stories with balconies downtown. Concrete utility poles with a white-painted base and lots of wiring. Avenida Mons. Frederico Tombrock is asphalted, with a median. Sidewalks of pavers or cement, with a ramp at the garage. Green hills in the background, the Braço do Norte river to the west.

## How to test
`tests/foto.sh cenario.js saida.jpg [largura altura]` (scenario, output, width, height) runs the game without a GPU (about 30 s) and assembles the photos. Each block of the scenario is separated by `---` and only takes a photo if its text contains `shot()`. `vw(x,z,h, alvoX,alvoZ,alvoH, abertura)` puts the camera anywhere (`alvo` is the target, `abertura` the field of view). See `tests/cenarios/vista-centro.js`. `T.sky.hour=21` changes the time, and `T.G`, `T.P`, `T.R.info.render` help with measuring. A line with `ERR`, `EXC` or `>` is an error: the output must be clean.

## Sound
No sound is a recorded file: everything is computed. `blood/sound` has one recipe per sound (footsteps, impacts, bells, animals, rain), listed in `book.blood` and made with the building blocks in `signal.blood`. A worker generates them while the game loads. The engine is synthesized live by `engine.blood`, on the audio thread. [blood/README.md](blood/README.md#sound) says how the samples reach the browser. `game/js/audio.js` places each sound in the world: `sfx.nome(x, y, z)` plays at a point (no position = at the player), with distance, and muffling behind walls, inside the car and inside the church. For a new sound, write the recipe, check level and spectrum before wiring it up, and use one of the volume groups (`veic`, `amb`, `gente`, `menu`) so the control in Opções applies.

Buildings use two shader programs built from the same `FC` in `buildings.js`. The short one (`#define LISO`) draws walls, roof tiles, metal and wood; the full one also has shops, signs, reflective windows and stone. A new, heavy type gets a number above 32 and stays inside `#ifndef LISO`; a light, common type stays outside it.

## Vehicle materials

Every vehicle uses the same material (`mat(u, tipo)` in `pipeline/gerador/js/frota/index.js`) and the same reflection (`pipeline/gerador/js/frota/street.js`): a fake street with the current sky, houses, asphalt and poles, rebuilt along with the sky. It costs nothing per frame. A vehicle that builds its own material goes through `comRua(material)` and puts `fl: BRILHO` in the hook.

In the generator (`pipeline/frota/build.js`, table `T`) choose by name, without inventing metal colors:

- `pintura`: varnish over the color in the spec. A metallic color goes in the spec's `metal` list.
- `cromo`: bumper, trim, hubcap, headlight ring. `cromoR`: worn chrome. `espelho`: only the mirror glass.
- `rodaLiga`: light alloy wheel. `rodaEscura` or `liga`: dark wheel. `aluminio`, `motor`, `raio` and `bengala`: motorcycle parts. `roda`: painted steel rim. Never `cromo` or white on an alloy wheel.
- `vidro`, `vidroF`, `vidroG`: windows, from lightest to darkest. `lente` and `lenteG`: headlight. `refletor` behind the lens. `vermelho`, `ambar`, `re`: tail, turn and reverse lights.
- `borracha`, `plastico`, `preto`, `grade`, `pneu`: matte, without varnish.
- Type 22: varnished wood, for dashboard trim (example in `fusca_dentro.js`).

The fourth byte of each vertex color stores occlusion: how much sky that corner sees (on glass it is the opacity). `npm run assa` computes it by itself; to redo only that on a finished car, `node pipeline/frota/occlusion.mjs nome`. With `--panels` it only redoes the corners of panels wider than the rays reach (a truck box, for example) and gives the far mesh the mean shade of the near one, so the colour does not change with the distance. Then run `recompress.py` on the file and `versao.mjs`. The tire sits at least 1 cm inside the arch: adjust `AXLE.xd` and `AXLE.xt` in `nome_forma.js` and repeat the value in `ficha.eixo`, which is only used for drawing.

To check, take a photo inside the game, on a street: against an empty background, chrome has nothing to reflect and comes out white.

## Car seen from inside

The game has an interior camera, so the interior is seen from about 30 cm. The format is in "Vehicle interior", at the end, and the examples are `fusca_dentro.js` and `gol_dentro.js`: `carro(0)` also returns `interior`, `volante`, `limpadores` and `vivo`, and `npm run assa` writes everything to the `.bin`. The game draws the gauge faces, needles, mirrors and raindrops (`pipeline/gerador/js/cabin.js`). A car without `vivo` opens the camera the same way, without needles or mirrors. Check with `tests/foto.sh tests/cenarios/dentro.js saida.jpg`.

## Vehicle spec

Applies to `game/js/frota/catalogo.js` and the files next to it. Field names are the ones the code reads today.

```text
Catalog of the in-house fleet. Each vehicle lives in a file next to the catalog and in two .bin files in data/frota: nome.bin (what is seen from the street) and nome.perto.bin (detail and interior), which pipeline/frota writes together.
New vehicle: just replace its file, which is already in the list (null = does not exist yet). Everything that belongs to it goes in there, sound and gauges included, so two people never touch the same file.
Check with node pipeline/frota/check.mjs nome. A name not in the list: one file and one line here.
The room (servidor/src/sala.js) also reads from here: no three and no DOM in this file or in the vehicle files.
The name is lowercase, starts with a letter and has 2 to 12 letters or digits; it cannot be moto, bici or pm, which are built in.
Traffic, parking spots, map letter, sound and room read from here; the model is only downloaded when the first one appears.
  ficha    dimensions and physics. eixo = [half track at the front, at the rear]; zf = z of the front wheel; wb = wheelbase; r and tw = tire radius and width. The wheels come from here, not from the .bin
           jeito = { … } is the character: what differs from PADRAO, in physics.js (suspension, gears, torque, brakes, steering, turbo, 4x4). Every vehicle has a strength and a weakness; tests/cenarios/carros.js compares them all
  lugares  where each person sits, in meters from the car: em = body root (x, floor, hip z); quadril = hip height; costas = how far they recline; curva = how much the spine curls;
           pe = [spread, floor, ankle z, toe up]; volante = [x, y, z, radius]. 0 drives, the others are passengers
  rua      weight in traffic and parking spots (0 = does not appear by itself), up to .3; the Fusca, always on the street, goes up to .6     letra  mark on the map
  pickup: gl and sg cover only the cab; cacamba in ficha says where people can stand (format in pipeline/gerador/js/dumpster.js)
  painel   in ficha: [x, y, half distance] of the two gauges, for vehicles that use type 5
  motor    what it sounds like (the fields of TIPOS, in som/engines.js, up to 8 cylinders) and giro = [idle, rev limit, volume]; or som = name of an existing type
  mostrador  design of the dashboard seen from inside (the fields of ESTILO, in cabin.js)       moto    1 = two wheels, with a rider
```

## Vehicle interior

What `pipeline/frota/interior.js` expects from each car.

```text
carro(0) returns, besides corpo and roda:
  interior    { material: mesh }  everything that stays still in the cabin: dashboard, seats, doors, lining, pedals, levers. Holds up when seen from 30 cm
  volante     { material: mesh }  in place, in meters from the car; rotates around vivo.volante
  limpadores  [{ material: mesh }, ...]  one per wiper blade, lying at rest, in place
  vivo        what the game needs to know, written to the .bin header and read by pipeline/gerador/js/cabin.js:
    olho         [x, y, z] of the driver's eye; the passengers' come from here and from `lugares`
    volante      { c: center, n: axis pointing at the driver }
    limpadores   [{ p: pivot on the glass, n: outward normal of the glass, e: direction of the blade at rest, r: [start, end of the rubber], ang: how far it sweeps }]; a negative ang sweeps the other way
    mostradores  [{ t, c, n, r, ... }] face turned toward n. t: vel (max, passo), giro (max in thousands), gas, temp; a = [angle at zero, at the end] in radians from the top, clockwise; estilo: see ESTILO in cabin.js
                 t: 'bordo', w, h (half width and half height): trip computer; cor: 'ambar' (default) or 'vermelho'
                 t: 'luz', q: pisca | farol | oleo | bateria | freio;  t: 'lcd', w, h: orange display with the speed in digits, the fuel and the temperature
    espelhos     [{ c, n, w, h, o (1 = oval), olha: [sideways, up, field of view in degrees] }] the inside one first; olha is measured from behind the car
    pendura      [x, y, z] where the rosary swings from, if there is one
```
