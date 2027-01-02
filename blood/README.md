# Ludgero in Blood

The game, written in [Blood](https://blood-lang.org/) (0.0.28) and compiled to WebAssembly. It reads the data in `game/data` and `game/arv`, and the page uses some modules from `game/js` (sounds, menus, dialogue and vehicle specs).

It opens at `/blood/`. `?medir` runs through seven scenes by itself and shows the result in a panel you can screenshot (`game/blood/medir.js`), `?medir=trancos` does the same with where the time of a frame goes and with the worst moments: the first seconds after opening, coming back from the options, a fast drive and the approach to the concrete mixer (`game/blood/bottleneck.js`), `?tempos` shows how long each startup step took (`game/blood/tempos.js`), `?fps` shows frames per second and processor time, `?escala=0.7` fixes the resolution (the automatic quality lowers it and brings it back by itself, in `game/blood/resolution.js`; `?auto=0` turns that off), `?leve` uses the smaller photos that go to phones, `?solta` leaves the photos uncompressed on the GPU.

## What is Blood and what is JavaScript

The browser only lets WebAssembly reach the GPU, the network and the keyboard through JavaScript. That is why `game/blood/ponte.js` exists, and it only relays: it calls WebGL2, fetches files, opens images and delivers key presses. Map, meshes, physics, camera, sky, shadows, what to draw and the shaders are in Blood.

`game/blood/rede.js` does the downloading. Every address carries the file's hash (`game/blood/somas.js`), which is why `game/_headers` tells the device to keep the data for a year: the second visit only asks for the page and the `.js` and `.css` files. `pipeline/blood/versao.mjs` recomputes the hashes and must run whenever a file in `game/` changes; for a conflict in `somas.js` or in `?v=`, just run it again. What startup needs is requested as soon as jogo.wasm arrives, following the list in `pipeline/blood/startup_files.json`, which `pipeline/blood/startup_files.mjs` rebuilds, in three waves: the world, then streets and blocks, then photos and vehicles. The world is assembled while the last wave arrives, and so are streets and blocks on computers (`assemble`, in `jogo.blood`). On phones they wait for the end of it, so they do not add to the photos at the memory peak. Startup only waits for near blocks within 140 m of the square, the far version of `bairro` blocks within 400 m (`STARTUP_NEAR` and `STARTUP_FAR`, in `jogo.blood`) pavement within 160 m (`STARTUP_PAVEMENT`, in `piso.blood`), detail within 160 m (`STARTUP_DETAIL`, in `detalhe.blood`) and ground within 600 m (`STARTUP_GROUND`); the rest arrives while playing. After changing one of them, rebuild `startup_files.json`. The world stands still while files are missing, at startup and after a jump, so traffic does not depend on how long they take (`tests/propriedades/abertura.test.mjs`). In a room it keeps moving during a jump, because the others do not wait. Every device opens with the materials in `mat/c`, and on computers the ones in `mat/m` replace them, one at a time, after opening. Photos the game uses at a smaller size are already downloaded smaller: `pipeline/blood/small_copies.py` (materials, clothes, undergrowth and ground maps) and `pipeline/blood/models.py` (trees, church and objects) make the copies, and must run when the original changes. After `detail.mjs` or `skin.mjs`, run `pipeline/blood/split_chunks.py`, which separates what startup uses from what only appears far from the square. The mask of woods and fields opens at half the sides (`data/mask.m.webp`, made by `small_copies.py`), and the whole one replaces it once the game opens. `world.json`, `roads.bin` and `arv/q/lista.json` belong to the JavaScript version: `pipeline/blood/world.mjs` extracts from them only what this one uses (`mundo.json`, `guias.bin` and `quadras.json`). Finally, `pipeline/blood/recompress.py` compresses every changed `.bin` better, without touching its contents.

On a PR, CI runs `node pipeline/blood/origins.mjs <base>`: if the PR changes something a generator in `pipeline/blood` reads and does not change the output that comes from it, the check fails and names the command that rebuilds it (the table is `pipeline/blood/origins.json`). If the change does not affect the output, put the line `Gerado-ok: <generator>: <why>` in one of the PR's commits. Two things go unseen: a change only in a module of the old game that the generator does not name in the table, and a file those modules download that the table does not list.

A file that stops halfway, arrives wrong or never arrives is requested again, and if that fails the screen says so; `node tests/blood/rede_ruim.mjs` checks each case.

`game/blood/programs.js` builds the GPU programs by turn, and nothing asks about one that is still being built. Turn 0 is what loading itself draws with, turn 1 the passes of the first image, turn 2 its scene, turn 3 what can wait (`Prog.depois`), turn 4 the daytime versions. The first three are built before the city is loaded, because doing both at once made some Windows computers lose the GPU in Firefox. The GPU only finishes a program when it first draws, so while the menu covers the game one scene program makes its debut per image. A program of a later turn draws nothing until it is ready, so use `Prog.depois` only for an effect that can be missing for some frames, and check `usable()` when something else has to take its place.

The small startup files come together in packs (`game/blood/pac`), and in Safari, which has opened Brotli by itself since 18.4, the data comes in a smaller twin, `x.b.bin`. `versao.mjs` rebuilds both when a file changes (`pipeline/blood/packs.mjs`; if a lot changes, it takes about 3 minutes). If one of them fails, the usual file is used. On computers, three helpers outside the page (`game/blood/ajudantes.js`) open the photos and unpack the data, and one remains after startup. Phones have one, for data only: three that also opened photos raised Safari's memory peak. A file is unpacked only when the game is ready to take it, so at most four unpacked files wait at a time, and it comes back as a moved buffer. The helpers also find what hides behind the walls of each city block (`jogo/caps.blood`), in a second copy of `jogo.wasm` that shares nothing with the game: the block goes on screen first, and the result, which only saves drawing, arrives later. If a helper crashes or stays silent for 20 s, or 8 MB of these jobs already wait, the page does the work itself. `?ajudantes=0` turns them off and `?ajudantes=3d` asks for three, data only, for measuring. To compare: `?sem=pacotes`, `?sem=brotli`, `?sem=ajudantes`.

`game/blood/aperta.js` is the exception: it compresses each photo on the GPU itself when it arrives (BC7 and BC5 on computers, ASTC and EAC on phones), so it takes a quarter of the memory. It runs a trial first; if the GPU gets it wrong, the photos stay uncompressed.

`game/blood/aperta.js` compresses the photos on the GPU and tries each format first: on phones, without EAC the relief goes in ASTC, and without the ASTC shader the blocks come from the processor. The path used and the reason for switching appear when you tap the version number on the cover, and in the notice shown after the page closed unexpectedly.

On Android, `game/blood/aparelho.js` tests which color format the GPU can render to, and `game/blood/tabelas.js` removes from the shaders the tables like `const vec3 T[31]=vec3[31](...)`, which Mali GPUs reject: they become uniforms. Always write such a table with numbers only, so it can be parsed; `?tabelas` turns this on for any device.

A weak GPU (Mali-G57 and similar; `placaFraca`, in `game/blood/aparelho.js`) gets `#define FRACO` in every shader and a weight 4 mesh. A new shader that covers a lot of the screen gets a short path there. On an ordinary phone, a wall more than 45 m away uses its short material with full lighting (`T_LONGE`, in `turnos.blood`). `?fraco` turns this on for any device, `?fraco=0` turns it off, `?peso=1` brings back the full mesh.

A phone with a weak GPU (`WEAK_PHONE`, in `ponte.js`, which tells the engine through `jogo_weak_phone`) also holds less memory. None of it changes a computer or another phone:

- Pavement is loaded and kept only as far as that phone draws it (`Jogo.keeps_pavement`, in `piso.blood`), not as far as a computer does.
- The ground photo, the two sign photos, the license plates and the relief of the undergrowth stay at their startup size (`light_photos`, in `pintor.blood`), and the photos of trees, plants and objects go to the GPU with half the side (`#2` after the address, in `refine`). The church and the leaves keep their size: the church floor is seen from up close, and smaller leaves show. [experiments/memory/README.md](../experiments/memory/README.md) has the comparison that chose them.
- The two reverbs use impulse responses that stop where 40 dB of their energy is spent (`heard`, in `game/js/audio.js`). On every device the church reverb only has its response while the listener is indoors: a reverb costs about 10 MB for each second of response.
- Sounds stay as 16-bit samples, and each one becomes an `AudioBuffer` when something plays it and is dropped 30 s after its last use (`buf`, in `game/js/audio.js`).
- What loading leaves behind is released at once and does not wait for the collector: a downloaded file after it is copied into the engine, the helper's copy of a file it unpacked, and a raw sound after it becomes an `AudioBuffer`.

## Drawing from a worker (`?render=worker`)

Opt-in and experimental. Without the parameter, the page loads none of this code and nothing changes.

`game/blood/glremote.js` takes the place of the WebGL context in `ponte.js`. It records each call on a tape (`game/blood/glcalls.js`), and `game/blood/glworker.js` plays the tape on an `OffscreenCanvas`. Menus, input, sound, rooms and `jogo.wasm` stay on the page. One frame is one tape and one task of the worker, so half a frame never shows.

- The page never waits for the GPU. Fences and finished programs come back as messages, and the game already waits for those between frames. With three frames pending, the page skips a turn, as it does without the worker.
- The page knows the state that the game reads back (bound program, viewport, texture parameters). Asking for any other state throws, so a new `gl.getParameter` in `ponte.js` has to be added to `glremote.js`. A new WebGL function goes in the table in `glcalls.js`.
- A program that the GPU refuses, and a photo that came out blank, are known only after the game moved on. They appear in the console. The usual path asks for the blank photo again, and this one does not.
- If the worker does not start within 15 s, the page puts a new canvas in place and draws as usual. If the worker breaks while playing, the page reloads on the usual path and stays there until the tab closes. Tap the version number on the cover to see which path is in use and why.
- Android, `?custo` and `?partes` always use the usual path. The benchmarks time the GPU from the page, and nobody has tried the worker on an Android phone.

`jogo.wasm` still runs on the page, so a slow simulation step still delays the menus. `node tests/roda.mjs "render worker"` compares the picture with the usual path and tries resizing, input, a stuck worker and each failure.

| File | What it does |
| --- | --- |
| `server/`, `worker/` | the multiplayer server ([The server](#the-server)) |
| `placa/gl.blood` | the functions the bridge offers |
| `jogo/jogo.blood` | state, block loading, input and camera |
| `jogo/quadro.blood`, `pintor.blood`, `sombreado.blood` | drawing each frame, and the shaders |
| `jogo/north.blood` | the strip north of the town: when its files are asked for, how they join the world, and its buildings, raised in 256 m tiles near the player |
| `jogo/caps.blood` | the job a helper of the page runs to find what hides behind the walls of a block |
| `jogo/mundo.blood`, `cidade.blood`, `ruas.blood`, `avulsas.blood`, `bosque.blood` | terrain, buildings, streets, trees |
| `jogo/fisica.blood`, `frota.blood` | vehicles and the person on foot |
| `jogo/efeitos.blood` | rain, wet ground, lightning, smoke, dust, sparks and tire marks |
| `jogo/character.blood` | the character screen: the body that turns in front of the camera |
| `jogo/parkour.blood` | getting over things: vaulting low walls, climbing walls and parked cars, and the poses with a hand on the edge |
| `jogo/carta.blood` | the corner minimap and the street name |
| `jogo/policia.blood` | crime, stars, patrol cars, officers, punching, pistol, health and waking up afterwards |
| `jogo/chase.blood` | how an officer on foot gets around buildings: one search shared by all officers spreads from the player, a fixed amount per frame, and each officer follows the straightened path. An officer with no way to the player gives up, and walks back to the nearest patrol car that is standing still |
| `jogo/accident.blood` | what happens after a crash: twice a second it looks for wrecks, people knocked down and cars left in a lane, and sends an ambulance, a patrol car and a tow truck, which are ordinary traffic that follows `Ruas.leads` to the scene. Whoever simulates the wreck simulates the response, so a room needs no message for it |
| `jogo/rota.blood` | shortest path along the streets, used by the patrol cars |
| `jogo/entrega.blood` | motorcycle delivery: restaurants, customer draw, deadline, tip, backpack and arrow |
| `jogo/work.blood` | what the driving jobs share: where they start, the vehicle lent or owned, how hard the ride was, the card, the map marks, and when a job ends without pay |
| `jogo/trucker.blood`, `taxi.blood`, `tow.blood` | the three driving jobs: freights from the factory gates, taxi passengers, and calls for the tow truck |
| `jogo/drone.blood` | launching, flying, returning to the hand, and the arm poses |
| `jogo/relato.blood` | what the page needs to know to play sound (`game/blood/som.js` uses the current game's sounds) |
| `jogo/equilibrio.blood`, `motos.blood` | leaning, wheelies, falling and the rider's body |
| `jogo/transito.blood`, `maneuver.blood`, `vida.blood`, `povo.blood`, `gente.blood` | traffic, parked cars and people |
| `jogo/mass.blood` | evening Mass at the Igreja Matriz: its hours, how strongly it draws the people strolling in the square, and where they stand inside |
| `jogo/hours.blood` | opening hours of every shop, what a closed counter says, and where deliveries are still open |
| `jogo/visits.blood` | the day of the town: how many people each door draws at each hour, how they walk in, stand and leave, and how busy streets and traffic are. People come from the walkers that already exist, with a small allowance on top. It has its own random numbers, so a visitor never changes what the others do. Everything follows from the hour and the rain, so a room needs no message for it |
| `jogo/doorsteps.blood` | the walk from the sidewalk to each door and where people stand there, worked out with the engine's own collision by `pipeline/blood/doorsteps.mjs`. Run it again when a shop point or the walls around it change |
| `jogo/windows.blood` | how many windows are lit and how many shops have the shutter up at each hour. The wall shader reads it from two uniforms |
| `jogo/piso.blood`, `pele.blood` | asphalt, sidewalk, curb, road markings, river and grass with the game's mesh and shaders, recorded by `pipeline/blood/skin.mjs`. The street uses the fine mesh, which in the game only exists near the viewer |
| `jogo/noite.blood` | light from each street lamp and headlight, glow around the lamps, and eyes adapting to the dark |
| `jogo/turnos.blood` | night programs, which draw any hour and are the ones the game opens with, and daytime ones, without the street lamp calculation, asked for in the morning and swapped one per frame |
| `jogo/capim.blood` | mown grass in the city and tall grass in the wild, around the camera |
| `jogo/beira.blood` | tufts at the edge of the sidewalk and median, fallen leaves and the carpet of leaves under the canopy; the grass strips come from `beira.bin`, made by `pipeline/blood/verges.mjs` |
| `jogo/treino.blood` | gyms: the equipment, the exercises, the bar, and the body that gains and loses muscle |
| `jogo/comercio.blood`, `bebida.blood` | places to use on foot, money and drinks |
| `jogo/stagger.blood` | on which frames a far body gets a new pose. Hidden bodies wait and are posed on the frame they come into view; only rows with a new pose go to the GPU |
| `jogo/pombos.blood` | pigeons in the square: they peck, walk, and take flight when someone runs or a car passes |
| `jogo/cabine.blood` | inside the car: mirrors, water on the glass, wiper and rosary |
| `jogo/relogios.blood` | dashboard gauges, recorded by `pipeline/blood/gauges.mjs` from `pipeline/gerador/js/cabin.js` |
| `jogo/serra.blood` | mountains around the map, prebuilt in `serra.bin` by `pipeline/blood/hills.mjs` |
| `jogo/cantos.blood` | shadow in the corners and reflections on wet ground |
| `jogo/junta.blood` | on computers: temporal accumulation of frames, contact shadows, light in the air, sun rays, motion blur, bloom, and eyes adapting to brightness |
| `jogo/tons.blood`, `parede.blood` | walls, roofs, glass and shop windows with the game's shader, recorded by `pipeline/blood/wall.mjs` |
| `jogo/detalhe.blood` | downtown, square, street furniture and wires, recorded by `pipeline/blood/detail.mjs` |
| `jogo/lugares.blood` | places recorded by `pipeline/blood/places.mjs` |

`jogo/praca_planta.blood` copies the measurements in `pipeline/gerador/js/square_plan.js`: if the square changes there, it changes here too.

## Building

You need Blood and LLVM 20 (`clang-20` and `wasm-ld-20`; version 18 cannot read what Blood generates).

```sh
export BLOOD_CC=/usr/bin/clang-20 BLOOD_WASM_LD=/usr/bin/wasm-ld-20   # not needed on a Mac with Homebrew's llvm@20 and lld@20
(cd blood && blood check .)
pipeline/blood/compila.sh   # compiles if the code changed, and writes the hashes
```

`jogo.wasm` is not in git ([CONTRIBUTING.md](../CONTRIBUTING.md#generated-files-stay-out-of-git) says why). `compila.sh` always compiles from an empty database, because with another build's database the same code gives a different binary; this way a Mac and GitHub build the same bytes. In git every `?v=` is empty: `versao.mjs --publish` fills them in when the site is published. `pipeline/blood/built.json` records which code `jogo.wasm` came from, and the tests refuse an old one. With `--symbols`, a fault shows the function name in the console.

## Readouts

The page and the tests read the state of the engine by number: `jogo_numero(j, k)`, `jogo_veiculo(j, i, k)` and `jogo_alguem(j, i, k)`. Each number is declared once, by the comment on its arm in `mede`, `veiculo` or `alguem` (`jogo/jogo.blood`) `mede_entrega` (`jogo/entrega.blood`) or `measure_work` (`jogo/work.blood`):

```
        48 => { // nearVehicle: the vehicle the player can enter, -1 for none
```

`pipeline/blood/versao.mjs` turns them into `game/js/readouts.js`, with `GAME`, `VEHICLE` and `PERSON`, so JavaScript writes `g.n(GAME.nearVehicle)`. In a browser test the names are in `window.T`: `T.n(T.GAME.nearVehicle)`.

To add a readout, write the arm with a free number and its comment (an arm with several numbers has as many names, in order), and run `pipeline/blood/compila.sh`. An arm without a name, a number or a name used twice, and a name in JavaScript that Blood does not declare all fail in CI. `node tests/name_readouts.mjs` replaces the numbers that a branch still has with the names; [docs/scripts.md](../docs/scripts.md#testsname_readoutsmjs) says how to merge main into a branch from before them.

## Rooms

Up to 32 friends in the same city, on the server in `blood/server` ([The server](#the-server)). `game/blood/sala.js` handles the connection, the panel and the names; `blood/jogo/rede.blood` writes and reads the messages. Each car and each person on the street is simulated by a single player, the others predict the path between two updates, and the room hands it to someone else when the owner moves away or leaves. Still missing in rooms: friends' drones.

Players join through the invite link (`?sala=fusca-4821`) or by typing the code in "Com amigos" (With friends), without reloading; both go through the same `vai()`. The server creates a room for any name, so someone who types a code and finds nobody is taken out right away and told. The link still opens the room even when it is empty. The panel has a list (`data-sub`) with `slo` (code), `slab` (open rooms), `slcr` (create a room, or join the invite) and `sld` (the room). `mostra()` picks which one opens on joining and leaving, and draws everyone in the room with the look that `ola` and `chega` bring. `node tests/roda.mjs "código da sala"` checks this.

The room refuses what the game cannot do: hits from too far or too fast, a player or a car that crosses the map at once, a car taken from a distance, a flood of messages. [docs/room-limits.md](../docs/room-limits.md) has each limit and the legitimate maximum it came from. Code that moves the player without crossing the way sets `j.sala.jumped`, or the others keep seeing them where they were.

### Who hears what, and how often

Sending every update to everyone makes traffic grow with the square of the room. `Room.relay`, in `server/update.blood`, paces each pair of players by the distance between them:

| Distance | How often one hears the other |
|---|---|
| up to `NEAR`, 200 m | every update |
| up to `MIDDLE`, 900 m | about 5 per second |
| beyond | about 1 per second, for the map and the names |

- A car or person within `NEAR` of the listener arrives at once, however far its owner is.
- Parked cars and street entities are only sent when they change, so a skipped update cannot be forgotten. `paces` keeps the ids each player is owed, and the next message to them carries the latest version of each.
- A new car, a new driver or a new owner, and anything removed from the street, goes out at once. So does every message that is not `e`: joins, leaves, hits, kicks, explosions, time and rain.
- Whoever leaves or hides the page has their last state delivered first (`Room.catch_up`).
- What was held back goes out when its wait ends, even if the sender says nothing more (`Room.deliver_owed`). Players now speak too rarely to count on their next message.

`node --test tests/propriedades/room_interest.test.mjs` checks it. `node tests/room_load.mjs --port 8787 --players 32` fills a local room with simulated players and prints the traffic. `--layout crowd` puts them all in one block, and `--ground` gives them the real height of the ground, for joining them in a browser. If the ping it prints is high with the server's processor idle, the computer is busy with something else. `X_LOCAL_OBSERVABILITY=false` turns off wrangler's tracing of each message, which slows a full room down.

### When a player speaks

Cloudflare's free plan counts incoming messages, 20 to a request and 100,000 requests a day for the whole account, and never the outgoing ones. So `anda_sala`, in `rede.blood`, only sends when the others would otherwise see something wrong. One message carries everything: the player, their cars, the street they simulate and the events.

| What | When it is sent |
|---|---|
| hits, shots, explosions, taking a car, getting in or out | at once, at most every 59 ms |
| the player and the car they drive | when the prediction of whoever is nearest is off by more than `slack`: 5 cm beside them, 17 cm at 40 m, 4 m on the other side of the map |
| anything moving, even when the prediction is right | before the others stop predicting it: `car_lasts`, `person_lasts`, `walker_lasts` |
| traffic and people of the city | together with any other message. By themselves, every 0.7 s within 120 m of someone (0.25 s for a large error), every 1.2 s up to 260 m and every 2 s up to 560 m. Beyond that they never cause a message. Someone who goes indoors or leaves within 120 m of a friend is reported on the next 0.25 s |
| nothing changed | every 3 s |

- **A budget** (`BUDGET`, `REFILL`) keeps an endless pile-up from using the day's quota. As it empties the tolerance grows, up to three times, or 1.7 with someone within 40 m. Events and people on foot near someone do not wait for it.
- **The two sides must agree on how long a state holds**, or a car stops on the others' screens before its next update. The times are `HOLDS`, in `pipeline/blood/protocol.mjs`, and part of the room version.
- **A car that has just changed hands by a push** stays with its new owner for 1 s (`KEEPS`). Others who push it send the crash instead. Before, drivers stuck against the same parked car took it from each other ten times a second.

What follows from the room's hour (opening hours, how full the streets are, lights) is worked out on each screen and never sent. Who walks where is drawn by the player who simulates them, so it is sent, and the others only draw it. `--case routine --hour 18` compares the town on two screens.

`node tests/room_motion.mjs` runs real engines in the real room and prints how far off each player looks to the other: a car passing at 100 km/h, a chase, fists, shots, a theft, a ride. `--case crowd --players 32 --layout town` counts what 32 real engines send. `--ping`, `--loss` and `--seed` change the line and the route, and `LUDGERO_WASM=<file>` measures another build.

A friend gets a body only with their first position (`chega_pessoa`, in `rede.blood`), so whoever joins while a tab is hidden is not drawn at 0,0 when it comes back. On return, `jogo_catch_up` advances the clock by the time since the page hid or last heard the room's clock.

`game/blood/name_tags.js` hides the name tags that would cover a nearer one. Anyone within 20 m always keeps theirs.

Only the host changes the time and the rain. The host is whoever created the room and, while they are away, whoever has been in it the longest. A creator who returns from the same page is the host again. The server decides (`Room.host`), ignores the message from anyone else, and tells the page in `ola`, `chega` and `tchau`.

A room starts private. If its creator makes it public, it appears in "Salas abertas" (Open rooms), which comes from `GET /salas`: `{ salas: [{ sala, n, cheia, ha }] }`, with `ha` in seconds and at most 50 rooms. A single object, `Indice` (`worker/index.blood`), keeps the list. A public room reports when it opens, closes or its head count changes, renews every 2 minutes, and drops out after 5 minutes without renewing. Each IP address can request the list 60 times per minute. The page asks every 10 seconds, only while the list is visible.

The host also switches the room between public and private, and removes people. Someone removed cannot come back without reloading the page; after reloading, they can. The nickname filter is `server/nickname.blood`. `node tests/roda.mjs "salas abertas"` checks this.

### The server

The Cloudflare Worker in `servidor/` loads `servidor/src/server.wasm`, built from two packages:

| Package | What it has |
|---|---|
| `server` | every rule, with no way to reach the outside: the room, the protocol's text, limits, nicknames, telemetry, and where a request goes. A room fills an `Outbox`, a list of what has to happen |
| `worker` | what JavaScript calls (`@export`) and what it offers (`extern service Host`): send, close, keep, run SQL, set an alarm |

JavaScript keeps what only the runtime offers: `fetch`, the Durable Object classes, sockets, storage calls, `setTimeout`, and the digest that compares the telemetry key. `servidor/src/engine.js` passes text in and out and decides nothing.

- **Where state lives.** While a room is awake, all of it is in the memory of its own copy of the wasm. What must survive sleep is written at once, as before: each player in the attachment of their socket, and cars, hour, rain and the listing in the object's database. Traffic and people are not stored: on waking the room says `acordou` and the players send them again.
- **Waking, eviction and a fault are the same path.** `Session`, in `sala.js`, makes a new copy of the wasm and fills it from the sockets and the database. A trap in the wasm drops the message that caused it and takes this path, so one bad message cannot leave a room dead.
- **One copy per object.** A fault in one room does not touch another. Requests that need no state share one copy.
- **`server.wasm` is in git**, unlike `jogo.wasm`, because the jobs that test and publish the server do not build Blood. `compila.sh` builds it and `servidor/src/server.json` records the code it came from. The tests refuse an old one, and the Blood job in CI builds it again and fails if a single byte differs.
- `node servidor/compare.mjs --base <commit>` sends the same random messages, valid and not, to the room of that commit and to this one, and stops at the first difference. `node servidor/measure.mjs --base <commit>` measures the processor time of both.

### The version of the room

`PROTO` (`game/js/proto.js`) says which pages can play together. When it changes, everyone in a room has to reload after the deploy, so it changes only when the two sides would stop understanding each other. `pipeline/blood/contract.mjs` makes it from:

- `pipeline/blood/protocol.mjs`, the only place that declares the messages: kinds, fields, positions, limits, how long a state holds without another, and what the bits and codes mean. The positions that the server reads (`CAR_DRIVING`, `PLAYER_SEAT`, in `server/wire.blood`) come from it too: run `node pipeline/blood/server_tables.mjs` after changing it.
- what the real room answers, recorded by `pipeline/blood/room_table.mjs` in `blood/prova/sala_tabela.blood` (who gets each car) and `pipeline/blood/room_relay.json` (who hears each message, with the same hour and rain in every `ola`).
- the tables that ids point into: the order of the models, the parking spots, the people with a role, and the roads.

A comment, a refactor, a server limit such as how far a player sees, or a physics change leaves it alone. To change a message, edit `protocol.mjs` and the code, then run `room_table.mjs` and `versao.mjs`. Changing only the code fails in `tests/protocol.test.mjs` or `tests/propriedades/protocol.test.mjs`.

## Graphics failure recovery

When the browser takes the WebGL 2 context away, everything on the GPU is lost and the page has to reload. `game/blood/recovery.js` carries the player's place and room across that reload. It has no WebGL code. Any graphics backend can call `fail({ place, room })`, so a future WebGPU backend can use it when it falls back to WebGL 2. Today the only caller is `perdeuPlaca()` in `ponte.js`.

- **Place.** `ponte.js` samples the place once a second, after a good frame, because an exception in the middle of a frame leaves the engine unreadable. So the player can return to where they were up to one second before the failure. The next page returns the player to the same spot, on foot, with the same time of day and rain. A player who was in a vehicle, falling, or under a roof goes to the nearest free ground through `jogo_desbuga`.
- **Room.** The dead page leaves the room at once. The next page tries to join it one time, only if the address still has the same room code. The player keeps their place instead of landing beside a friend. The game stays on the cover until the player presses **Jogar**, because sound, mouse capture, and full screen need a gesture.
- **Reload limit.** The page reloads by itself at most twice in ten minutes. After that it shows **Tentar de novo**. If the browser refuses storage, nothing can count the attempts, so the button appears the first time.
- **Expiry.** The place lasts one hour and the room ten minutes. The record is spent when the game opens. Only a reload reads it: a link, a new tab, or the back button erases it.
- **Privacy.** The record is in `sessionStorage`, under `ludgero_recovery`. It holds the room code, which is already in the address, and never the nickname or the connection key. It is not sent anywhere, and the normal saves in `localStorage` are not touched.

The vehicle, wanted level, health, and current delivery are not restored.

`node --test tests/propriedades/recovery.test.mjs` checks the record. `node tests/roda.mjs "graphics recovery"` takes the context away from the real game, alone and in a room.

## Workshop

Tab, the wrench button on touch screens, or "Oficina e garagem" (Workshop and garage) in the pause menu, with the car stopped. On foot it opens on the garage, for a player who owns a vehicle. The parts are two 32-bit numbers per car (`ka` and `kb`), which travel in the room state along with the color. An original car has both at zero and goes through no extra calculation when drawn. The bits:

| Bits of `ka` | Meaning |
| --- | --- |
| 0-4 | front height (1 to 20 lower it until it almost touches the ground, 21 to 31 raise it) |
| 5-9 | rear height, same scale |
| 10-12 | camber |
| 13-15 | how far the wheel sticks out |
| 16-18 | rim |
| 19-20 | springs (original, soft, firm, track) |
| 21-23 | finish (original, smooth, metallic, matte, pearl, chrome) |
| 24-26 | window tint |
| 27-28 | engine |
| 29-31 | spoiler (0 is none) |

| Bits of `kb` | Meaning |
| --- | --- |
| 0-11 | neon color, 4 bits per channel (0 is none) |
| 12-23 | wheel color |
| 24 | whether the wheel has a color |
| 25 | pulsing neon |
| 26-28 | wheel design (0 is the original) |
| 29-31 | stereo style (0 is none; the page plays it) |

The spoiler and the new wheels only become meshes when the first car that uses them appears. The stereo's music is made in `game/blood/batida.js`, in a Worker, with up to 1 MB per style; it leaves memory 15 s after nobody can hear it.

`game/blood/oficina.js` puts a dot over each part of the car (height, wheels, paint, glass, neon, engine, spoiler and stereo), shows the cards and settings for the chosen part, and shows the garage (each car's photo is in `gtasl_garagem_fotos`). Changing a car is free, but only a bought one stays in the garage, which also repairs and sells it. Keyboard and gamepad arrive through `navega()`, from `game/js/menu.js`. `jogo_parte`, read after each frame, says where each part is on screen; `jogo_oficina_vao` receives the free space between the panels, and the camera frames the whole car in it. The room server must be published together with the page: the old one rejects a modified car.

`game/blood/economy.js` owns the saved money and garage, and the prices:

- Both live in one record, `gtasl_economia`, so a purchase can never be charged without the car being kept. It also writes the older `gtasl_grana` and `gtasl_garagem`, which are read when the record is missing or damaged. Every car already in `gtasl_garagem` counts as bought.
- A record from a newer version is never overwritten. The record is version 2 since cars have `paid` (the price paid), `dents` (the bits of `lata`) and `wear` (0 to 1000). A page from version 1 opens the older keys, so it shows the right money and cars, but it cannot save over version 2: what is earned in it is lost when it closes.
- Damage to an owned vehicle only grows in the save, until a repair is paid. A full repair costs 15% of `paid`. A sale returns 60% of `paid`, and half of that for a wreck. Both follow `paid` and not the price of today, so a price change never makes a sale worth more than the purchase. A car saved without its price counts as R$ 100.
- `repair` and `sell` receive the price shown on the button and refuse if the damage changed since.
- What is saved is the change in money, not the total, so two open tabs do not undo each other.
- A room has its own money, R$ 200 for everyone, which is never saved. The solo money returns on leaving. Bought cars can be brought into a room, but not bought, sold or repaired for money there. They arrive intact, and damage taken in a room is not saved.

`game/blood/garage.js` connects that record to the street. The engine marks the vehicle itself (`Carrinho.owned`), so another one of the same model is not the player's. An owned vehicle stays where it was left, at any distance. `jogo_traz` moves it instead of making another, and after a reload every one is in the garage. Once a second, and when the page closes, `track` saves its damage. When another tab repairs or sells it, `restore` applies that here.

`node tests/blood/oficina.mjs` checks the workshop with three players, with `npx wrangler dev --port 8799` running in `servidor/`.

## Jobs

A job starts at a `Ponto` with `Ramo.Trabalho` and runs in `j.work`, one at a time and never together with a delivery. `Work` holds the vehicle by its `num`, the care from 1 to 0, and where the job sends the player. Each trade keeps the rest in its own struct: `Haul`, `Fare` or `Call`.

- **Vehicle.** The player's own vehicle, or the one they came in, is used when it is within 45 m and fits the job. If not, one is lent, on the side of the street that leads to the destination. Their own pays 15% more.
- **Care.** `Jogo.feel` turns the vehicle's motion into a crash, a braking and a cornering force. Each job has its own limits: `cargo_loss`, `ride_loss` and `tow_loss`.
- **Pay** comes from the route between the two ends, never from the distance driven. It is paid once, in the function that ends the trip.
- **What ends a job without pay:** a wreck, an arrest, leaving the vehicle, joining a room, and any move of more than 25 m in one frame, which covers the garage, the map and the way out of a stuck spot.
- **Hours** come from `hours_of`, the table the shops use. Factory gates open from 6:00 to 19:00 and offer no load for a place that is closed at that moment; a place that closes while the truck is on the way still receives it. The taxi stand never closes. The workshop starts shifts from 7:00 to 22:00, and a shift that is running goes on at any hour. A closed place still lets a player end the job they are on.
- **Fares follow the town.** `demand_at` says which doors of `doorsteps.blood` people leave or head for at each hour, and `bustle` how soon the next one calls.
- **Saving.** A job is not saved. A reload keeps the money and loses the job.
- **Tow truck and the city.** `tow_is_yours` keeps the city's tow truck away from a wreck for its first 150 s while the player is on shift, and for as long as the player has the call, up to 240 s.

`trucker.test.mjs`, `taxi.test.mjs`, `tow.test.mjs` and `earnings.test.mjs`, in `tests/propriedades`, check this. `VER=1 node --test tests/propriedades/earnings.test.mjs` prints what each job pays per hour.

## Character

The Personagem (Character) tab in the pause menu shows the player's whole body, with the light and the ground of wherever they are. Dragging turns it; two fingers or the wheel zoom. `game/blood/character.js` runs the screen and saves the choice in `gtasl_av`; `currentBody()`, in `game/blood/body.js`, is the only place that reads it, alone or in a room.

In the engine it is `jogo/character.blood`. `Jogo.draw_character` swaps the camera and the player only while the frame is drawn and puts everything back, so opening the screen does not touch the car, a fall or the position. The body has its own clock: when a solo player pauses, the world stays frozen and only the body breathes. The page paints again while the tab is open and rests when it closes (`descansa`, in `ponte.js`). If the player is not standing, the body appears on the nearest free ground.

In a room, the body only travels in the join message (`oi`). Players can try on as many as they like; on leaving the tab the page joins again with the same key and in the same place, and friends read that they left and joined.

`node --test tests/propriedades/character.test.mjs` checks the engine and `node tests/blood/character.mjs` checks the screen.

### Still to do: skin, beard, hat, glasses and clothes color

The engine already draws all of this from a `Jeito`. What is missing is sending it in a room. The plan is for the same `a` field to become a number with more bits, with no new field:

| Bits of `a` | Meaning | Values |
| --- | --- | --- |
| 0-3 | body | 0 to 14, as today |
| 4-6 | skin | 0 the body's own, 1 to 4 the other tones in `PELES` |
| 7-8 | beard | 0 none, 1 to 3 |
| 9-10 | head | 0 nothing, 1 cap, 2 straw hat |
| 11-12 | glasses | 0 the body's own, 1 none, 2 and 3 the two models |
| 13-17 | shirt | 0 the one in the photo, 1 to 16 in `CAMISAS` |
| 18-21 | pants | 0 the ones in the photo, 1 to 8 in `CALCAS` |

With the new bits at zero the look is today's, so saved choices keep working. Where to change:

- `Jeito.jogador`, in `gente.blood`: reads the whole number.
- `wear_look` and `novo_amigo` already take a finished `Jeito`. Their callers cap the number at `CORPOS - 1` and have to stop.
- `PARTS`, in `character.js`: one line per part. The list, the strip, the keyboard and the gamepad come from it.
- `servidor/src/sala.js`: caps `a` at 14 today and has to check each piece. That and `rede.blood` change `PROTO`, so the page and the server are published together.

## Movements

People move with captured clips, all in `game/gente/gente.bin`: 18 per sex with 48 bones (`NOMES_PASSO`, in `jogo/gente.blood`) and the acts with 23 bones at 30 frames per second (`NOMES_ATO`, in `jogo/atos.blood`). `python3 pipeline/actions.py <CMU folder>` writes the acts from CMU and `python3 pipeline/movements.py <Rocketbox folder>` the clips added after `avatars.py`; then run `recompress.py` on the file. Both keep whatever they do not make, so they run in any order and more than once. The game downloads what `node pipeline/blood/split_bodies.mjs` makes from that file, so run it last.

| Clip | Source file | License |
| --- | --- | --- |
| walks, jog, idle, talking, phone, waving, sitting | Microsoft Rocketbox, listed in `CLIPS` in `pipeline/avatars.py` | MIT, `game/gente/LICENSE-Rocketbox.md` |
| `dispara` (running flat out) | Rocketbox `f_run_fast_01` and `m_run_fast_01` | MIT |
| `freia` (stopping from a run) and `para` (from a walk) | Rocketbox `m_run_stop` and `m_walk_stop` | MIT |
| walking drunk, in `game/gente/porre.bin` | Rocketbox `f_walk_drunk` and `m_walk_drunk` | MIT |
| `socos`, `pulo`, `costas`, `brucos`, `nada` | CMU 143_23, 16_01, 140_08, 139_16 and 126_10, in the BVH conversion of Bruce Hahne | free use, mocap.cs.cmu.edu |
| `salto` (leaping while running) | CMU 49_05, same conversion | free use, mocap.cs.cmu.edu |

- `salto`, `freia` and `para` also exist mirrored. The game makes the twins when it opens (`finish_acts`), so they do not travel.
- `porre.bin` is a file of its own, 7 KB, made by `movements.py` too. The game asks for it at the first drink (`bring_drunk_walk`, in `jogo/bebida.blood`), so nothing waits for it. Until it arrives, and at a run, the usual gaits play. Someone drunk also walks when not holding Shift, instead of jogging (`easy_pace`).
- A stop follows the ground: the frame comes from how far the body still has to go (`begin_stop` and `um_quadro`, in `jogo/atleta.blood`), and it starts with whichever twin has its legs closest to the current stride.
- A knee bends around the thigh's own hinge (`knee_side`, in `jogo/passo.blood`). Taking the direction from where the thigh points makes the knee flip when the leg is almost straight.

## Car weight

The player's tires grip less per kilo the more load they carry (`rende`, in `jogo/fisica.blood`). Under braking the weight moves to the front, in a corner it moves to the outside wheels, and the spec in `game/js/frota` decides how much: `peso` (the share that sits on the front), `cg` (the height) and `eixo` (the track). `mola` says how long it takes to get there. That is why the Onix understeers and the Opala lets its rear go without rules of their own. Narrow tires under a heavy car suffer more (`squash`, from `tw` and the total weight), and a truck's `load` counts in its weight. Traffic does not go through this calculation. The rear only slides further for someone accelerating while steering into the turn; with the steering released the car straightens itself gradually (`HANDS_OFF`). While the player steers, only the tires can straighten it, also when the handbrake is released (`drift_release.test.mjs`). `node --test tests/propriedades/peso.test.mjs` checks this, and `VER=1` shows the numbers.

Every vehicle has a spec of its own: weight, share on each axle, height, springs, brakes, power and tires. In first gear `kick` is the clutch being dropped, on top of the engine. When the driven tires are asked for more than they hold and the steering is near full lock, they spin and barely grip sideways: that is how the Fusca does donuts. Loaded trucks take longer to stop. The game's own drivers do not feel any of this: their distances were tuned with the values in `traffic`, in the same spec, so a change to how a vehicle handles for the player leaves traffic as it was. `node --test tests/propriedades/handling.test.mjs` checks what the specs promise.

## Wet roads

`Mundo.wet` says how wet the ground is, from 0 to 1. `Mundo.soak` fills it in 60 s of rain and dries it in 75 s, and nothing else in the game changes it except a room. `WET_GRIP`, in `jogo/mundo.blood`, is the share of its dry grip that each surface keeps when soaked: 0.72 on asphalt, 0.55 on a dirt road. `Carrinho.passo` multiplies the grip under each axle by it, so the weight, the driven wheels and the brakes of each spec decide what the rain does to that vehicle. With the ground dry the factor is exactly 1. In mud the loss is smaller at walking pace, or half of the fleet could not start on an 18% climb.

- **Motorcycles** also lose side grip when the player brakes or accelerates while leaning (`WET_GREED`, in `jogo/motos.blood`). The slide ends as soon as they let go.
- **Traffic** goes slower by the square root of the grip, so its braking distances stay the ones it was tuned for, and leaves more room (`careful`, in `jogo/transito.blood`). Patrol cars slow down the same way.
- **Rooms:** everyone fills `wet` from the rain of the host. Whoever joins cannot know since when it rains, so `oi`, `m` and `ola` carry it in `w`. `m` goes to everyone at any distance, hidden tabs included, and `jogo_catch_up` moves `wet` by the time a tab was away.
- `Tempo.molhado` is only the look of the ground and the rain on screen, and it changes in a few seconds.

`node --test tests/propriedades/wet_handling.test.mjs tests/propriedades/wet_traffic.test.mjs` checks this.

## Suspension

Each wheel of a car or truck has its own spring (`Carrinho.suspende`, in `jogo/fisica.blood`): the ground under that wheel pushes the corner of the body above it. The result adds to the roll and dive caused by weight, which stay in `Carrinho.mola`; on flat ground it is zero. `mola`, `amort` and `curso` come from the spec. `carga` says how hard each wheel presses on the ground, and for the player it changes the grip of the axle: coming off a speed bump the tires grip less. Motorcycles keep their own calculation. Nothing new travels through the room: each screen works out the ground under each wheel from the height and tilt that already arrive. `node --test tests/propriedades/suspensao.test.mjs` checks this.

## Damage

The bodywork dents where the hit landed, and with a harder one the bumper, hood and door fall off, the windows crack or shatter and the headlight goes out. Everything fits in one 32-bit number per car, `lata`. The first 24 bits are eight parts of 3 bits, each from 0 to 7 (front left, middle and right; rear left, middle and right; left and right sides). From bit 24 on come the parts that fell off and the windows, in the constants at the top of `jogo/destroco.blood`. It travels in the room along with the workshop parts, so the server must be published together with the page: the old one rejects a dented car.

The car shader program bends the points (`AMASSA`, in `jogo/sombreado.blood`), using the measurements in `FROTA` and the base of the windshield taken from the mesh. A new model needs nothing more; only the falling door depends on the cutout in `game/blood/portas`. A loose part is the car's own mesh with only that piece visible. Motorcycles do not dent: the rider falls when a crash takes more than 30 km/h off the motorcycle, or 20 km/h off a bicycle (`Carrinho.tranco`, in `jogo/motos.blood`). This applies to poles, walls, trees and other vehicles. Signs, bins and cones that come loose only take a small part of the speed, and do not knock anyone down.

A crash that takes more than 100 km/h off the car, in its direction of travel, throws the driver through the windshield: `VOA`, in the same file. What counts is the speed lost until it stops (`Carrinho.freada`), without the backward bounce, and not the speedometer: scraping a wall at 130 throws nobody. Against another stopped car of the same weight each one takes half, so someone is only thrown in a head-on crash with both above 100. This applies to the player, to traffic and to passengers. Repairs are done in the workshop.

A shot comes in through `Jogo.fura_em`, with the point and direction in the world: it finds where the bullet enters and whether there is glass there. The door and rear windows shatter on the first shot; the windshield cracks, and falls on the third. The hole is drawn by the car shader program (`uF`, up to ten per vehicle) and each screen keeps its own: in a room, the shot message (`s`) already carries the point, and the damage message (`d`) tells whoever simulates the car which window broke. Someone who arrives later sees the windows, not the holes.

`node tests/blood/destroi.mjs` checks everything in a room, with `npx wrangler dev --port 8799` running in `servidor/`.

## Shooting people

The shooter decides the hit. The ray leaves the camera and `Jogo.mira_na_gente`, in `jogo/alvo.blood`, looks for the first of the 14 volumes attached to each person's bones (`MEMBROS`), in the pose on screen. It only does the calculation when someone shoots. The head takes 100, the torso 55, a leg 40 and an arm 30. A pedestrian has 60 health and an officer 90. A hit below 50 makes the person stagger instead of falling, unless less than 20 health is left. Someone in a vehicle still has a single volume, worth 55. The bullet travels from 3 to 140 m from the camera, or to the first wall or the ground.

In a room the server caps damage against another player at 60, so a headshot takes 60 from them. That limit is in `sala.js`, and changing it leaves `PROTO` alone.

The hit appears as a ring around the crosshair (`#marca`) and plays a short sound. The ring is white on the body, double and yellow on the head, and red on the shot that takes someone down for good. When the target is another player it never turns red, because their health only exists on their own screen.

`node --test tests/propriedades/acerto.test.mjs` checks the regions, the damage and the marker.

## Gyms

The body goes from -1 (lean) to 1 (muscular), in `Jogo.forma`, and each piece of equipment is a line of `ESTACOES` in `jogo/treino.blood`. How much each point of the mesh grows or shrinks comes from `game/gente/musculo/<body>.bin`, made by `python3 pipeline/muscle.py` followed by `python3 pipeline/blood/recompress.py game/gente/musculo`. The file, 4 to 7 KB, is only requested when someone with that body has muscle. The `.1` in the people shader must equal `ALCANCE` in the script. Test: `npx wrangler dev --port 8799` in `servidor/` and `node tests/blood/academia.mjs`.

## Map in chunks

The world is cut into 512 m chunks, and the game only keeps in memory the ones around the player: an 8 by 8 window that moves along (`Mundo.centra`). The map can grow without making the game heavier.

The corridor to Braço do Norte (z < -3196) is not part of startup. Its files are in `game/blood/north`, and `jogo/north.blood` asks for them when the window first reaches it, about 1.7 km before the old edge. It puts them together one step per frame, and only then are its chunks asked for, so whoever outruns the download waits like on any other missing ground. Chunk files are numbered from the town: `chao/0.bin` is the first chunk of the town, and the ones to the north count down from `-1`, so a new strip renames nothing.

| File | Contents | Made by |
|---|---|---|
| `game/blood/chao/N.bin` | terrain, ground type, woods, dirt, distance to the street and grass of one chunk | `pipeline/blood/ground_tiles.py` |
| `game/blood/chao/longe.bin` | coarse terrain of the whole world, for what is seen far away and while the chunk has not arrived | `pipeline/blood/ground_tiles.py` |
| `game/blood/detalhe/N.bin` | walls, wires, road markings and shops of one neighborhood. Everything more than 160 m from the square is here, not in `detalhe.bin`: it only draws, so the game opens without it and a jump waits for it | `pipeline/blood/split_chunks.py` |
| `game/blood/piso/N.bin` | asphalt and sidewalk | `skin.mjs` and `split_chunks.py` |
| `game/blood/north/world.json`, `curbs.bin` | roads, buildings, river and curbs of the north | `pipeline/blood/world.mjs` |
| `game/blood/north/coarse.bin` | its coarse terrain, in the format of `longe.bin` | `pipeline/blood/ground_tiles.py` |
| `game/blood/north/ground.webp`, `mask.webp` | the aerial photo of the whole world, and the woods mask of the north | `pipeline/north.py` |
| `game/blood/north/pavement.bin`, `pavement/N.bin` | its asphalt, sidewalks and lamp posts | `pipeline/blood/join_north.mjs` |
| `game/blood/far_walls.bin` | collision of drawn walls and raised floors more than 400 m from the start: see "Collision of the city blocks" | `pipeline/blood/world.mjs` |
| `game/blood/far_plants.bin` | plants that do not stand on the ground loaded at startup. The game asks for it when it opens, a jump waits for it, and until its trunks can be hit the world stops before reaching them | `pipeline/blood/split_plants.mjs`, after `weeds.mjs` |

Nothing that depends on ground height can be assembled before `Mundo.tem` says the chunk is there. These stay whole in memory: the lists of buildings and streets, the walls that stop whoever hits them, the list of hand-placed plants, the aerial photo and the woods mask.

## Collision of the city blocks

Yard fences, gates, signs and other things added by `pipeline/detail.mjs` ([city detail](../docs/city-detail.md)) are the exception to the lists below: their boxes are in `props`, inside the near file of the block, and `Cidade.put_props` installs them when the block is assembled.

`solidos`, in `quadras.json`, are the boxes that stop people, vehicles and the camera. `pipeline/blood/world.mjs` takes them from `game/arv/q/lista.json` and `pipeline/blood/drawn_solids.mjs` completes them from the meshes in `game/arv/q`:

- A garden wall on a slope follows the ground, and a flight of stairs is one box. After the six numbers of a box (`x0, x1, z0, z1, base, top`), the seventh says which side is cut (0 for x, 1 for z), and each number after it is one of that many equal pieces: how far it goes up or down, in centimeters.
- A floor drawn 0.36 to 2.25 m above the ground, of 0.7 m² or more, holds whoever stands on it: porches, landings, raised yards. Lower slabs raise the ground itself (`Mundo.assoalha`).
- Anything drawn between 0.45 and 1.5 m above the ground, 2 m or longer, that nothing stops yet, gets a box: gates, railings, corrals, the uphill side of a house. Lawn, lights, posts and plants do not. On a raised floor or a terrace the same is measured from the floor, from 1 m of length on, so a railing holds whoever stands behind it.

Of these, only the ones within `STARTUP_WALLS` (400 m) of the start are in `quadras.json`. The others are in `game/blood/far_walls.bin`, and `jogo/block_walls.blood` puts them up. The game asks for that file as soon as it opens, a jump waits for it, and until it is in place the world stops 40 m before the first missing box, so nobody goes through a wall that has not arrived. A box that moved there leaves an empty `[]` in its place, because `fundo` points at boxes by position.

Nothing new stands within 1.6 m of a street, where vehicles and pedestrians go, nor on a parking spot of `patios.blood`: one car that no longer fits changes all the traffic that comes after it.

## Far versions

- **Buildings.** Each block has a near mesh and a far one, and its triangles come in five size bands, dropped one by one with distance. Beyond `BOX_FROM` (`jogo/quadro.blood`) a building is its plain box, already on the GPU, even when the block's mesh is loaded.
- **Poles and cows** have a second, coarse mesh: `far_pole` (`jogo/ruas.blood`) and `Malha.clustered` (`jogo/malha.blood`).
- **Order of the points.** `Malha.so_com` stores the points in the order they are drawn and repeats the ones shared by two ranges, so drawing part of a mesh reads one short run of points.
- **Trees, church and objects.** The model files in `arv/m` and `arv/c` open with the medium and far levels only. The near level of each is in `arv/<model>.perto.bin`. The game asks for them as soon as it opens, the church first (`ask_near`, in `jogo/jogo.blood`), and sends each to the GPU a slice a frame, into the room the model's buffers left for it (`Sharpening`, in `jogo/modelo.blood`). Until a near level is there, the medium one is drawn in its place. A phone with a weak GPU asks only for the near level of a model the player gets close to. Startup reads no near mesh: `pipeline/blood/models.py` bakes the light inside each canopy into the tree vertices, and writes the measures of each near part and the box of the model into the model file. `python3 pipeline/blood/models.py near` splits model files that are already built, without making their photos again. `node --test tests/propriedades/near_models.test.mjs` checks this.
- **Bodies.** `gente/gente.bin` is what the tools in `pipeline/` read and write, and the game no longer downloads it. `node pipeline/blood/split_bodies.mjs` makes from it `gente/people.bin` (movements and the skeleton of every body, with the meshes zeroed out) and one `gente/body/NN.bin` per body; run it after any tool that changes `gente.bin`, with `jogo.wasm` built, because the engine itself measures the room each body needs (`jogo_body_room`). The game opens with body 06 and with the body the player chose, which the page tells it before startup (`jogo_first_body`). The other bodies are the first thing asked for when the game opens. Each one is built when it arrives and written into the room the shared buffers left for it. Until then, whoever has that body is drawn with body 06 (`STAND_IN`, in `jogo/gente.blood`), and changes to their own the next time their pose is written. A body picked on the character screen is worn when it arrives. `node --test tests/propriedades/bodies.test.mjs` checks this.
- **What stays loaded.** `Jogo.near_scale` and `Jogo.far_reach` (`jogo/jogo.blood`) bring those distances closer on phones, and closer still on weak ones, because small triangles stop being drawn sooner there.

Distances are multiplied by the weight (`peso`), so a weak phone changes version sooner.

## Occlusion buffer and SIMD

Blood turns WebAssembly SIMD on by default, and `jogo.wasm` has always needed it to load. Vector code goes in Blood itself, with `std.simd`: a separate module would add a crossing between memories and gain nothing. `BLOOD_CPU=-mno-simd128` builds the whole game without SIMD, but the page does not ship that build.

`Oculto.poe` draws the walls into a 128 by 96 depth buffer, four cells at a time (`fill_span`), and `Oculto.fecha` takes the minimum of each 8 by 8 block the same way. Both give the same bits as one cell at a time. `node provas/desenho/_occlusion_simd.mjs [commit]` checks that in real scenes against another commit, on the computer and phone settings, and times both.

On a busy M1, in node, drawing the buffer takes 25 to 67 microseconds instead of 43 to 96, about 1% of the processor time of a frame. Built without SIMD, the new code takes 30 to 87.

Tried and left out: vectors in `Oculto.livre`. Its rows have at most eight cells, and there was no clear gain.

What is left, to be measured before it is changed:

- `quadras`, 6 to 16% of the frame: `ve_caixa` tests one box against one plane at a time and usually stops early. Four boxes at once needs the boxes stored by column.
- `Relevo.altura`, 5 to 14%: one point at a time, called from physics. Any change there has to keep the same bits.
- The time on phones and in Safari, which has only been measured in node so far.

## Options

The menu has four groups: Gráficos (Graphics), Controles (Controls), Som (Sound) and Privacidade (Privacy). `game/blood/ajustes.js` reads, checks and writes the choices in `gtasl_opt`. Anything missing, corrupted or not supported by the device becomes the default, which is the game as seen by someone who never opened the options.

| Option | What it changes | When it applies |
| --- | --- | --- |
| Ultra Leve, Leve, Médio, Bonito (`q`, from -1 to 2; ultra light, light, medium, beautiful) | how many people and cars, and the sharpness of clothes. On a computer, Leve also opens with the drawing made for phones with a weak GPU (`LIGHT`, in `ponte.js`): short shaders, weight 4 mesh, smaller photos, no fine grass and no accumulation of frames. `?light=1` and `?light=0` choose it for any computer. Ultra Leve, on any device, is that drawing with matte materials (`ULTRA`, in the shaders) and simple shadows (`jogo/spots.blood`): whatever moves gets a spot on the ground. `?ultra=1` and `?ultra=0` choose it. Does not touch the other options | people and cars, immediately; the rest, on reload |
| Limite de quadros (`limite`; frame limit) | skips screen frames to average 30 or 60 per second | immediately |
| Suavização de bordas (`bordas`; anti-aliasing), phones only | 0, 2 or 4 samples. Computers accumulate frames over time and do not use samples | on reload |
| Qualidade automática (`auto`; automatic quality) | any device: below 40 frames per second, `resolution.js` takes one step down at a time: the simplest meshes (weight 4), then, on computers, corner shadows and bloom, then 72% of the chosen scale, never under half the resolution on a computer, with the cars and people of Leve. A phone with a weak GPU and Leve on a computer already use the simplest meshes, so they only lower the scale, to 85% and 72%. [tests/quadros/README.md](../tests/quadros/README.md) has what each step saves and what was left out. With a frame limit, a computer goes down when it misses the limit by 6%, and a phone below two thirds of it. The last step also brings the cars and people of Leve. It never goes above what the player chose, and pauses and hidden tabs do not count. A step that holds for 20 seconds is saved (`gtasl_auto`) with the GPU, the screen and the options, and the next visit opens with it for up to 30 days. A device nobody measured opens one step down and goes up after 6 seconds with room to spare | immediately |
| Qualidade das sombras (`sombra`; shadow quality) | side of the shadow map: 1024, 2048 and 3072 on computers, 1024, 1536 and 2048 on phones | immediately |
| Distância das sombras (`longe`; shadow distance) | radius of the last cascade: 120, 220 or 380 m | immediately |
| Efeitos (`sem`; effects) | one bit for each effect turned off, in the order of `Sem.de`, in `jogo/pintor.blood`. Phones only have bloom | immediately |
| Mostrar FPS (`fps`; show FPS) | frames per second in the corner | immediately |

`?q=`, `?bordas=`, `?escala=` and `?fps` take precedence over the saved choice. `?medir`, `?custo` and `?partes` ignore the frame limit. With a limit of 30, frame doubling is off: it would leave only 15 full frames per second. With a limit, frames per second are left out of the telemetry, because they would describe the choice and not the device. If the page crashes on a phone, `game/blood/diario.js` clears the scale, the anti-aliasing and the shadow quality.

`node tests/blood/opcoes.mjs` checks each option in the game.

## Long test

`node tests/blood/horas.mjs` runs many minutes of play in seconds, without drawing, and reports calculations that blow up over time. Run it before publishing.

`node experiments/memory/long-session.mjs` plays 15 minutes as a weak Android phone opens the game, driving and walking, and samples the memory of the page and of the GPU. [experiments/memory/README.md](../experiments/memory/README.md) has what it measures and what it found.

`node tests/blood/abertura.mjs` opens the game holding back one file at a time until all the others arrive. `node tests/blood/abertura.mjs longe mato` holds back only the files with those names.

## Crash telemetry

It tells what happened when the game crashes. It is on for everyone: on the first visit a notice in the menu says what is sent and lets the player turn it off, and afterwards the choice can be changed in Opções, "Enviar falhas e desempenho" (Send crashes and performance). The choice stays on the device (`gtasl_telemetria`: `1` on, `0` off, `"visto"` for someone who saw the notice and did not answer) and does not go in the room invite. When off, nothing is stored or sent, and whatever was waiting to be sent is deleted. Someone who has not chosen and asks not to be tracked (`doNotTrack` or Global Privacy Control) counts as off. So does a browser driven by a program (`navigator.webdriver`), so that tests and the post-publish check stay out of the numbers. The rule is `allowed` in the inline script of `game/blood/index.html`, and `game/blood/coleta.js` handles the notice and the switch. The server only answers at `/telemetria/` when it has `TELEMETRIA_CHAVE`. To use it locally, in `servidor/`: `npm run telemetria:dev`, open `http://localhost:8787/blood/` and view it with `npm run telemetria:ver` (or `npm run telemetria:ver -- 14`, from 1 to 14 days).

| What the query says | What happened |
| --- | --- |
| falha confirmada (confirmed failure) | the game frame stopped because of a WASM or JavaScript fault, or the GPU was turned off with the game in front |
| possível encerramento (possible termination) | the page was open and in front, and vanished without saying goodbye. It may be lack of memory, a browser fault, the battery, or someone killing the app: there is no way to know which |
| erro solto (loose error) | an error nobody handled, outside the frame. The game may or may not have continued |
| placa em segundo plano (GPU in the background) | the system turned off the GPU with the page hidden, which is normal on Android |

While in front, each tab writes a record to `localStorage` every 5 seconds and holds a browser lock (Web Locks) with the same name. Leaving, reloading or hiding deletes the record. A record without a lock at the next opening is a possible termination; a browser without Web Locks waits until the record has been silent for a minute. The event number is the record's, so two tabs that find the same crash count once.

The query also says how many sessions failed. A session is one opening of the page that was actually shown: reloading starts another, hiding and coming back does not. Each one draws a random number and sends it once at the start and again with each event, so that a failure counts in the session, version and day (UTC) it started in, even when it only arrives at the next opening. The server adds one failure per session, and a confirmed one outranks a possible one. In `serie`, the summary has `{ dia, versao, navegador, sistema, gpu, sessoes, confirmadas, possiveis }` per whole day, counting today. Loose errors and the GPU in the background do not count as failures.

The session number does not carry over from one opening to the next, disappears from the browser after the page closes and the server confirms, does not appear in any response and is not stored with the event. The server keeps it for 14 days, only so it does not count the same session twice, with the start day, the version, the environment and whether it failed. The maximum is 2000 sessions per day. Those beyond that are left out of the rate together with their failures, so a day with exactly 2000 is a sample of the first ones. Someone who turned collection off is not counted, and a session that crashed and never opened the game again in that browser appears without a failure.

Each event carries the page version, the step, the phase, the seconds open, the device type (`android`, `toque` or `computador`), the graphics setting, the error type, the reason from a fixed list, `arquivo.js:linha` (file and line) or up to four functions of the WASM stack, from the one that stopped outwards (`jogo.wasm:122<441<345<948`), the average and worst frames per second, and the memory of WASM, JavaScript (Chrome only) and the GPU (touch only, counted as each buffer, texture and render target is made and deleted, for the whole session). A stack of only two, such as `jogo.wasm:136<939`, is the check Blood runs on entering every exported function, followed by that function. It stops a call made while an earlier one never returned, which is what a trap or a JavaScript exception thrown through the engine leaves behind, and it stops when the memory holding its flag is damaged. The fault to look for is then the earlier event of the same session. It carries no error message, address, room, nickname, exact GPU name or number that links one session to another. Browser, system and GPU are optional, come from a fixed list and become `outro` when missing. The server rejects any field outside this, stores only the whole hour, for 14 days and at most 5000 events, and accepts 120 per minute, events and session starts together, across everyone. The page sends at most 10 requests per opening and keeps up to 20 events and 20 starts while offline.

### Visits

Crash events say nothing about a slow load or a low frame rate. For that, each opening of the page also sends one small report to `/telemetria/visita`, and sends it again, whole, as the visit goes on. The server keeps only the newest. The report starts in an inline script at the top of `index.html`, before WASM and every module, so a visit that dies on the logo still counts. With a choice on the device (`0` aside), which is every visit after the first, the first report leaves right there. The next ones leave at 10 s, when the game becomes playable, when the page is hidden or closed, and then ever more rarely (at most 30).

| Field | What it is |
| --- | --- |
| `stages` | milliseconds from navigation to each stage, in the order of `STAGES` in `servidor/src/visits.js`. The last one filled is where loading stopped. Resource caching is not told apart |
| `away` | how much of loading was spent with the page hidden |
| `play` | median rate and the rate of the slowest tenth of the time, in half-second windows, for the settings played longest, with those settings: quality, resolution scale, automatic resolution step, frame limit, whether the game lowered the quality by itself, and frame doubling. Absent before 5 s of play. Also the median of an average frame: `engine`, milliseconds in the WASM step, WebGL calls included; `js`, the rest of the page's frame; `draws`, draw calls; and `gpu`, milliseconds on the GPU, timed on one frame every 2 s and null in browsers without `EXT_disjoint_timer_query_webgl2` (`gpu_time.js`) |
| `freezes` | stalls of the main thread over 1 s, count and longest, while loading and while playing. A worker asks the page every half second and times the answer. After 5 s without one it reports by itself, with `frozen: 1`, because a frozen tab is often closed without another word |
| `lost` | GPU context lost: 1 with the page behind, 2 in front |
| `late` | the visit ended before the first notice was on screen, and a later visit sent it. It counts on the day it arrived |
| `memory`, `gpu`, `model` | `deviceMemory` (Chrome only, rounded by the browser), the GPU maker from the fixed list, and its family and generation, such as `intel uhd 6xx`. The exact name stays on the device |

The same choice applies, read before every send, including the first one and the worker's. On a first visit nothing leaves before the notice is on screen, crash events and session starts included. Until then the report is kept in memory and in `localStorage` (`ludgero_tel_visit_*`, at most 5 visits, for 14 days). If the page dies first, the next visit sends it with `late: 1`, under the same rule. Turning collection off deletes what was waiting. A page that dies frozen before the notice is told with the time of its last answer, without the freeze, because only the page can write to `localStorage`. The server reads browser and system from the request header and does not store the header. The visit number is random, lives only in the page's memory, is not the session number and does not appear in the summary. Visits stay for 14 days, at most 2000 per day, 300 reports per minute. In the summary they are in `visits`, by browser, system and GPU; `unknown` is a visit that never got to ask for the GPU.

`node --test tests/blood/visit.mjs` checks the report with a simulated page. `node tests/blood/coleta.mjs` checks the notice, the choice and the invite in the whole game. `node tests/blood/telemetria.mjs` crashes real tabs on an empty page, and with `--jogo` also opens the game. `node tests/blood/telemetria_sessoes.mjs` checks the session count the same way. `npm run telemetria:teste`, in `servidor/`, checks the server.

## Missing

People seated in the church. Contact shadows right next to feet and wheels. People and animals do not appear in the mirrors.
