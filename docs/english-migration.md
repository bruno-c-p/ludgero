# English migration

Goal: everything contributors read is in English, and everything players read or hear stays in Brazilian Portuguese. The rules and the glossary are in [CONTRIBUTING.md](../CONTRIBUTING.md).

Comments are out of the plan. The code has none ([CONTRIBUTING.md](../CONTRIBUTING.md#no-comments)), so the "comments" in the tables below are already done.

This file is the inventory, the audit proposal and the list of batches. Delete it when the last batch lands.

## Inventory

Measured on `main` at `48389e5a6`. It covers every tracked `.blood`, `.js`, `.mjs`, `.py`, `.sh`, `.yml`, `.html`, `.css`, `.md`, `.tsv` and `.jsonc` file, except the vendored code and license in the exclusions below.

A line is **flagged** when it has an accented letter used in Portuguese or one of 21 common Portuguese words. This count is a floor for prose and says little about names: `const roda` is Portuguese and is not flagged. It also includes player text, which stays. In generated or dense files one line can hold many strings.

| Area | Files | Lines | Files flagged | Lines flagged |
|---|---:|---:|---:|---:|
| root | 3 | 744 | 3 | 509 |
| `.github/actions` | 1 | 27 | 1 | 3 |
| `.github/workflows` | 9 | 259 | 6 | 17 |
| `blood/*` | 3 | 319 | 2 | 173 |
| `blood/jogo` | 81 | 32694 | 61 | 574 |
| `blood/placa` | 2 | 176 | 1 | 26 |
| `blood/prova` | 4 | 1499 | 2 | 20 |
| `blood/regras` | 2 | 15 | 0 | 0 |
| `game/*` | 4 | 179 | 2 | 10 |
| `game/blood` | 30 | 1884 | 27 | 325 |
| `game/js` | 86 | 1492 | 9 | 55 |
| `pipeline/*` | 30 | 2618 | 21 | 44 |
| `pipeline/blood` | 37 | 1679 | 32 | 135 |
| `pipeline/cidade` | 1092 | 18776 | 259 | 516 |
| `pipeline/fachadas` | 5 | 881 | 3 | 8 |
| `pipeline/frota` | 160 | 7663 | 25 | 48 |
| `pipeline/gerador` | 95 | 7696 | 61 | 269 |
| `pipeline/igreja` | 6 | 472 | 3 | 23 |
| `pipeline/marca` | 3 | 56 | 2 | 4 |
| `pipeline/vozes` | 3 | 43 | 2 | 5 |
| `provas/*` | 2 | 70 | 2 | 32 |
| `provas/dados` | 11 | 370 | 9 | 102 |
| `provas/dados2` | 12 | 464 | 12 | 149 |
| `provas/desenho` | 13 | 1003 | 10 | 186 |
| `provas/fisica` | 5 | 268 | 5 | 71 |
| `provas/protocolo` | 7 | 482 | 7 | 96 |
| `provas/sala` | 9 | 317 | 9 | 111 |
| `provas/simulacao` | 6 | 399 | 6 | 90 |
| `servidor/*` | 8 | 360 | 8 | 103 |
| `servidor/antigo` | 1 | 13 | 1 | 1 |
| `servidor/src` | 4 | 310 | 4 | 10 |
| `tests/*` | 4 | 313 | 4 | 55 |
| `tests/blood` | 33 | 1819 | 33 | 494 |
| `tests/propriedades` | 34 | 3376 | 34 | 1179 |
| `tests/quadros` | 5 | 421 | 5 | 127 |
| **Total** | **1810** | **89157** | **671** | **5570** |

The first batch, which added this file, brings the root from 509 to 365 flagged lines and `blood/*` from 173 to 90. What is left there is the changelog, the license and credits, quoted labels, the glossary, `blood/INVENTARIO.md` and the three contract lines described below.

To measure one area again:

```sh
A='[ãõáéíóúâêôçàÃÕÁÉÍÓÚÂÊÔÇÀ]'
P='(^|[^[:alnum:]_])(que|para|com|uma|dos|das|pelo|pela|quando|sem|mais|cada|onde|depois|antes|porque|ainda|mesmo|quem|fica|falta)([^[:alnum:]_.]|$)'
git grep -cIE "$A|$P" 48389e5a6 -- tests/blood
```

### What each area holds

| Area | To migrate | Player text that stays |
|---|---|---|
| `.github` | workflow, job and step names, messages, comments, file names | none |
| `blood/jogo`, `placa`, `prova`, `regras` | about 1,630 distinct declared names, comments, tests, faults | hints, shop and delivery text, place names, police messages |
| Shaders, mostly in `sombreado.blood`, `pele.blood`, `parede.blood`, `junta.blood`, `folhagem.blood`, `dobra.blood`, `capim.blood` | uniforms, functions, defines (`FRACO`, `AMASSA`) and comments inside strings | none |
| `game/blood`, `game/js`, `game/*.css` | names, comments, element ids and classes, console output | `index.html`, menus, workshop, room panel, telemetry notice, `falas.js`, vehicle names |
| `servidor` | names, comments, tests, scripts | errors a player can see, and the old address page |
| `tests` | names, test titles, assertion messages, runner options, `defeitos.tsv` | labels the tests look for on screen |
| `provas` | seven reports, proofs, mutation scripts | labels quoted from the game |
| `pipeline`, except `gerador` | names, comments, script output, `origins.json` | signs and lettering, voice lines, place names |
| `pipeline/gerador` | the old three.js game, kept as a recording tool | text it records into the map |

JSON is not in the table, because most of it is data. `pipeline/blood/origins.json`, `packs.json` and `startup_files.json` are first-party configuration and belong to the pipeline batch.

### Excluded

- `pipeline/gerador/vendor`, `pipeline/raw`, `game/fonts`, and the third-party license files
- binary and generated data under `game/`, which only changes when its generator does
- `LICENSE`, and the license and credits sections of `README.md`

## Contracts

Something outside the source file depends on these names. Renaming one takes a compatibility decision, not a search and replace.

| Contract | Examples | What breaks |
|---|---|---|
| Saved choices | `gtasl_opt`, `gtasl_garagem`, `gtasl_telemetria`, and the fields inside | players lose their options and garage |
| Links | `?sala=`, `?toque`, `?leve`, `?medir`, `?sem=` | shared invites and saved links |
| Room protocol | message types `oi`, `fora`, `some`; `PROTO` in `game/js/proto.js` | open pages can no longer talk to the server |
| Server storage | tables `carros`, `mundo`, `eventos`, `sessoes`; classes `Sala`, `Telemetria`; `TELEMETRIA_CHAVE` | stored rooms and telemetry, or the deploy |
| Telemetry values | `toque`, `computador`, `outro`, summary fields | the server rejects events, and history splits in two |
| Published addresses | `/sala/*`, `/telemetria/*`, every file under `game/` | cached pages request files that no longer exist |
| WebAssembly exports | 77 distinct `jogo_*` names in `blood/` | the page, tests and proofs that call them |
| Data formats | `.bin` headers (`vivo`, `mostradores`), `catalogo.js` fields | generators, page and Blood must change together |
| Build scripts run on other commits | `pipeline/blood/compila.sh`, `pipeline/blood/versao.mjs` | `publicar.yml` and `game_at.mjs` run them by path on older commits, which have the old names |
| Required checks | job ids `regras` and `origens` | pull requests wait forever for a check that never reports |
| Commit trailer | `Gerado-ok:` | the generated-data check stops accepting it |

Element ids and classes, environment variables and command options are internal, but tests and scripts repeat them. Change both sides together.

### Source read as text

Some scripts read other source files with regular expressions. A rename can break them, or worse, make them match nothing.

- `pipeline/blood/contract.mjs` reads tables by name (`NOMES`, `VAGAS`, `PAPEIS`, `PATIOS`, `FIXOS`, `CARGAS`, `SALA`), and stops when it does not find one. A comment or a rename of anything else does not change `PROTO`.
- `tests/protocol.test.mjs` compares exact lines of `rede.blood`, `vida.blood`, `vacas.blood` and `treino.blood` with `pipeline/blood/protocol.mjs`.
- `tests/regras.mjs` searches for `m.altura`, `m.chao`, `T.pronto(` and file names, with an exact count per file.
- `tests/propriedades/defeitos.test.mjs` reads `defeitos.tsv`.
- Several generators in `pipeline/blood` extract code and shaders from `pipeline/gerador`.
- Many proofs in `provas/` search for exact source text, and the mutation scripts replace it.

Search for the old name in the whole repository before each rename, strings and regular expressions included.

## Audit proposal

Add `tests/language.mjs`, run by `.github/workflows/regras.yml`. It needs no new dependency and has four measures, each reported per area:

| Measure | How it is counted | Target |
|---|---|---|
| Prose | flagged lines in documentation | 0 |
| Names | declared names and path segments with a word from the Portuguese list | 0 outside contracts |
| Developer strings | flagged strings outside the player text list | 0 |
| Player text | strings in the player text list, compared before and after | no unplanned change |

- The Portuguese word list starts with the first column of the glossary and grows with each batch. Split names on case and `_` and match whole words, so that `para` does not flag `parameter`. Words that are also English, such as `came`, stay off the list.
- The player text list and the contract list are files with a reason on each line, so an exception shows up in review.
- The counts are a ratchet, like `GROUND_READS` in `tests/regras.mjs`: a pull request may lower them and never raise them, and a lower count must be recorded.
- The check needs a test of its own with one planted example for each measure, to prove that it fails when it should.

Zero flagged words does not prove good English. Each batch still needs a reader.

## Batches

One pull request per row, or several where the row says so. Every batch keeps behavior the same.

| # | Batch | Depends on | Extra proof beyond the usual tests |
|---|---|---|---|
| 1 | Root docs, `blood/README.md`, policy, glossary, this inventory | | `PROTO` unchanged, links resolve |
| 2 | `tests/language.mjs` and its lists | 1 | planted examples fail |
| 3 | Remaining docs: `blood/INVENTARIO.md`, `provas/**/*.md`, `tests/quadros/README.md`, `defeitos.tsv` | 1 | `defeitos.test.mjs` |
| 4 | CI names, messages and files | 2 | required checks updated on GitHub in the same step as `regras` and `origens` |
| 5 | Developer messages everywhere, no renames. Comments are not translated: they were removed, and `tests/regras.mjs` refuses new ones | 2 | `jogo.wasm` rebuilt and compared; `PROTO` unchanged |
| 6 | `tests`, then `provas`: names and titles | 5 | `node provas/run.mjs --mutants` still catches every mutant |
| 7 | `servidor`: internal names | 5 | `npm test`, `telemetria:teste`, rooms with two players |
| 8 | `game/blood` and `game/js`: names, ids and classes | 5 | browser tests; before and after screenshots of each menu |
| 9 | Blood, one group of modules per pull request | 5 | property tests; `jogo.wasm` rebuilt; frame time compared |
| 10 | Shaders, separate from batch 9 | 9 | before and after frames of the fixed scenes, on computer and phone paths |
| 11 | `pipeline`: Blood generators, map scripts, `frota`, then `cidade` | 5 | outputs rebuilt byte for byte |
| 12 | `pipeline/gerador` | 11 | the generators that read it give the same output |
| 13 | Contracts worth migrating, and file and folder names | all | old saves, old links and an old open page still work |

Rules for ordering:

- Renames in `sala.js` and `rede.blood` do not change `PROTO`. Message kinds and keys do: they are in `pipeline/blood/protocol.mjs`, and belong to batch 13.
- `pipeline/cidade` has 1,092 files, most of them small and alike. Rename the shared kits with a script that also updates every caller, and commit the script's command in the pull request.
- Batch 13 comes last because moving files makes every other open branch conflict.

### Decisions needed

1. **Changelog.** `CHANGELOG.md` stays in Portuguese because it is written for players, although the game does not show it.
2. **Old game.** `pipeline/gerador` is only a tool. Batch 12 could be dropped if it is going away.
3. **Contracts.** Saved keys, links and stored tables are invisible to contributors most of the time. The recommendation is to keep them and list them as exceptions, instead of carrying compatibility code.
