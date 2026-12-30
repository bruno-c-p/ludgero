# Implicit invariants of the physics (blood/jogo)

Slice `fisica`: the calculations for cars, people, motorcycles, the drone and loose parts, plus item SIM03, which the `simulacao` slice left open. What these calculations assume with no type, check or test to guarantee it, each with a proof or a counterexample.

## Table

| ID | Invariant | Where it is assumed / where it must hold | Verdict | Method | Evidence |
|---|---|---|---|---|---|
| SIM03 | `tira_vivo` and `troca_dono` never call `some(0)`, the Fusca in the square | rede.blood:780 and 925; nid writes in rede.blood:302, 370, 436, 619, 755, 888, 1078, vida.blood:249 | PROVED | induction over every write of nid and vaga, and over what the room sends | `sim03.mjs` |
| SIM03b | Nobody sends 1 << 32 in a `v` list | sala.js `cidade` accepts any id; vida.blood:249 remakes the Fusca with the old nid and `sala` false | LATENT | reading both ends | `sim03.mjs`. Needs a forged client |
| FIS01 | Every FROTA row divides by a positive number in the car calculations, and the axle loads stay positive | fisica.blood:58, 94, 112, 119, 151-154, 184-193, 212, 222, 349, 447, 477-518; frota.blood | PROVED | finite domain: 75 rows, with and without the patrol car spec from fisica.blood:281-287 | `fisica_tests.blood` |
| FIS02 | The body spring does not grow by itself | fisica.blood:581-586 | PROVED | semi-implicit Euler is stable if h a < 2 and h² k < 4 - 2 h a, checked on the 75 rows with h = 0.02 | `fisica_tests.blood` |
| FIS03 | The `dt` that reaches the physics is never zero | fisica.blood:230-232 (`af = (f - f0) / dt`, `eixo = chega(...)`); jogo.blood:661 (`jogo_simula` without a clamp) | LATENT | written proof, each link run with the real `limita` and `chega` | `fisica_tests.blood` |
| FIS04 | In the game, the physics step stays in [0.0005, 0.02] s | jogo.blood:1765; fisica.blood:289-290 | PROVED | calculation below, plus a sample of 20,000 dt values | `fisica_tests.blood` |
| FIS05 | `perna_ate` never receives the ankle at the hip | levanta.blood:15-17 (`/ (2 a d)`); called in passo.blood:290 | LATENT | the real function with d = 0 | `fisica_tests.blood` |
| FIS06 | The interpolated curves increase strictly in the first column | equilibrio.blood:8-9 and 16; atleta.blood:106 and 114 | PROVED | finite domain: the three tables | `data.mjs` |
| FIS07 | The `Gente.ate_osso` loop ends and fits in the queue of 16 | passo.blood:71-78; `pai` in game/gente/gente.bin | PROVED | finite domain: 48 bones, each parent before the child, deepest chain 11 | `data.mjs` |
| FIS08 | The captured acts have positive frames, fps and hip height, and the frame levanta.blood reads exists | levanta.blood:5 and 10; passo.blood:91-93 | PROVED | finite domain: 9 acts | `data.mjs` |
| FIS09 | The body cycles have frames, fps and hip height above zero, and the walking ones have speed | gente.blood:241-255, povo.blood:135 | PROVED | the 34 cycles in `gente.bin` | `data.mjs` |

Each check was broken on purpose in a copy and failed: `mutants.mjs` makes 10 changes in copies of `blood/jogo`, `sala.js` and `gente.bin`, and 5 in the calculations of a copy of the Blood test. All 15 mutants are caught.

## SIM03, the proof

The Fusca is always index 0 (SIM02). `tira_vivo` and `troca_dono` return early on nid 0 and find the car only through `carro_da_rede`, which does not find nid 0. So `some(0)` requires the Fusca's nid to arrive in a `some`, `r` or `dono` message.

1. **The Fusca only has nid 0 or 1 << 32.** The writes of a vehicle nid are in eight functions, and `sim03.mjs` checks that there is no other. `assume` gives 1 << 32 only with `i == j.meu`. `chega_carro` only reaches index 0 through the nid it already has, through `nid == 1 << 32`, or through the vaga. The Fusca's vaga is 0: it is born with `Motorista { fixo: 1 }` (jogo.blood:1511), and every `Motorista` with a vaga either goes through `entra_carro`, which puts the car at the end of the list, or copies the vaga that was already there. `chega_vivo` does not have the 1 << 32 shortcut, and `conta_rua` and `limpa_rua` skip `j.meu`. `povoa` remakes the Fusca with the old nid. The other writes set 0.
2. **1 << 32 never enters a `v` list.** Only `conta_rua` writes the list, and it skips `j.meu`. No other vehicle has 1 << 32. `assume` gives that nid only to the Fusca. `chega_carro` sends 1 << 32 to the Fusca. `chega_vivo` would only relay a 1 << 32 that had already come from a `v` list, which would be circular. The new nids are `(2 << 32) | vaga` or `(sess << 32) | n`, with `sess` in [9, 0xFFFFF8] (rede.blood:411).
3. **The room only sends `some`, `r` and `dono` with ids from a `v` list.** `vivos` gains an id only in `cidade()`, and `cidade()` reads only the `v` list. `r` and the `some` from `esquece` and `olha` come out of `vivos`, and `dono` comes from `avisaDono` with ids from `vivos`. The starting point of the request was almost right: the `some` from `cidade()` (sala.js:161) does not come from `vivos`. It returns to the sender ids from their own `v` list that are already players' cars. Those ids also come out of a `v` list, so the conclusion holds.

Leaving the room and coming back does not open a path. `esvazia_sala(false)` leaves the Fusca with nid 1 << 32 and `sala` false, but `ouve` only handles `ola` with the room closed. `ola` calls `esvazia_sala(true)`, which resets the nid, unless I am in the Fusca. In that case `assume` sets `sala` again at the end of `ola`. The Fusca's `longe` only becomes greater than 0 through `chega_carro` (which sets `sala` as well), through `chega_vivo` or `troca_dono` (which require the nid) and through `tchau` (which only changes a `longe` that was already greater than 0).

**SIM03b (LATENT).** The proof holds for players running this code. A forged client can send 1 << 32 in the `v` list. The room accepts it if no player's Fusca is in `carros`. On another player's screen, their Fusca has nid 1 << 32 and `sala` false after `povoa` remade it (Fusca blown up, player more than 200 m away, vida.blood:247-252). Then `chega_vivo` finds index 0 and sets `longe`, and the next `some` or `r` with that id reaches `some(0)`. From then on `meu` points to another car. This was not reproduced. What keeps it out of reach is that no client sends that. The smallest fix is `if c == j.meu { return }` in `tira_vivo` and `troca_dono`, or making `chega_vivo` refuse `nid == 1 << 32`.

## FIS04, the calculation

`um_quadro` does `dt = limita(dt0, 0.0005, 0.1)`. With a finite dt0, dt stays in [0.0005, 0.1]. NaN escapes the clamp, and that is SIM12. `anda` uses `n = limita(ceil(dt / 0.0095), 1, 8)` and `h = dt / n`. With n = 1, h = dt ≥ 0.0005. With n ≥ 2 and without the clamp at 8, dt > 0.0095 (n - 1), so h > 0.0095 (n - 1) / n ≥ 0.00475. With the clamp (dt > 0.076), h = dt / 8 ≤ 0.0125. Far from the player, the divisor 0.02 gives n ≤ 5 and h ≤ 0.02. The divisions by `dt` in `rodar`, `altura` and `mola` receive that h. Whoever calls `Carrinho.anda` in the frame passes the `dt` from `mexe`.

## LATENT

**FIS03, a zero dt poisons the car.** `jogo_simula` (jogo.blood:661) calls `mexe` with the dt it receives, without a clamp. Only `tests/blood/entrega.mjs` calls it, always with 0.05. With dt = 0, `anda` gives n = 1 and h = 0. In `rodar` nothing is added to f, so `af = (f - f0) / 0` is 0 / 0. `eixo = chega(eixo, limita(af, -11, 9), 14, 0)` stores NaN, because `limita` returns NaN and `chega` does not leave it. It is the only write to `eixo`, so it stays NaN. In the next frame, already with a normal dt, `tr`, `nf`, `mf` and the tire force become NaN. So do f, l and w, and line 225 does not reset them (NaN < 0.35 is false). `vx`, `vz` and the position (`limita` in fisica.blood:335) stay NaN forever. The damage would be the car disappearing from the screen and sending NaN to the room. The whole `Carrinho.anda` did not run: `Mundo.novo()` exceeds the VM limit, and `rodar` is private to the file. Each link ran with the real functions. The smallest fix is to clamp in `simula` as in the frame: `let dt = limita(dt, 0.0005, 0.1)`.

**FIS05, a leg with the ankle at the hip.** `perna_ate` divides by `2 a d`. With d = 0 and thigh equal to shin, the result is 0 / 0, `arco(NaN)` is NaN and the whole leg becomes NaN. With different bones it gives infinity, and `arco` clamps at ±1. What keeps it out of reach: the only call (passo.blood:290) asks for the ankle of a captured pose, never exactly at the hip. I did not check whether any body has equal thigh and shin. The smallest fix is `let d = limita(hip(z, y), 0.001, (a + b) * 0.9985)`.

## What stays OPEN

- `jogo_simula` with a negative or NaN dt, besides zero. Also `atleta.blood:676-681` (`dx / dt`) and the other `/ dt` in atleta, drone and solto with dt = 0. They follow the same path as FIS03, but were not reproduced.
- The motorcycle was read later, by hand: `pilotar`, `empina`, `arrasta` and `equilibra` only divide by `dt` (FIS03), by `v`, `terra` and `wb` from the spec (FIS01), or after checking for zero. What remains is `t / eq` in `empina` (motos.blood:113), which only gives 0 / 0 if the motorcycle starts a wheelie on a slope exactly equal to its balance point. It was not reproduced.
- `treino.blood:186` (`1 / s`), `atleta.blood:242` (`x / e / t`) and the quaternion in `Avulso.rola` (solto.blood:215, which divides by the length of a product of unit quaternions and assumes `o.q` is unit from the start). Seen in the sweep, without proof.
- Drone, loose objects and exercises, also read later: the drone's direction uses `max(0.01, ...)`, the turn is only normalized above 0.0001 and the palm adds 0.0001.

## What I read and what I did not

Read in full: fisica.blood (except `pilotar` and the motorcycle functions called from it), levanta.blood, `assume`, `chega_carro`, `esvazia_sala`, `ouve`, `limpa_rua`, `tira_vivo`, `chega_vivo`, `troca_dono` and the car loop of `conta_rua` in rede.blood, `some` and the return of the Fusca in `povoa` (vida.blood), and in sala.js `estado`, `cidade`, `revisa`, `avisaDono`, `olha` and `esquece`.

Read in part: passo.blood:40-160 (turns, `ate_osso`, `amostra`, `dobra`, `passada`), equilibrio.blood:1-30, solto.blood:56-70 and 150-240, drone.blood:135-215, and in `um_quadro` and `mexe` (jogo.blood) only the dt part.

Swept by pattern, without reading line by line: the nine sources for division, square root, `atan2`, `acos`, `asin`, `log`, `while`, conversion to integer and indexing. That gave 253 lines. Those with a constant divisor were dropped, and the others are in the rows above or in OPEN.

Not read: relogios.blood (the sweep found no division, square root or loop), treino.blood and atleta.blood beyond the lines from the sweep, and drone.blood outside flight.

## Running it again

```
node provas/fisica/sim03.mjs
node provas/fisica/data.mjs
node provas/fisica/blood.mjs
node provas/fisica/mutants.mjs
```

`blood.mjs` and `mutants.mjs` call `blood test --engine vm` with `BLOOD_CC=/opt/homebrew/opt/llvm@20/bin/clang` and the v0.0.28 toolchain. The tests are in `blood/jogo/fisica_tests.blood`.
