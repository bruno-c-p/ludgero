# Invariantes implícitas da física (blood/jogo)

Fatia `fisica`: as contas de carro, gente, moto, drone e peça solta, e o item SIM03 que a fatia `simulacao` deixou aberto. O que essas contas supõem sem tipo, checagem ou teste que garanta, cada coisa com prova ou contraexemplo.

## Tabela

| ID | Invariante | Onde supõe / onde precisa valer | Veredito | Método | Evidência |
|---|---|---|---|---|---|
| SIM03 | `tira_vivo` e `troca_dono` nunca chamam `some(0)`, o Fusca da praça | rede.blood:780 e 925; escritas de nid em rede.blood:302, 370, 436, 619, 755, 888, 1078, vida.blood:249 | PROVED | indução sobre todas as escritas de nid e vaga, e sobre o que a sala manda | `sim03.mjs` |
| SIM03b | Ninguém manda 1 << 32 numa lista `v` | sala.js `cidade` aceita qualquer id; vida.blood:249 refaz o Fusca com nid antigo e `sala` falso | LATENT | leitura das duas pontas | `sim03.mjs`. Precisa de cliente forjado |
| FIS01 | Toda linha de FROTA divide por número positivo nas contas do carro, e as cargas por eixo ficam positivas | fisica.blood:58, 94, 112, 119, 151-154, 184-193, 212, 222, 349, 447, 477-518; frota.blood | PROVED | domínio finito: 75 linhas, com e sem a ficha de viatura de fisica.blood:281-287 | `fisica_tests.blood` |
| FIS02 | A mola da carroceria não cresce sozinha | fisica.blood:581-586 | PROVED | Euler semi-implícito estável se h a < 2 e h² k < 4 - 2 h a, conferido nas 75 linhas com h = 0,02 | `fisica_tests.blood` |
| FIS03 | `dt` que chega à física nunca é zero | fisica.blood:230-232 (`af = (f - f0) / dt`, `eixo = chega(...)`); jogo.blood:661 (`jogo_simula` sem trava) | LATENT | prova escrita, cada elo rodado com `limita` e `chega` de verdade | `fisica_tests.blood` |
| FIS04 | No jogo, o passo de física fica em [0,0005, 0,02] s | jogo.blood:1765; fisica.blood:289-290 | PROVED | conta abaixo, mais amostra de 20 000 valores de dt | `fisica_tests.blood` |
| FIS05 | `perna_ate` nunca recebe o tornozelo no quadril | levanta.blood:15-17 (`/ (2 a d)`); chamada em passo.blood:290 | LATENT | função de verdade com d = 0 | `fisica_tests.blood` |
| FIS06 | As curvas interpoladas crescem estrito na primeira coluna | equilibrio.blood:8-9 e 16; atleta.blood:106 e 114 | PROVED | domínio finito: as três tabelas | `dados.mjs` |
| FIS07 | O laço de `Gente.ate_osso` termina e cabe na fila de 16 | passo.blood:71-78; `pai` de game/gente/gente.bin | PROVED | domínio finito: 48 ossos, cada pai antes do filho, cadeia mais funda 11 | `dados.mjs` |
| FIS08 | Os atos capturados têm quadro, fps e quadril positivos, e o quadro que levanta.blood lê existe | levanta.blood:5 e 10; passo.blood:91-93 | PROVED | domínio finito: 9 atos | `dados.mjs` |
| FIS09 | Os ciclos de corpo têm quadros, fps e altura do quadril acima de zero, e os de andar têm rapidez | gente.blood:241-255, povo.blood:135 | PROVED | os 34 ciclos de `gente.bin` | `dados.mjs` |

Cada verificação foi quebrada de propósito numa cópia e caiu: `mutantes.mjs` faz 10 mudanças em cópias de `blood/jogo`, `sala.js` e `gente.bin`, e 5 contas numa cópia do teste Blood. Os 15 mutantes são pegos.

## SIM03, a prova

O Fusca é sempre o índice 0 (SIM02). `tira_vivo` e `troca_dono` voltam cedo com nid 0 e acham o carro só por `carro_da_rede`, que não acha nid 0. Então `some(0)` exige que o nid do Fusca chegue numa mensagem `some`, `r` ou `dono`.

1. **O Fusca só tem nid 0 ou 1 << 32.** As escritas de nid de veículo estão em oito funções, e `sim03.mjs` confere que não há outra. `assume` dá 1 << 32 só com `i == j.meu`. `chega_carro` só chega ao índice 0 pelo nid que ele já tem, por `nid == 1 << 32`, ou pela vaga. A vaga do Fusca é 0: ele nasce com `Motorista { fixo: 1 }` (jogo.blood:1511), e todo `Motorista` com vaga ou passa por `entra_carro`, que põe o carro no fim da lista, ou copia a vaga que já estava. `chega_vivo` não tem o atalho de 1 << 32, e `conta_rua` e `limpa_rua` pulam `j.meu`. `povoa` refaz o Fusca com o nid antigo. As outras escritas põem 0.
2. **1 << 32 nunca entra numa lista `v`.** Só `conta_rua` escreve a lista, e ela pula `j.meu`. Nenhum outro veículo tem 1 << 32. `assume` dá esse nid só ao Fusca. `chega_carro` manda 1 << 32 para o Fusca. `chega_vivo` só repassaria um 1 << 32 que já veio de uma lista `v`, o que seria circular. Os nids novos são `(2 << 32) | vaga` ou `(sess << 32) | n`, com `sess` em [9, 0xFFFFF8] (rede.blood:411).
3. **A sala só manda `some`, `r` e `dono` com ids de lista `v`.** `vivos` ganha id só em `cidade()`, e `cidade()` lê só a lista `v`. `r` e os `some` de `esquece` e `olha` saem de `vivos`, e `dono` vem de `avisaDono` com ids de `vivos`. O ponto de partida do pedido estava quase certo: o `some` de `cidade()` (sala.js:161) não vem de `vivos`. Ele devolve ao remetente ids da lista `v` dele que já são carros de jogador. Esses ids também saem de uma lista `v`, então a conclusão vale.

Sair e voltar da sala não abre caminho. `esvazia_sala(false)` deixa o Fusca com nid 1 << 32 e `sala` falso, mas `ouve` só trata `ola` com a sala fechada. `ola` chama `esvazia_sala(true)`, que zera o nid, a não ser que eu esteja no Fusca. Nesse caso `assume` põe `sala` de volta no fim do `ola`. `longe` do Fusca só fica maior que 0 por `chega_carro` (que põe `sala` junto), por `chega_vivo` ou `troca_dono` (que exigem o nid) e por `tchau` (que só troca um `longe` que já era maior que 0).

**SIM03b (LATENT).** A prova vale para jogadores que rodam este código. Um cliente forjado pode mandar 1 << 32 na lista `v`. A sala aceita se nenhum Fusca de jogador estiver em `carros`. Na tela de outro jogador, o Fusca dele tem nid 1 << 32 e `sala` falso depois que `povoa` o refez (Fusca explodido, jogador a mais de 200 m, vida.blood:247-252). Aí `chega_vivo` acha o índice 0 e põe `longe`, e o próximo `some` ou `r` com esse id chega a `some(0)`. A partir daí `meu` aponta outro carro. Isto não foi repetido. O que mantém fora de alcance é não haver cliente que mande isso. O menor conserto é `if c == j.meu { return }` em `tira_vivo` e `troca_dono`, ou fazer `chega_vivo` recusar `nid == 1 << 32`.

## FIS04, a conta

`um_quadro` faz `dt = limita(dt0, 0.0005, 0.1)`. Com dt0 finito, dt fica em [0,0005, 0,1]. NaN escapa da trava, e isso é SIM12. `anda` usa `n = limita(ceil(dt / 0.0095), 1, 8)` e `h = dt / n`. Com n = 1, h = dt ≥ 0,0005. Com n ≥ 2 sem a trava de 8, dt > 0,0095 (n - 1), então h > 0,0095 (n - 1) / n ≥ 0,00475. Com a trava (dt > 0,076), h = dt / 8 ≤ 0,0125. Longe do jogador, o divisor 0,02 dá n ≤ 5 e h ≤ 0,02. As divisões por `dt` em `rodar`, `altura` e `mola` recebem esse h. Quem chama `Carrinho.anda` no quadro passa o `dt` de `mexe`.

## LATENT

**FIS03, dt zero envenena o carro.** `jogo_simula` (jogo.blood:661) chama `mexe` com o dt que recebe, sem trava. Só `tests/blood/entrega.mjs` a chama, sempre com 0,05. Com dt = 0, `anda` dá n = 1 e h = 0. Em `rodar` nada soma em f, então `af = (f - f0) / 0` é 0 / 0. `eixo = chega(eixo, limita(af, -11, 9), 14, 0)` guarda NaN, porque `limita` devolve NaN e `chega` não sai dele. É a única escrita de `eixo`, então ele fica NaN. No quadro seguinte, já com dt normal, `tr`, `nf`, `mf` e a força do pneu viram NaN. f, l e w também, e a linha 225 não zera (NaN < 0,35 é falso). `vx`, `vz` e o lugar (`limita` em fisica.blood:335) ficam NaN para sempre. O dano seria o carro sumir da tela e mandar NaN para a sala. O `Carrinho.anda` inteiro não rodou: `Mundo.novo()` passa do limite do VM, e `rodar` é privado do arquivo. Cada elo rodou com as funções de verdade. O menor conserto é travar em `simula` como no quadro: `let dt = limita(dt, 0.0005, 0.1)`.

**FIS05, perna com o tornozelo no quadril.** `perna_ate` divide por `2 a d`. Com d = 0 e coxa igual à canela, sai 0 / 0, `arco(NaN)` é NaN e a perna toda fica NaN. Com ossos diferentes dá infinito, e `arco` trava em ±1. O que mantém fora de alcance: a única chamada (passo.blood:290) pede o tornozelo de uma pose capturada, nunca exatamente no quadril. Não conferi se algum corpo tem coxa e canela iguais. O menor conserto é `let d = limita(hip(z, y), 0.001, (a + b) * 0.9985)`.

## O que fica OPEN

- `jogo_simula` com dt negativo ou NaN, além de zero. Também `atleta.blood:676-681` (`dx / dt`) e os outros `/ dt` de atleta, drone e solto com dt = 0. Seguem o mesmo caminho de FIS03, mas não foram repetidos.
- A moto foi lida depois, à mão: `pilotar`, `empina`, `arrasta` e `equilibra` só dividem por `dt` (FIS03), por `v`, `terra` e `wb` da ficha (FIS01) ou depois de olhar se é zero. Resta `t / eq` em `empina` (motos.blood:113), que só dá 0 / 0 se a moto começar a empinar numa subida exatamente igual ao ponto de equilíbrio dela. Não foi repetido.
- `treino.blood:186` (`1 / s`), `atleta.blood:242` (`x / e / t`) e o quatérnio de `Avulso.rola` (solto.blood:215, que divide pelo comprimento de um produto de quatérnios unitários e supõe `o.q` unitário desde o começo). Vistos na varredura, sem prova.
- Drone, objetos soltos e exercícios, também lidos depois: a direção do drone usa `max(0.01, ...)`, o giro só é normalizado acima de 0,0001 e a palma soma 0,0001.

## O que li e o que não li

Li inteiros: fisica.blood (fora `pilotar` e as funções de moto chamadas dali), levanta.blood, `assume`, `chega_carro`, `esvazia_sala`, `ouve`, `limpa_rua`, `tira_vivo`, `chega_vivo`, `troca_dono` e o laço de carros de `conta_rua` em rede.blood, `some` e a volta do Fusca em `povoa` (vida.blood), e em sala.js `estado`, `cidade`, `revisa`, `avisaDono`, `olha` e `esquece`.

Li em parte: passo.blood:40-160 (giros, `ate_osso`, `amostra`, `dobra`, `passada`), equilibrio.blood:1-30, solto.blood:56-70 e 150-240, drone.blood:135-215, e em `um_quadro` e `mexe` (jogo.blood) só a parte do dt.

Varri por padrão, sem ler linha a linha: as nove fontes atrás de divisão, raiz, `atan2`, `acos`, `asin`, `log`, `while`, conversão para inteiro e índice. Saíram 253 linhas. As de divisor constante caíram, e as outras estão nas linhas acima ou no OPEN.

Não li: relogios.blood (a varredura não achou divisão, raiz nem laço), treino.blood e atleta.blood além das linhas da varredura, e drone.blood fora do voo.

## Rodar de novo

```
node provas/fisica/sim03.mjs
node provas/fisica/dados.mjs
node provas/fisica/blood.mjs
node provas/fisica/mutantes.mjs
```

`blood.mjs` e `mutantes.mjs` chamam `blood test --engine vm` com `BLOOD_CC=/opt/homebrew/opt/llvm@20/bin/clang` e o toolchain v0.0.20. Os testes ficam em `blood/jogo/fisica_tests.blood`.
