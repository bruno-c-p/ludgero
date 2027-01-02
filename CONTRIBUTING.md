# Contributing

Read [README.md](README.md) to run and test the game, [blood/README.md](blood/README.md) for how it works, and [PADRAO.md](PADRAO.md) for the finish and asset conventions.

## Generated files stay out of git

Git does not keep `game/blood/jogo.wasm`, `game/blood/somas.js`, `game/js/proto.js`, `game/js/readouts.js`, or the hashes after `?v=` in `game/blood/`. When it did, every pull request changed them, so each merge made every other open one conflict.

**Build before you test.** One command makes all of them. Run it after pulling and after any change in `game/` or `blood/`:

```sh
pipeline/blood/compila.sh
```

It takes about 15 seconds when the Blood code changed and about 1 second when it did not. [blood/README.md](blood/README.md#building) says what to install. The tests refuse an old build and name this command.

- Write a new address as `./file.js?v=`, with nothing after the `=`.
- `game/blood/pac`, the `.b.bin` files and `pipeline/blood/packs.json` do stay in git. Commit them when `compila.sh` changes them.
- The required check "Generated files up to date and room rules" fails when a generated file or a filled-in hash is committed, and prints the fix.
- The deploy publishes the `jogo.wasm` that its own Blood job built and tested from the commit on `main`, then fills in and checks every hash. `servidor/published.txt` lists what the site is built from: a change to any of it publishes.

### Branches from before this change

A branch whose last merge of `main` is older than this change needs one step, one time. An agent can run it as it is:

```sh
git fetch origin
git show origin/main:pipeline/blood/adopt.mjs > /tmp/adopt.mjs
node /tmp/adopt.mjs
```

| Exit code | What happened | What to do |
|---|---|---|
| 0 | `main` was merged and committed, or there was nothing to do | push |
| 1 | only real conflicts are left, listed and marked in the files | resolve them, `git add`, `git commit`, push |
| 2 | nothing was done, and the message says why | follow the message and run again |

Do not run `git merge` first: it conflicts on the generated files. After this step, ordinary merges work, and only when two branches edit the same lines.

### Undoing it

To undo a bad change to the game, revert it on `main` as usual. The deploy builds the reverted code.

To go back to keeping generated files in git, revert the commit that introduced this section, then run the restored `pipeline/blood/compila.sh` and commit what it writes in the same pull request. The revert alone brings back the `jogo.wasm` of that day, not of today's code. Branches that already took the step above will conflict once.

## Which tests to run

Before you open a pull request, and after every change to it, run the tests that the change can affect:

```sh
node tests/affected.mjs --changed          # prints them, why each one was picked and the expected time
node tests/affected.mjs --changed --run    # runs them
```

It compares your folder, uncommitted and new files included, with the point where your branch left `origin/main`. To compare with another commit, put it after `--changed`.

- **Run what it lists, and nothing else.** Do not add the full suite to be safe: the test machines are shared, and the list already leans toward too many tests.
- **Do not remove tests from the list.** If one looks unrelated, the reason printed beside it says which file picked it.
- `--run` goes through `ludgero-mini` when it is installed, one run at a time: tests without a browser, browser tests, tests that need the room port, and the complete startup. It stops at the first run that fails. Fix that and run it again: in committed code, `tests/roda.mjs` does not repeat what already passed.
- Compile first. The tests run the `jogo.wasm` in the folder, not the Blood code.
- GitHub also runs the property tests on every pull request.

How it chooses:

| You changed | It runs |
|---|---|
| anything in `blood/`, or data in `game/` | every test that runs the engine, which is nearly all of them |
| JavaScript, CSS or HTML in `game/` | every browser test, and the property tests that name the file or something that imports it |
| `servidor/` | the room, server and telemetry tests |
| one test | that test |
| only documentation, `provas/`, `experiments/`, or `pipeline/` files that no test uses | nothing |
| `tests/roda.mjs`, `tests/affected.*`, `.github/`, the helpers in `tests/propriedades/`, or a file it does not know | everything |

It reads the imports and file names in each test's source, so a new test needs only its line in `tests/roda.mjs`. If a test opens a folder without naming it in full, add the folder to `LISTS` in `tests/affected.mjs`. The times come from `tests/affected.json`. To refresh them, run `node tests/affected.mjs --times ~/.cache/ludgero-testes`.

## Language policy

Everything contributors read is in English. Everything players read or hear in the game is in Brazilian Portuguese.

**English:** identifiers, new file and folder names, documentation, test names, assertion messages, script and CI output, commit messages and pull requests. This applies to every language in the repository, shaders included.

**Brazilian Portuguese:** text the player sees or hears, wherever it lives in the code:

- menus, hints, notices, errors shown in the game, dialogue and voice lines
- accessibility text: `aria-label`, `alt`, `title`, the `lang` attribute, and text for screen readers
- signs and lettering in the 3D world, and the page title and description
- `CHANGELOG.md`, which is written for players

Some characters speak Spanish or a regional dialect on purpose. That is player text too: leave it as written.

**Keep exactly as they are:**

- proper names: Ludgero, Igreja Matriz, Avenida Mons. Frederico Tombrock, vehicle models, shops, people
- legal text: licenses, copyright notices and attributions, including the license and credits sections of `README.md`
- vendored code and third-party data
- external contracts, listed in [docs/english-migration.md](docs/english-migration.md#contracts), until a batch migrates them deliberately
- current paths, commands and identifiers quoted in documentation. Quote what exists today, not the name it will get later

### While the migration is in progress

Much of the code still has Portuguese names. [docs/english-migration.md](docs/english-migration.md) has the inventory and the batches.

- Write new code in English, using the glossary below.
- Do not rename neighboring code in an unrelated change. Renames belong to their batch, so they can be checked on their own.
- A rename batch changes no behavior.
- In documentation, quote a Portuguese menu label as it appears on screen and add the English in parentheses: Opções (Options).

## Types

The page and the server are plain JavaScript that runs as written, and the TypeScript compiler checks it. New and changed code must pass:

```sh
node tests/types/check.mjs
```

It takes a few seconds and installs the compiler the first time. It compares your working tree with the commit your branch left `origin/main` from, so run `git fetch` first if it reports errors in code you did not touch. It fails on:

- any error the base commit does not have. Old errors do not fail, and there is no list of them to update. `--all` shows them.
- any error in a finished file. `CLEAN`, in [tests/types/check.mjs](tests/types/check.mjs), lists those files. When a file reaches zero errors, add it there.

How to write types:

- Use JSDoc comments, and only where the compiler cannot work the type out. They are an exception to [No comments](#no-comments), so write the tags and no prose. A parameter without a type is accepted.
- The compiler silently ignores a type comment that follows another statement on the same line. Start a new line, or put it right before the name: `const a = 1, /** @type {string[]} */ b = [];`. The check reports the ignored ones.
- Do not write types for calls between the page and the engine. They come from `@export` and `extern service` in the Blood source on every run.
- Room messages are in [room.d.ts](tests/types/declarations/room.d.ts); options, `window` and `TELA` are in [page.d.ts](tests/types/declarations/page.d.ts). Change them together with the code.
- Do not silence an error with `@ts-ignore`. If the compiler cannot know something, say it with a cast: `/** @type {X} */ (value)`.

## No comments

The code has no comments and no docstrings, in any language. `node tests/regras.mjs` fails on each one and names the file and line. What a comment would say goes in:

- **a name**, for what something is or its unit: `waitSeconds`, `raiseAfter`
- **a test**, for behavior that must not change. Its title says why
- **the docs**, for a constraint that the code cannot show: the page about that area, or [docs/code-notes.md](docs/code-notes.md). Script options go in [docs/scripts.md](docs/scripts.md)

The exceptions are in [tests/comments.mjs](tests/comments.mjs), each for something that reads the comment:

| Exception | Why it stays |
|---|---|
| type | JSDoc with a type tag in `game/` and `servidor/src`: the type check reads it. Four older blocks also have prose; new ones cannot |
| label | the name of a readout in `jogo.blood` and `entrega.blood`: `readouts.mjs` generates `readouts.js` from it |
| marker | `<!--pre-->` in the page: `versao.mjs` fills in the preload list there |
| usage | the header of `tests/affected.mjs`, which it prints as its help |
| directive | orders to a tool, such as a shebang, `@ts-check` or `sourceMappingURL` |
| licence | licences, and the source of data and voices |

The rule does not look at third-party code, Markdown or `.github/workflows`.

`node tests/comments.mjs` counts the comments, `--list` shows each one and `--write` removes them. All three accept a list of files. A second run changes nothing.

### Branches from before the comments left

A merge of `main` can conflict in files where this change removed comments. For each one:

```sh
git checkout --ours -- <file>
node tests/comments.mjs --write <file>
git diff origin/main -- <file>
git add <file>
```

The third command must show only your own changes. If it also undoes something that another pull request merged, bring that back by hand.

## Blood rules

A pull request fails when the Blood code gets worse on any of these. What the code already had is counted in the two scripts, by rule or by function. Lower a count when you remove one.

| What | Limit | Where |
|---|---|---|
| findings of `blood lint`, warnings and advice | the count in `KNOWN.findings`, 0 for any other rule | `pipeline/blood/lint.mjs` |
| functions and constants that nothing uses | none, except two in files that other work has open | `pipeline/blood/lint.mjs` |
| complexity of a function, as `blood map --hotspots` counts it | 40 | `pipeline/blood/lint.mjs` |
| a `match` that names variants of an enum and ends in `_` | none: name every variant, so a new one stops the build | `tests/blood_shape.mjs` |
| parameters | 9 | `tests/blood_shape.mjs` |
| nesting | 5 levels | `tests/blood_shape.mjs` |

`node tests/regras.mjs` runs the second script and needs no compiler. `pipeline/blood/compila.sh` runs the first after it builds: on your computer it only prints, and in a pull request it fails. `node pipeline/blood/lint.mjs` runs it alone. Neither stops a deploy. `blood/blood-lint.json`, which silences rules, is refused.

## Glossary

One English term per concept. Use these names when writing new code or renaming old code. If a concept is missing, add it here in the same pull request.

### World

| Portuguese in the code | English | Meaning |
|---|---|---|
| `mundo` | world | the whole map and its state |
| `pedaco` | chunk | a 512 m square of the world, loaded around the player |
| `quadra` | block | a city block |
| `rua`, `calcada`, `guia` | street, sidewalk, curb | |
| `canteiro` | median, flower bed | median on an avenue, flower bed in the square |
| `chao` | ground | terrain height and type |
| `piso` | pavement | the drawn asphalt and sidewalk surface |
| `planta` | footprint, plant | footprint of a building, plant in vegetation. Check which one |
| `praca` | square | the town square |
| `lugar`, `marco` | place, landmark | |
| `mato`, `capim`, `bosque` | undergrowth, grass, woods | |
| `beira` | edge | edge of a sidewalk, street or river |
| `serra` | mountains | the ring of mountains around the map |

### Vehicles

| Portuguese in the code | English | Meaning |
|---|---|---|
| `veiculo`, `carro`, `moto`, `bici` | vehicle, car, motorcycle, bicycle | |
| `frota` | fleet | all vehicle models |
| `ficha` | spec | a model's dimensions and physics. In `game/blood/diario.js`, a session record |
| `jeito` | handling | what differs from the default physics |
| `lataria`, `estrago` | bodywork, damage | |
| `peca` | part | |
| `roda`, `volante`, `espelho` | wheel, steering wheel, mirror | |
| `mostrador` | gauge | |
| `cacamba` | truck bed | |
| `oficina` | workshop | where cars are modified and repaired |
| `carona` | passenger, ride | |
| `grau` | wheelie | |
| `tranco` | jolt | speed lost in a crash |

### People and gameplay

| Portuguese in the code | English | Meaning |
|---|---|---|
| `gente`, `povo` | people, crowd | |
| `pedestre` | pedestrian | |
| `transito` | traffic | |
| `policia`, `viatura` | police, patrol car | |
| `entrega` | delivery | |
| `comercio`, `balcao` | shop, counter | |
| `grana` | money | |
| `academia`, `treino` | gym, workout | |
| `mira`, `alvo`, `marca` | aim, target, hit marker | `mira` drawn on screen is the crosshair |

### Rooms

| Portuguese in the code | English | Meaning |
|---|---|---|
| `sala` | room | one multiplayer session |
| `dono`, `posse` | owner, ownership | the player whose device simulates an entity |
| `vivo` | live entity | a simulated car or person shared in a room. In a vehicle file, the moving parts of the interior |
| `recado` | message | between players and server, or shown on screen |
| `convite` | invite | |

### Rendering and loading

| Portuguese in the code | English | Meaning |
|---|---|---|
| `quadro` | frame | |
| `malha` | mesh | |
| `placa` | GPU, sign, license plate | three different things. Check which one |
| `ponte` | bridge | the JavaScript that connects WebAssembly to the browser. Also a real bridge on the map |
| `sombreado` | shader | |
| `turno` | shift | the day and night sets of shader programs |
| `tapado`, `oculto` | occluded | hidden behind something, so not drawn |
| `abertura` | startup | from opening the page to playable |
| `soma` | hash | of a file. In calculations, a sum |
| `pacote` | pack | small startup files sent together |
| `folha` | page | in `folhas.blood`, a pair of GPU buffers shared by many meshes. Elsewhere, a leaf of a plant |
| `tampa` | occluder | a solid that hides what is behind it |
| `ajudante` | helper | a worker that unpacks files |

### Tools and tests

| Portuguese in the code | English | Meaning |
|---|---|---|
| `prova` | proof | a checked invariant in `provas/`. In browser code, a trial |
| `veredito` | verdict | |
| `propriedade` | property | a rule checked on random cases |
| `semente`, `vezes` | seed, runs | |
| `muta`, `mutante` | mutate, mutant | |
| `confere` | check | |
| `refaz` | rebuild | |
| `assa` | bake | generate final vehicle data |
| `aperta`, `espreme` | compress | |

Words with more than one meaning cannot be renamed by search and replace.
