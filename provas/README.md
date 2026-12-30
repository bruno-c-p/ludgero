# Implicit invariants

What the game needs to be true and that no type, test or check guarantees. Each item has a proof or a counterexample.

```sh
node provas/run.mjs              # every proof
node provas/run.mjs sala/        # only those in one folder
node provas/run.mjs --mutants    # breaks copies of the code and checks that the proofs notice
```

Needs `npm ci` in `servidor/`, `uv`, Blood 0.0.20 and LLVM 20 from Homebrew. None of them opens a browser. Run separately: `sh provas/desenho/mutants.sh` and, in `blood/`, `blood test jogo/prova_protocolo_tests.blood --engine vm`.

## Verdicts

| Word | Meaning |
|---|---|
| PROVED | holds in every case of the domain stated on the line |
| REFUTED | there is a counterexample that today's game or data reaches |
| LATENT | there is a counterexample, but nothing reaches it today |
| TESTED | passed on a sample; it is not a proof |
| OPEN | not known yet |

A proof fails when its verdict changes. Fixed a defect? Change the expected verdict in its script.

## What breaks today, in order of repair

| Code | What happens | Where | Smallest fix |
|---|---|---|---|
| S-SONO-FANTASMA | a pedestrian of someone who left right after the room woke up stands still forever | `rede.blood`, `tchau` | on `tchau`, remove what belonged to whoever left |
| S-POLICIA | whoever hides the tab during a chase comes back with police their friends cannot see | `rede.blood`, `tira_vivo` | on the `some` of something of mine, `avisei = false` |
| S7 | a very hard head-on crash reaches the other player cut to 60 | `sala.js:99` | a ceiling of about 130 |
| O4, O5 | `generate.sh` rebuilds a world 2 km smaller and without the ravine woods | `pipeline/generate.sh` | call `south.py` and `gullies.py` |
| A3 | near Estádio Mar Grosso the place name comes out wrong | `marcos.blood` | one line in `LUGARES` |
| B3c | pulsing neon needlessly turns on the drawing of separate wheels | `oficina.blood:40` | mask `0x1DFFF` |
| R4 | 13 streets are outside the network: the route to them is a straight line | `rota.blood` | connect the streets in the data |
| SIM11 | the SANTO cheat with police nearby loses rows of the bone table | `policia.blood:436` | keep `pil` in the swap |
| SIM06 | whoever falls off a car hits it if another car disappears at that instant | `queda.blood:327` | compare `solta.1` with `v.num` |
| E5 | the sky of the first night reads the noise before anyone binds it | sky pass | the sky pass binds the noise |
| U2 | 244 curb ends cut: fallen leaves up to 3 m out of place | `build.py`, `beira.blood` | 4 m of slack |
| S-NOME | nickname cut in the middle of an emoji | `sala.js`, `texto` | cut by character |

Already fixed, and the proof now requires them to stay that way: A8 (`?sem=longe,perto,guarda,oculto`), R2 and R3 (avenue median), Q8 (distant houses), S-SONO-SOME and S-SONO-ROUBA (the car of whoever is driving when the room sleeps).

The line numbers, here and in the reports, are those of commit 4a46b482, before the comments were taken out of the code.

The LATENT and OPEN items are in each folder's report, with what holds them back.

## Reports

[sala](sala/REPORT.md), [protocolo](protocolo/RELATO.md), [simulacao](simulacao/RELATO.md), [fisica](fisica/REPORT.md), [dados](dados/REPORT.md), [dados2](dados2/RELATO.md), [desenho](desenho/RELATO.md).

The model of the two-player theft, in `blood/prova`, already existed. Its four tests pass, but two need more than the default 30 s: use `--timeout`.

## Limits

The list is what one reading of the code found, part by part. No tool guarantees that an invariant is not missing. The room defects were reproduced in the local workerd; the others come from the sources, the data and `jogo.wasm` running in node, without seeing the screen.
