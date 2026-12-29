# Fatia `dados`: o que os arquivos publicados precisam cumprir

Cada script imprime uma linha por invariante (`VEREDITO ID frase`) e sai com 0 só quando todo veredito bate com o esperado. Todos aceitam `--muta`, que estraga uma cópia na memória e faz cada linha mudar (visto para todas as linhas abaixo; em `hashes.mjs`, `--muta ARQ` e `--some ARQ`).

```
for s in somas chao ruas praca musculo veiculos pln_igual ordem glb; do node provas/dados/$s.mjs; done
```

Tempos medidos com a máquina dividida com outros agentes: de 0,2 s a 33 s (`pln_equal.mjs`).

| ID | Invariante | Onde | Veredito | Método | Evidência |
|---|---|---|---|---|---|
| S1 | A soma de cada arquivo em `somas.js` é a do arquivo publicado | `pipeline/blood/versao.mjs`, `game/blood/rede.js:49` | PROVED | todos os 3686 | `hashes.mjs` |
| S2 | Todo arquivo de dados das pastas de `DADOS` tem soma | `versao.mjs:9` | PROVED | todos | `hashes.mjs` |
| S3 | Todo arquivo das listas CEDO existe e tem soma | `pacotes.mjs`, `rede.js:66` | PROVED | todos | `hashes.mjs` |
| T1 | `pac/*.bin` é a junção exata dos arquivos da lista, na ordem que `rede.js` reparte | `pacotes.mjs:10`, `rede.js:61` | PROVED | os 25 | `hashes.mjs` |
| T2 | Todo gêmeo `.b.bin` abre no original sem o gzip de fora | `pacotes.mjs:25`, `rede.js:51` | PROVED | os 43 | `hashes.mjs` |
| T3 | `piso/` e `detalhe/` nunca chegam ao jogo sem o gzip | `pacotes.mjs:9` (miolo), `ponte.js:220`, `piso.blood:63` | LATENT | todos os pacotes e todos os 590 arquivos | `hashes.mjs` |
| C0 | Os pedaços do chão são 0..319 e `longe` | `jogo.blood:1532` | PROVED | todos | `ground.mjs` |
| C1 | Cada pedaço tem o tamanho exato que `Mundo.chega` pede | `mundo.blood:218` | PROVED | os 320 | `ground.mjs` |
| C2 | Todo índice de ladrilho existe (`< 9 + nt`) | `mundo.blood:237,350` | PROVED | os 320 x 1024 | `ground.mjs` |
| C3 | Todo índice de saliência existe (`<= ns`) | `mundo.blood:238,443` | PROVED | os 320 x 1024 | `ground.mjs` |
| C4 | A beira de cada pedaço tem a altura do começo do vizinho | `mundo.blood:225`, `pedacos.py` | PROVED | todas as 604 divisas | `ground.mjs` |
| C5 | `longe.bin` tem o tamanho que `Mundo.longe` pede | `mundo.blood:121` | PROVED | o arquivo | `ground.mjs` |
| R0 | Toda rua tem dois pontos ou mais, finitos e dentro de 8192 x 10240 m | `ruas.blood:48`, `Rua.em` | PROVED | as 1955 | `streets.mjs` |
| R1 | Os números de `cant` são ruas que existem | `ruas.blood`, `mundo.json` | PROVED | os 101 | `streets.mjs` |
| R2 | `cant` são as pistas de avenida com canteiro do mapa de hoje | `mundo.mjs`, `canteiro.mjs` | PROVED, consertado | a conta sobre as 1955 ruas; no mapa antigo ela dá as 101 do jogo em JavaScript | `streets.mjs` |
| R3 | Toda pista de `cant` acaba num cruzamento | `transito.blood`, `sai_na_rua` | PROVED, consertado com R2 | as 101 | `streets.mjs` |
| R4 | As ruas em que `Ruas.rota` anda formam um só pedaço | `rota.blood:56,104` | REFUTED | as 1270 | `streets.mjs` |
| P0-P3 | `praca_planta.blood` é a cópia de `PLANTA` (contorno, canteiros e fins) | `praca_planta.blood`, `pipeline/gerador/js/praca_planta.js` | PROVED | todos os números | `square.mjs` |
| P4 | Os furos dos canteiros vão para a cópia | `praca_planta.blood:7`, `avulsas.blood:172`, `pombos.blood:67` | OPEN | o canteiro 6 tem um furo, que a cópia perde | `square.mjs` |
| M1 | `ALCANCE` de `musculo.py` é o número do VS_GENTE | `musculo.py:17`, `sombreado.blood:584` | PROVED | os dois textos | `muscle.mjs` |
| M2 | Os 15 arquivos de músculo têm o tamanho certo e os trechos de corpo do `gente.bin` de hoje | `treino.blood:317` | PROVED | todos | `muscle.mjs` |
| M3 | Nenhum ponto com expressão do rosto tem tipo 2 ou mais (o shader decide músculo por `aT > 1.5`) | `gente.blood:125`, `sombreado.blood:584` | PROVED | os 15 corpos | `muscle.mjs` |
| K0-K3 | Nas 935 peças de veículo e objeto, as tabelas cabem, `ni` fecha triângulo e todo índice (já desfeito) é menor que `n` | `modelo.blood:270,288` | PROVED | todas | `vehicles.mjs` |
| K9 | O porte de `planos` usado nas provas abre os 2365 PLN1 igual ao `desfaz` de `game/js/aperto.js` | `aperto.blood:44` | PROVED | todos | `pln_equal.mjs` |
| G1-G4 | Os 15 glTF que `le_glb` lê têm o formato fixo que ele supõe, contagens iguais, tabelas dentro e índices menores que os pontos | `modelo.blood:37-89` | PROVED | as 180 primitivas | `glb.mjs` |
| G5 | `arv/c` e `arv/m` guardam a geometria do original | `pipeline/blood/modelos.py` | PROVED | os 14 | `glb.mjs` |
| O1 | `world.json` e `mundo.blood` falam do mesmo mundo | `mundo.blood:5-14` | PROVED | os números | `order.mjs` |
| O2 | Os números de `pedacos.py` são os de `mundo.blood`, e o cabeçalho de `longe.bin` diz CX por CZ | `pedacos.py:17,87`, `mundo.blood:119` | PROVED | os números | `order.mjs` |
| O3 | `height.bin` cobre o mundo de `world.json` | `build.py`, `sul.py` | PROVED | o arquivo | `order.mjs` |
| O4 | `gerar.sh` refaz o mundo publicado | `gerar.sh`, `build.py:277`, `sul.py` | REFUTED | leitura do texto, não rodado | `order.mjs` |
| O5 | `grotas.py` roda depois de cada `build.py` | `grotas.py:2`, `gerar.sh` | REFUTED | leitura do texto, não rodado | `order.mjs` |
| O6 | `barranco.py` nunca roda duas vezes no mesmo relevo | `barranco.py:2` | LATENT | leitura do texto | `order.mjs` |

K0-K3 e G1-G5 leem os arquivos depois de abertos por `pln.mjs`, porte linha a linha de `planos` (`aperto.blood`). K9 mostra que esse porte dá os mesmos bytes que o decodificador publicado em `game/js/aperto.js`; que `planos` em Blood dá os mesmos bytes foi conferido só lendo, não rodando o `jogo.wasm`. A emenda das ruas (R3, R4) também é porte de `Ruas.emenda`.

## REFUTED e LATENT

**R2 `CANTEIRO` velho (consertado).** `mundo.mjs` agora faz a conta em cada mapa e grava os números em `cant`, junto das ruas. O que acontecia: `lugares.blood` foi gravado em 818c89f1 (24/12) e guarda números de rua. Em a12f9b27 (27/12) o mapa cresceu 2 km para o sul e a lista de ruas de `mundo.json` mudou de ordem. Hoje 54 dos 101 números apontam outra rua: 635, que era uma pista da Avenida Monsenhor Frederico Trombock, agora é a Rua 12 de Junho. Acontece em toda partida. Numa rua marcada o trânsito anda num sentido só, rente ao meio (`faixa_de` 0,3 m), e não volta no fim sem saída. As pistas de verdade perderam a marca e ficaram com carro nos dois sentidos. `lugares.mjs` não roda mais sozinho, porque `TIRA` importa o jogo em JavaScript que saiu em 1efc3ac6. Correção menor: `mundo.mjs` grava a marca de canteiro em cada rua de `mundo.json` e `ruas.blood` a lê de lá, para que a marca ande junto com a rua. Na hora, basta trocar os números pelos de hoje (`streets.mjs` imprime para onde foi cada rua).

**R3 canteiro em rua sem saída (consertado com R2).** É consequência de R2: 5 ruas marcadas por engano (entre elas Rua Irmã Adelina, Rua Catarina Becker Soethe, Rua Augusto Becker e Rua Copobrás 3; `streets.mjs` lista as quatro primeiras) acabam sem cruzamento na ponta 1. `sai_na_rua` põe o carro de canteiro sempre para a frente e pula a volta do fim sem saída (`transito.blood:462`). Não repeti no jogo o que o carro faz ao chegar ao fim. A correção de R2 resolve.

**R4 ilhas de rua.** As 1270 ruas de carro formam 9 pedaços. Fora do maior ficam 13 ruas em 8 ilhas (de 3, 2, 2, 2...). Uma rota que começa ou acaba numa delas sai de `Ruas.rota` como uma reta até o destino (`rota.blood:104`): a viatura e a seta do mapa atravessam quadras. O dano é pequeno e o caminho é conhecido. Correção: emendar a ilha na rua de onde ela se soltou em `build.py`, ou deixar `perto_de_carro` olhar só o pedaço maior.

**T3 piso/detalhe aberto no gêmeo (LATENT).** `pacotes.mjs` tira o gzip de fora (`miolo`) de todo arquivo que é um gzip só, antes de montar o gêmeo Brotli de um pacote. `piso/` e `detalhe/` precisam chegar fechados: o jogo abre cada gzip pelo lugar dele (`ponte.js:220`) e, aberto, `pedaco` em `piso.blood:63` dá vazio sem aviso. Hoje 71 arquivos de `piso/` e 7 de `detalhe/` são um gzip só, mas nenhum deles está num pacote com gêmeo: os 13 de `piso/` que a abertura pede têm vários gzip. O que segura é a escolha de `cedo.json`. Quando o lugar de partida mudar, o Safari 18.4 ou mais novo perde o piso desses pedaços. `miolo` já recebe o nome do arquivo e não o usa: a correção é devolver `d` quando o nome começa com `piso/` ou `detalhe/`.

**O4 gerar.sh não refaz o mundo.** `gerar.sh` roda `build.py`, que grava `world.json` sem `NZ` (8192 m de norte a sul), e nunca roda `sul.py`, o único que emenda a faixa sul e grava `NZ = 2561`. `mundo.blood` tem `CZ = 20` e `LADO_Z = 10240` escritos à mão. Quem rodar `gerar.sh` publica um mundo 2 km menor que o leitor, e o chão do sul some. Não rodei `gerar.sh`, porque ele escreve em `game/` e pede os dados brutos: a prova é a leitura do texto. Correção: pôr em `gerar.sh` a segunda passada com `MUNDO_Z0=-1148`, `sul.py` e `emenda_sul.mjs`, ou fazer `pedacos.py` e `mundo.mjs` recusarem um `world.json` sem `NZ`.

**O5 grotas.py fora do gerar.sh.** `build.py` regrava `mask.webp` e `gerar.sh` não chama `grotas.py`, que diz "rode uma vez só, em cima da máscara que sai de build.py". Depois de `gerar.sh` a mata das grotas some sem aviso. Correção: `python3 ../grotas.py ../../game/data` logo depois de `build.py` em `gerar.sh`.

**O6 barranco.py repetido (LATENT).** "Cada repetição abranda mais um pouco" e nada marca que ele já rodou. Em `gerar.sh` ele roda uma vez, logo depois de `build.py` refazer `height.bin`. Só quem o chama à mão repete. Correção: `build.py` grava o relevo cru à parte e `barranco.py` sempre parte dele.

**P4 furo do canteiro (OPEN).** O canteiro 6 da planta tem um furo comprido, de uns 15 m, entre (-4,6; 31,8) e (9,0; 24,7). A cópia leva só o anel de fora, então o Blood pinta o furo como canteiro e os pombos o tratam como canteiro. Nenhum outro polígono da planta cobre esse ponto. Falta ver a praça para dizer se o furo é um caminho que sumiu ou uma sobra da planta.

## O que li e o que ficou de fora

Li: `rede.js` (pedidos, gêmeos, pacotes), `ponte.js` (o que vai aberto ao jogo), `pacotes.mjs`, `versao.mjs`, `gerar.sh`, `mundo.blood` (pedaços e longe), `ruas.blood`, `rota.blood`, a parte de `transito.blood` sobre canteiro, `lugares.blood` e `lugares.mjs`, `praca_planta.blood`, `musculo.py`, `treino.blood` (músculo), `gente.blood` (`le_gente`, `rosto`), `modelo.blood` (`le_glb`, `Lendo`, `desfaz_indices`), `aperto.blood`, `game/js/aperto.js`, `pedacos.py` (cabeçalho e números), `modelos.py` (lista), o começo de `piso.blood`, e os cabeçalhos de `build.py`, `sul.py`, `grotas.py`, `barranco.py` e `plato.py`.

Não li, ou só passei os olhos: os leitores `cidade`, `avulsas` (fora a planta da praça), `bosque`, `folhas`, `folhagem`, `detalhe`, `lugares` (fora `CANTEIRO`), `beira`, `capim`, `serra`, `nave`, `carta`, `marcos`, `patios`, `copa` e as portas de `destroco`. Por isso ficaram sem prova os formatos de `quadras.json`, `arv/q/*` e `arv/q/longe/*`, `piso/*` por dentro, `detalhe.bin` e `detalhe/*`, `mato.bin`, `pele.bin`, `beira.bin`, `serra.bin`, `guias.bin`, `nave.bin`, `pecinhas.bin`, `portas/*.bin`, `mapa.bin`, `vaca.bin` e os `.perto.bin` dos veículos, que `vehicles.mjs` abre como PLN1 mas cujo recorte de portas não conferi. Também não conferi a ordem das camadas das fotos entre `pele_glsl.mjs` e `sombreado.blood`. Os outros `.blood` gravados por programa (`frota`, `nave`, `parede`, `patios`, `pele_glsl`) podem ter o mesmo problema de R2 se guardarem números de rua ou de quadra. Só conferi `lugares.blood`.

`game/arv/fachadas.bin` é publicado e tem soma, mas nenhum leitor em Blood o pede.
