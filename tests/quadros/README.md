# Comparar a fluidez de dois commits

```sh
node tests/quadros/quadros.mjs mede --commits=main,HEAD     # mede os dois, alternados, e compara
node tests/quadros/quadros.mjs compara A.json B.json        # compara de novo dois arquivos gravados
node tests/quadros/quadros.mjs mede --rapida                # só confere que o comando funciona
node --test tests/quadros/teste.mjs                         # contas e recusas, sem navegador
```

Sem argumentos, o comando mostra todas as opções. Ele precisa do Playwright e do Chromium dele, como os outros testes. A rodada padrão tem 5 repetições de 7 cenas em cada commit e deve levar uns 13 minutos num MacBook M1, pela conta dos ensaios curtos. Deixe a máquina na tomada e sem outro teste, navegador ou jogo aberto. Se ela for dividida com outros testes, `--espera=40` espera até 40 minutos pela máquina livre antes de cada repetição e refaz as que foram disputadas.

## O que ele faz

1. Tira a pasta `game` de cada commit do git e a serve localmente. O que não está em commit não entra. As cópias ficam na pasta temporária do sistema, uns 320 MB para cada versão do jogo.
2. Abre o jogo com `?medir&tempos` num Chromium sem janela, com perfil novo a cada repetição. No lugar de `game/blood/medir.js` entrega `pagina.js`, então os dois commits são medidos pelo mesmo código. O resto do jogo não muda.
3. Com mais de uma repetição, abre cada commit uma vez e joga fora. Depois alterna: A, B, B, A, A, B...
4. Em cada cena, põe o jogador no lugar e na hora marcados, espera a cidade, pinta 3 segundos sem contar e mede 5.
5. Grava um JSON por commit, com todos os quadros, uma foto de cada cena da primeira repetição e `comparacao.json`.

O relógio da página é fixo. O jogo sorteia pelo minuto os modelos que estão no trânsito, e sem isso duas rodadas teriam carros diferentes.

## Os números

**Abertura.** Milissegundos desde o começo da página até cada etapa do `?tempos`. O veredito usa só `aberto`. Os arquivos vêm do próprio computador, então o tempo de rede de quem joga não aparece.

**Execução.** p50, p95 e p99 do tempo de quadro em cada repetição. A tabela mostra a mediana das repetições, com a menor e a maior. O p95 pede 20 quadros e o p99 pede 100.

| `--ritmo` | O que é um quadro | Para que serve |
|---|---|---|
| `livre` | do começo do quadro até a placa terminar, um por vez | comparar o custo entre commits |
| `tela` | intervalo entre dois quadros pintados no ritmo da tela | ver quadro perdido; abaixo do ritmo da tela, não mostra ganho |

`processador p50` é o tempo do quadro gasto no JavaScript e no WebAssembly. `espera da placa p50` é o resto do quadro, só com `--ritmo=livre`: a placa trabalhando e as chamadas sendo repassadas a ela. O cronômetro da placa (`EXT_disjoint_timer_query_webgl2`) não é usado porque no Mac ele passa do tempo do próprio quadro. `processo da placa` é o processador que o Chromium gasta, em outro processo, para repassar as chamadas à placa, em média por quadro. `limite` diz se a maior parte do quadro foi do processador ou da placa, ou se a tela segurou o ritmo.

**Memória.** Em MB, com a cidade aberta e depois das cenas. `JavaScript` é o que sobra depois de uma coleta de lixo. `processo da página` e `processo da placa` são o que o sistema cobra de cada um (`footprint`), só no Mac. O da placa inclui malhas, fotos e alvos. O veredito usa a medida depois das cenas.

## A medida de referência

`base/m4.json` é uma rodada padrão num Mac mini M4, com o jogo da `main` em `e05210a7`. O commit anotado nela é o do ramo que mediu; o que vale é `commit.jogo`, que é o `git rev-parse e05210a7:game`. Para medir de novo quando o jogo mudar:

```sh
node tests/quadros/quadros.mjs mede --commits=main --espera=10 --saida=/tmp/base
node tests/quadros/quadros.mjs compara tests/quadros/base/m4.json /tmp/base/1-*.json   # sem veredito, só para olhar
cp /tmp/base/1-*.json tests/quadros/base/m4.json
```

Só troque o arquivo por uma rodada na mesma máquina, com as 5 repetições, sem falha e sem máquina ocupada. Para saber se uma mudança ajudou, meça os dois commits juntos (`--commits=main,HEAD`): comparar com o arquivo mostra os números, mas nunca dá veredito.

## Quando não há veredito

`compara` sai com 5 e não mostra diferença se mudar a máquina, o sistema, a energia, o navegador, a placa, a resolução pintada, a qualidade, a escala, as cenas, a duração ou o código que mede.

Os números aparecem, mas como `inconclusivo`, com menos de 5 repetições, falha na página, máquina ocupada, placa simulada ou commits medidos em rodadas separadas.

`mais rápido` e `mais lento` pedem p abaixo de 0,01 na soma dos postos. Com 5 repetições de cada lado, isso só acontece quando todas as de um commit ficam de um lado das do outro. São 47 comparações na rodada padrão, então espere um alarme falso a cada três rodadas. Confirme repetindo a rodada. `--commits=HEAD,HEAD` mostra o ruído da máquina.

## Limites

- `aberto` não é a primeira visita de alguém. Num M1, a primeira abertura de todas levou 33 s e as seguintes, 5 s, mesmo com perfil novo. A causa provável é o sistema guardar os programas da placa e os arquivos já lidos. O ensaio serve para jogar fora essa primeira.
- `livre` não deixa o processador e a placa trabalharem ao mesmo tempo, como no jogo normal. Serve para comparar, e 1000 dividido por ele não é o fps de quem joga.
- Sem janela, não entra o custo de mostrar a imagem no monitor.
- Trânsito e pessoas começam do mesmo sorteio, mas seguem o tempo real e variam entre repetições. O JSON guarda desenhos, triângulos, carros e pessoas de cada cena para conferir.
- Máquina ocupada é processador acima de 35% ou placa acima de 30% com o Chromium da medida fechado, antes ou depois de cada repetição, ou outros programas acima de 35% do processador durante uma cena. O uso da placa por outros programas durante a cena não é visto, e fora dela só é lido no Mac.
- Vale para a máquina e o Chromium da rodada. Não mede celular, Safari nem Firefox.
- O commit precisa ter `game/blood/medir.js` e o `?tempos`.

Saídas: 0 certo, 1 falha numa repetição, 2 pedido errado, 3 máquina ocupada, 4 sem placa real, 5 medidas incompatíveis.
