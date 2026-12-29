# Data-oriented slices

The game keeps its entities in vectors of large records (`Quadra`, `Carrinho`, `Alguem`). A pass that needs two fields still reads the whole record. We fix this one cohort at a time: the fields a hot pass reads move to packed arrays, and the rest of the record stays where it is. There is no ECS framework.

## Rules for a slice

1. Measure first, and pick the cohort from a profile of real scenes.
2. Keep the index of each entity, and the order in which passes visit them. Draw merging and the random number sequence depend on both.
3. Give the packed arrays one writer. A copy with several writers goes stale.
4. Require identical frames from `provas/desenho/frame_digests.mjs` on both builds. Then break the writer on purpose and check that the frames differ.
5. Compare time with `provas/desenho/frame_times.mjs`, five runs per scene, with one build against itself as the control. Check the heap at startup too.

## Slice 1: city blocks

The city has 1,070 blocks. `quadras`, which picks the blocks to draw, was 15% to 17% of the processor time of a frame. Each `Quadra` takes at least 640 bytes (estimated from its fields). The visibility test needs 25 of them.

`BlockViews` in `cidade.blood` holds those 25 bytes in two arrays, in the order of `quadras`: `shown` (near mesh, far mesh, baked boxes or nothing) and `bounds`. `Cidade.put_piece` is the only writer after startup. Three passes read them: `quadras`, `Jogo.esconde` and `sombra_parada`. They open the full record only for the blocks that pass.

`sombra_parada` also stopped adding up the queued triangles again after each block outside the shadow. Such a block queues nothing, so the budget and the place where the pass resumes are the same.

Blocks are not in saves or room messages, and car physics does not read these arrays.

## Box tests with SIMD

After slice 1, `quadras` still tests boxes against the six view planes in three loops. Each was measured with real cameras in five places, against scalar code on the packed boxes. Every version gave the same answers in 200 views. Times are the fastest samples, in microseconds, in node on a busy M1.

| Loop | Boxes | Scalar | SIMD | Kept |
|---|---|---|---|---|
| Blocks with a mesh | 145 to 285 | 1.1 to 1.7 | 1.1 to 1.6, one box at a time. 1.7 to 4.8, four boxes at a time | scalar |
| Baked blocks | 742 to 884 | 5.0 to 6.0 | 1.9 to 6.2, four boxes at a time | scalar |
| Pieces of the blocks in view | 165 to 2,993 | 3.0 to 30.6 | 2.3 to 17.3, one box at a time | SIMD, `PlaneLanes.sees` |

`ve_caixa` stops at the first plane that rejects a box, so it wins where most boxes are out of view. Most pieces are in view and go through all six planes, and there `PlaneLanes.sees` helps.

Four boxes at a time also needs the boxes in columns: 25.7 KB more, and 1.5 microseconds to rebuild all of them. It did not pay for itself. `PlaneLanes` needs no new layout and no heap.

The best scalar version skips the test for pieces of a block that is wholly in view. It takes 2.6 to 17.4, so SIMD is only a little faster (47 against 51 over the five places). SIMD was kept because it does not depend on every piece being inside the box of its block, nor on treating empty pieces apart. Doing both takes 43.

This saves up to about 13 microseconds in a frame of about 2,000. `frame_times.mjs` cannot tell it from noise.

## Next cohorts

Shares are of the processor time of a frame, before slice 1, in the `square`, `avenue` and `drive` scenes. The time includes the functions each pass calls.

| Order | Cohort | Pass | Share | What to pack | Risk |
|---|---|---|---|---|---|
| 1 | Street detail (`det.blocos`) | `detalhe` | 4% to 5% | the same two fields. The pass also copies `det.partes[i]` for each visible piece | low: same shape as slice 1 |
| 2 | Pavement | `pisos` | 5% to 7% | bounds and what is loaded | low, but its loading has its own rules |
| 3 | Pieces of a block (`Pedaco`) | `Oculto.ainda_ve` | 6% to 7% | the box, 24 of 144 bytes. `antes` can become one array of bits | medium: most of this time is the occlusion test itself, which packing does not remove |
| 4 | Parked vehicles | `transita` | 11% to 15% | position, owner and whether it sleeps. Traffic already reads a packed `Vulto` | high: touches player physics, theft and rooms |
| 5 | Pedestrians | `movimenta` | 2% to 3% | position, `id`, `lider` and `faz`, for `desvia` and `fora_da_gente` | high for the gain: 158 lines in other files use `povo.l`, people move while the loop runs, and later people must see the new positions |

Pigeons and cows are independent, but they are under 1% of the frame. They are not worth a slice.

Measure again before each one. The shares change after every slice.
