# Room: `servidor/src/sala.js`

The proofs run the real `Sala` class. `mundo.mjs` only fakes the Cloudflare platform and records what each player understood. The search goes on until no new state is left. Messages arrive instantly: network delay between room and player is covered by `blood/prova/roubo_tests.blood`.

| Code | What the code assumes | Where | Verdict | How |
|---|---|---|---|---|
| S-CARROS | Each car has at most one driver, who is its owner and is in the room, and nobody takes the wheel from whoever is driving | `estado`, `sai`, `fato` | PROVED | all 1,114 states, 3 players and 2 cars |
| S-RUA-GENTE | Each street thing has a single, present owner, and the room knows who knows it | `cidade`, `olha`, `revisa` | PROVED | all 5,770 states, 2 players, 1 thing |
| S-RUA-PEGA | The same, when the street car becomes a player's car | `estado` | PROVED | all 2,690 states, 2 players, 1 thing |
| S-RUA-TRIO | The same, with three players | `revisa`, `avisaDono` | PROVED | all 64,586 states, 3 players, 1 thing |
| S-RUA-POLICIA, S-POLICIA | The same, for the police | `revisa` | REFUTED | search, and reproduction in workerd |
| S-SONO | The room wakes up with the same cars, in the same place and with the same driver | `estado`, `fora`, `sai`, constructor | PROVED | all 807 states, 2 players and 1 car |
| S-SONO-SOME, S-SONO-ROUBA | The same, with someone arriving after the sleep | constructor | TESTED, fixed | reproduction in workerd and `servidor/teste.mjs` |
| S-SONO-FANTASMA | Whoever leaves takes along what they were simulating on the others' screens | `sai`, `revisa` | REFUTED | reproduction in workerd |
| S-NOME | The relayed nickname is whole text | `texto` | REFUTED | chosen input |
| S-FECHANDO | A player's number is only reused after everything of theirs has left | `webSocketMessage`, `todos` | LATENT | search |
| S-HORA | The room's hour stays between 0 and 24 | `entra` | LATENT | chosen input |
| S-TROCA | With everyone standing still, the thing that changed owner does not go back to the previous one | `revisa` | PROVED | Z3, any distance |
| S-FAIXAS | LONGE < VISTA < ENTRA < SAI | constants | PROVED | arithmetic |
| S-DESPEJO | With 40 ordinary cars, there is always one without a driver to evict | `estado` | PROVED | 6 wheels for 40 cars |
| S-TIPOS | No vehicle is called `p` or `v` | catalog | PROVED | the whole list |
| S-ANEXO | What is kept for each connection fits in the attachment | `serializeAttachment` | PROVED | largest case, 406 bytes |
| S-CORRIDA | Whoever joins as another leaves does not inherit the number before the `tchau` | `entra`, `sai` | TESTED | hundreds of handovers in workerd per run |
| S-CHAVE | A player's return key does not go to another player | `entra` | TESTED | messages of one session |

`mutants.mjs` breaks a copy of the room in thirteen ways, and the searches notice all thirteen.

## What breaks

**S-SONO-SOME and S-SONO-ROUBA (fixed).** With every tab hidden the room sleeps after about 10 s. It only saved parked cars: on waking, the car of whoever was driving disappeared or came back empty at its old spot, and a newcomer could take it. Now it also saves when the car appears, when it changes driver, when the owner hides the tab and when they leave. On waking, the driver comes back if their connection's attachment confirms the wheel. If the room sleeps with nobody reporting a hidden tab, the driver comes back, but the place may be the last one saved.

**S-SONO-FANTASMA.** The live city exists only in memory. If the room wakes up because of one player and a pedestrian's owner leaves before reporting everything again, the room does not know the pedestrian existed and does not send `some`. In the game, `tchau` does not touch `povo`, and `povo.blood:324` keeps forever whoever has `longe > 0`. The room's part was reproduced; the game's part was read. Smallest fix: on `tchau`, the game removes what belonged to whoever left and did not change owner.

**S-POLICIA.** Hiding the tab sends `fora`, and `revisa` deletes the police of whoever went quiet. The `some` also reaches the owner, but `tira_vivo` does not touch what is theirs. They come back sending only the summary, and the room throws away a summary of what it does not know. Their friends no longer see the officers chasing them. The room's part was reproduced; the game's part was read. Smallest fix: on the `some` of something that is mine, set `avisei = false`, so the next message goes out complete.

**S-NOME.** `texto` cuts at 16 units and can split an emoji in half. The name arrives with a broken sign at the end. Smallest fix: cut by character, with `[...s].slice(0, n).join('')`.

**S-FECHANDO.** A message of more than 200 thousand letters closes the connection without going through `sai`. Until the closing ends, another player can join with the same number and then be removed in their place. The game does not come near that size. Smallest fix: call `this.sai(ws)` before that `close`.

**S-HORA.** `m` refuses a negative hour, `oi` does not. The game never sends a negative hour.

## Read and not read

Read in full: `servidor/src/sala.js`, `servidor/src/index.js`, `servidor/teste.mjs`. Of `rede.blood`, only what receives and sends messages. Left out: the search with 4 to 6 players, with more than one thing in the street and with network delay, and `limpaMudos` after 150 s.
