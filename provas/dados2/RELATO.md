# Fatia `dados2`: índices que mudaram de lista e os formatos que ninguém tinha lido

Continua `provas/dados`. Reusa o porte `provas/dados/pln.mjs` (gzip + PLN1) e não refaz nada de lá. Cada script imprime uma linha por invariante (`VEREDITO ID frase`) e sai com 0 só quando todo veredito bate com o esperado. Todos aceitam `--muta`, que estraga uma cópia na memória; cada linha foi vista mudando pelo menos uma vez (em `edge.mjs`, U2 muda com `--no-cut`).

```
for s in gauges pavement detail undergrowth edge blocks map small_items camadas square doors; do node provas/dados2/$s.mjs; done
```

Tempos com a máquina dividida: de 0,4 s a 15 s, menos `doors.mjs`, que abre os 118 arquivos de veículo e levou 3 min 52 s de relógio para 10 s de processador. Com `--muta` ele só abre dois.

| ID | Invariante | Onde | Veredito | Método | Evidência |
|---|---|---|---|---|---|
| V0-V2 | `MOSTRADORES` tem, para cada veículo, uma linha por mostrador do `.perto.bin` de hoje, do mesmo jeito | `relogios.blood`, `quadro.blood:1679`, `modelo.blood:153` | PROVED | os 75 veículos | `gauges.mjs` |
| P0-P2 | `pele.bin` cita os 539 pedaços de `piso/` e cada bloco cai inteiro no seu e abre com os bytes que `Piso.comeca` cobra | `piso.blood:96,209` | PROVED | os 5163 blocos | `pavement.mjs` |
| P3-P5 | Os cantos trazem nv pontos, nenhum índice passa de nv, nada sobra, e todo ponto fica no mundo e na caixa do bloco (pior: 0,000 m) | `piso.blood:121,134` | TESTED | todos os blocos, pelo porte de `cantos` e `pontos_do_piso` | `pavement.mjs` |
| P6 | Cada pedaço de `piso/` é de um grupo só de `split_chunks.py`, os 15 da abertura primeiro | `split_chunks.py:piso` | PROVED | os 539 | `pavement.mjs` |
| P7-P8 | Nenhum byte sobra em `piso/` nem no corpo de `pele.bin`; mapas com w*h*c bytes; postes de seis números no mundo | `piso.blood:66-110` | PROVED | tudo | `pavement.mjs` |
| P9 | Os pedaços de piso de CEDO são da abertura | `somas.js`, `startup_files.json` | PROVED | os 13 | `pavement.mjs` |
| D0-D3 | `detalhe/` tem 0..50; blocos e peças cabem no arquivo, abrem com (nv*7+ni)*4 bytes exatos, índices < nv | `detalhe.blood:83-134` | PROVED | 630 blocos, 22 peças | `detail.mjs` |
| D4-D5 | Todo ponto de parede (`da_parede`) aponta uma linha que existe e do mesmo tipo dele, também os do sul que `join_south.mjs` renumerou | `detalhe.blood:131`, `tons.blood:59`, `join_south.mjs:44` | PROVED | 1 130 983 pontos | `detail.mjs` |
| D6-D8 | Pontos no mundo e na caixa (pior 0,000 m); peças 28 B, sólidos 36 B, rampas 28 B; nenhum byte sem dono | `detalhe.blood:143-160` | PROVED | tudo | `detail.mjs` |
| B0-B3 | `mato.bin`: tamanho exato, índices, quadros únicos com cada planta no seu quadrado de 256 m, tipo < 29 | `bosque.blood:102-133,229` | PROVED | 83 144 plantas | `undergrowth.mjs` |
| B4 | RUA, PINHEIRO, JERIVA..., MODELADAS, TERRENO_BALDIO e PRIMEIRA_DO_CANTEIRO apontam as espécies certas de `mato.bin` | `bosque.blood:20-34` | PROVED | todas | `undergrowth.mjs` |
| B5 | As moitas que `square.js` planta estão em MOITAS_DA_PRACA e têm lista em `detalhe.bin` | `detalhe.blood:180`, `square.js:95` | PROVED | 3 | `undergrowth.mjs` |
| E0-E2 | `beira.bin`: blocos únicos de 64 m no mundo, cobrem o arquivo, abrem em 65 536 bytes | `beira.blood:44,119` | PROVED | 1149 | `edge.mjs` |
| U0-U1 | `mesh.curb` cobre `guias.bin` em sequência, blocos únicos no mundo | `beira.blood:297` | PROVED | 92 | `edge.mjs` |
| U2 | Nenhum ponto de meio-fio foi cortado no limite do u16 | `build.py:213-219`, `beira.blood:312` | REFUTED | todos os pontos | `edge.mjs` |
| Q0-Q1 | Cada quadra de `quadras.json` (= `lista.json`, na ordem) tem `q/` e `q/longe/`, sem arquivo a mais | `jogo.blood:1575-1587` | PROVED | 1070 | `blocks.mjs` |
| Q2 | A obra k do arquivo da quadra é a obra k de `quadras.json` (mesmos a e b), perto e longe | `cidade.blood:460` | PROVED | 2140 arquivos | `blocks.mjs` |
| Q3-Q7 | As seis tabelas de cada malha cabem, tintas e índices dentro, M com 3-5 ou 12+ números, caixa de longe aponta sólido de 6 | `cidade.blood:522-566,348` | PROVED | 173 933 malhas | `blocks.mjs` |
| Q8 | `caixas()` desenha toda caixa de longe que `blocks.mjs` grava | `cidade.blood:348`, `blocks.mjs:51` | PROVED, consertado | as 10 889 | `blocks.mjs` |
| A0-A2 | `mapa.js` tem os números de `mundo.blood`; `mapa.bin` é exatamente o que `abreMapa` corta; LETRA_FIXO tem uma letra por FIXOS | `mapa.js:8-13,31` | PROVED | tudo | `map.mjs` |
| A3 | Todo parque com nome de `world.json` está em LUGARES | `marcos.blood:16`, `carta.blood:192` | REFUTED | os 13 | `map.mjs` |
| M0-M1 | `pecinhas.bin` e `nave.bin`: tamanho exato, pontos finitos, índices e partes dentro | `modelo.blood:386` | PROVED | os dois | `small_items.mjs` |
| M2 | Todo nome que `quadro.blood` pede está em `pecinhas.bin` | `quadro.blood:1773-1870` | PROVED | 19 | `small_items.mjs` |
| M3-M4 | `serra.bin` sem sobra e com per > 0; `vaca.bin` com as quatro tabelas dentro e índices u16 < n | `serra.blood:46`, `vacas.blood:46` | PROVED | os dois | `small_items.mjs` |
| L0-L4 | `mat.json` é CAMADAS na ordem; MS/MC (pele.blood) e MS_/MC_ (sombreado.blood) são 1/tamanho e cor média da camada de mesmo número | `materials.py`, `pele.blood:32`, `sombreado.blood:283` | PROVED | as 31 | `camadas.mjs` |
| L5 | ESC/MED de MATERIAIS batem com a camada de TIRA, que tem de ser quadrada | `sombreado.blood:245-249` | LATENT | as 16 tiras | `camadas.mjs` |
| L6 | Os números de camada soltos (metal 22, concreto 15, madeira 20, madeira pintada 21, grama 23, folhas 28) apontam o material certo | `sombreado.blood:291-335`, `pele.blood:48,354` | PROVED | 7 lidos à mão | `camadas.mjs` |
| R0-R4 | Os recortes de porta citam peças que existem e cabem nos pontos e triângulos delas, sem palavra a mais | `porta.blood:13-41`, `modelo.blood:305-345` | PROVED | 118 arquivos | `doors.mjs` |
| R5 | Os pontos marcados de porta ainda são a porta do carro de hoje: do lado certo e no vão (pior 10 cm) | idem | PROVED | 808 960 pontos | `doors.mjs` |
| H0-H2 | O furo do canteiro 6 é a planta da construção 6816 de `world.json`, que `avulsas.blood` pula por ser da igreja e que o modelo da igreja desenha | `square.py:53`, `avulsas.blood:21`, `quadro.blood:1269` | PROVED | o furo | `square.mjs` |

## REFUTED e LATENT

**Q8 casas de bairro sem caixa de longe (consertado).** `caixas()` agora aceita as linhas de 5 números. O que acontecia: `blocks.mjs` grava a caixa de longe de cada casa com 5 números, e só põe mais 2 (cor do oitão e rumo da cumeeira) quando a casa tem oitão. `caixas()` em `cidade.blood:348` pula toda linha com menos de 7, mas o resto da função já trata `v[6] == 0` como telhado de quatro águas. Resultado: 3187 das 10 889 casas de bairro (29%) não têm caixa, e de longe os bairros aparecem com buracos onde há casa de telhado de quatro águas. Acontece em toda partida; não rodei o jogo, a prova é o texto dos dois lados e a contagem nos dados. Correção menor: `if v.len() < 5 { continue }` e ler `v[5]` e `v[6]` como zero quando faltam.

**U2 meio-fio cortado na borda do bloco.** `build.py` põe cada trecho de meio-fio (até 8 m) no bloco de 256 m do meio dele e grava `round(v*200 + 200)` cortado em 0. Um trecho que começa até 4 m antes do canto de baixo perde a ponta: 244 coordenadas valem exatamente -1 m, contra uns 15 por faixa de 0,1 m ao lado (o pico só pode ser corte). Do lado de cima o mesmo excesso chega a 3,87 m e cabe no u16. O dano é pequeno: `Guias.no_bloco` só serve para pôr as folhas caídas rente ao meio-fio, que nessas pontas ficam até 3 m fora. Não rodei `build.py` (pede os dados brutos). Correção: gravar com folga de 4 m (`v*200 + 800` e `- 4.0` em `Guias.no_bloco`).

**A3 Estádio Mar Grosso fora de LUGARES.** É o mesmo mal de CANTEIRO, numa lista que cresceu em vez de mudar de ordem: o parque entrou em `world.json` com a12f9b27 e LUGARES, copiado à mão em `marcos.blood`, ficou com os 12 de antes. `carta.blood:192` dá a zona pelo lugar mais perto em 75 m, e lá a carta diz outra coisa. O mapa (`mapa.bin`) já tem o nome. Correção: a linha `("Estádio Mar Grosso", -2482.8, 4561.4)` em LUGARES, ou gravar LUGARES de `world.json` como `map.mjs` faz.

**L5 palmeira esticada (LATENT).** A tira 15 de MATERIAIS aponta a camada 26, palmeira, que tem 1,3 por 2,6 m, mas `le(k, u)` divide os dois eixos por `ESC[15] = 1.3`: a casca sairia achatada pela metade na vertical. Hoje nenhum programa chama `le(13)`, `le(14)` ou `le(15)`, então não aparece. Correção, quando alguém for usar: ESC em vec2, ou dividir v por 2,6.

**P4 de `dados`, resolvido.** O furo de uns 15 por 3 m no canteiro 6 é a planta da construção 6816 de `world.json` (14,6 por 3,4 m, sem nome, girada como a nave), um anexo ao lado da Matriz. `square.py` tira dos canteiros toda construção (`construido`). No Blood, `avulsas.blood` não a levanta porque está a 16 m do ponto reservado à igreja, e o modelo da igreja tem 1220 pontos dentro dela: quem desenha o anexo é a igreja. Ao perder o furo, `praca_planta.blood` marca como canteiro um chão que fica debaixo do anexo. Não se vê, e `pombos.blood:86,184` usa `em_canteiro` só para manter os pombos fora, o que dentro de um prédio é o certo. A cópia perde o furo, mas isso não faz mal.

## O que mais vi pelo caminho

- `game/blood/mesas.bin` é publicado e tem soma, mas o jogo pede `../arv/c/mesas.bin` ou `../arv/m/mesas.bin` (`jogo.blood:165`). Ninguém lê o de `game/blood/`.
- `pecinhas.bin` traz `noel`, que nenhum `Chapeu` usa; MOITAS_DA_PRACA tem `buxinho`, que `square.js` nunca planta. Ocupam lugar e não quebram nada.
- O mapa do chão (45 166 quadrados de 16 m) saiu de `pele.bin` para `pipeline/raw/ground.bin.gz`: só `join_south.mjs` e `ground_tiles.py` o leem.
- As fotos de material (500 a 530 em `jogo_foto`) e os arquivos de veículo (500 + k em `jogo_chegou`) usam os mesmos números, mas por caminhos separados em `ponte.js`: não se misturam.

## Item 1: o que guarda número de lista

Além de CANTEIRO, procurei número que aponta lista nos `.blood` gravados por programa, nos escritos à mão, nos arquivos publicados e em `mapa.js`, e comparei pelo conteúdo: MOSTRADOR_DE (veículos), LETRA_FIXO (FIXOS), LUGARES (parques), constantes de espécie, MODELADAS e PRIMEIRA_DO_CANTEIRO (mato.bin), TIRA, MS e MC (camadas), recortes de porta (pontos e triângulos do carro), obras de `arv/q` (ordem de `quadras.json`), `fundo` (sólidos da obra), `mesh.curb` (guias.bin), linhas das paredes do sul, blocos de `beira.bin` do sul, pedaços de `piso/` e `detalhe/`, e os números de piso de CEDO. Só LUGARES ficou para trás. Os pedaços do chão (`chao/N`) não mudam de número porque CX não mudou, o que `provas/dados` já cobre. PATIOS aponta a própria tabela de `yards.js`, gravada junto, e IGREJA (`nave.blood`) guarda lugares, não números de lista.

## O que li e o que não li

Li: `pipeline/blood/join_south.mjs`, `split_chunks.py`, `split_skin.mjs`, `world.mjs`, `gauges.mjs`, `places.mjs`, `yards.mjs`, `map.mjs`, `pipeline/materials.py`, `square.py`, a parte de meio-fio de `build.py`, `blocks.mjs` (fundo), `doors.mjs` (abrePeca e parte), `pipeline/frota/vehicle_file.mjs` (le); em Blood, `piso.blood`, `detalhe.blood` (le a finca), `bosque.blood` (le, plantadas_em, constantes), `beira.blood` (le, marca, Guias), `cidade.blood` (lista, caixas, Obrando.indice, anda, poe), `modelo.blood` (le_painel, le_pecinhas, leitor das peças com recorte), `porta.blood` (recorte), `serra.blood`, `vacas.blood` (le), `marcos.blood`, `relogios.blood`, os trechos de `quadro.blood` com mostradores, miudezas e igreja, `jogo.blood` (abertura e abre_um), `avulsas.blood` (o laço das construções), `pombos.blood` (em_canteiro), as tabelas de `sombreado.blood` e `pele.blood`; `game/blood/mapa.js` (abreMapa e marcas) e `ponte.js` (pedidos).

Não li, ou só passei os olhos: `skin.mjs` por dentro (as tabelas de `pele.blood` conferi contra `mat.json`, não contra o gerador), `detail.mjs` e `undergrowth.mjs` além do cabeçalho, `nave.mjs` e a tabela IGREJA de paredes, `frota.blood` além de NOMES, `parede.blood` e `skin_glsl.mjs` além do prelúdio. O formato de `.perto.bin` além do recorte das portas fica com `provas/dados` (K0-K3). Os portes desta fatia são de leitores curtos; só P3-P5 dependem de um porte que não confrontei com o Blood rodando, e por isso ficam TESTED.
