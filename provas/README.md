# Invariantes implícitos

O que o jogo precisa que seja verdade e que nenhum tipo, teste ou conferência garante. Cada item tem uma prova ou um contraexemplo.

```sh
node provas/roda.mjs              # todas as provas
node provas/roda.mjs sala/        # só as de uma pasta
node provas/roda.mjs --defeitos   # estraga cópias do código e confere que as provas percebem
```

Precisa de `npm ci` em `servidor/`, de `uv`, da Blood 0.0.20 e do LLVM 20 do Homebrew. Nenhuma abre navegador. À parte ficam `sh provas/desenho/mutantes.sh` e, em `blood/`, `blood test jogo/prova_protocolo_tests.blood --engine vm`.

## Vereditos

| Palavra | Quer dizer |
|---|---|
| PROVED | vale em todo caso do domínio dito na linha |
| REFUTED | há um contraexemplo que o jogo ou os dados de hoje alcançam |
| LATENT | há um contraexemplo, mas nada o alcança hoje |
| TESTED | passou numa amostra; não é prova |
| OPEN | falta saber |

Uma prova falha quando o veredito muda. Consertou um defeito? Troque o veredito esperado no script dela.

## O que quebra hoje, por ordem de conserto

| Código | O que acontece | Onde | Menor conserto |
|---|---|---|---|
| R2, R3 | 54 dos 101 números de avenida com canteiro apontam outra rua desde que o mapa cresceu (dcc671e4): mão única em rua comum e mão dupla na avenida | `lugares.blood`, `ruas.blood:79` | gravar o canteiro em cada rua de `mundo.json` |
| S-SONO-SOME, S-SONO-ROUBA | com todas as abas escondidas a sala dorme e esquece o carro que alguém dirige, ou o devolve vazio à vaga antiga | `sala.js`, `estado` e construtor | gravar o carro também quando ganha motorista, e refazer o motorista ao acordar |
| Q8 | 3187 de 10889 casas de bairro não aparecem de muito longe | `cidade.blood:348` | aceitar 5 números e ler os dois que faltam como zero |
| S-SONO-FANTASMA | pedestre de quem saiu logo depois de a sala acordar fica parado para sempre | `rede.blood`, `tchau` | tirar no `tchau` o que era de quem saiu |
| S-POLICIA | quem esconde a aba na perseguição volta com polícia que os amigos não veem | `rede.blood`, `tira_vivo` | no `some` de algo meu, `avisei = false` |
| S7 | a batida de frente muito forte chega ao outro cortada em 60 | `sala.js:99` | teto de uns 130 |
| O4, O5 | `gerar.sh` refaz um mundo 2 km menor e sem a mata das grotas | `pipeline/gerar.sh` | chamar `sul.py` e `grotas.py` |
| A3 | perto do Estádio Mar Grosso o nome do lugar sai errado | `marcos.blood` | uma linha em `LUGARES` |
| B3c | neon pulsando liga à toa o desenho das rodas soltas | `oficina.blood:40` | máscara `0x1DFFF` |
| R4 | 13 ruas ficam fora da malha: a rota para elas é uma reta | `rota.blood` | ligar as ruas nos dados |
| SIM11 | a trapaça SANTO com polícia perto perde linhas da tabela de ossos | `policia.blood:436` | manter `pil` na troca |
| SIM06 | quem cai de um carro bate nele se outro carro some naquele instante | `queda.blood:327` | comparar `solta.1` com `v.num` |
| E5 | o céu da primeira noite lê o ruído antes de alguém o ligar | passo do céu | o passo do céu liga o ruído |
| A8 | `?sem=longe,perto,guarda,oculto` não faz nada: ficou dentro de um comentário | `ponte.js:229` | quebrar a linha antes dos `if` |
| U2 | 244 pontas de meio-fio cortadas: folha caída até 3 m fora do lugar | `build.py`, `beira.blood` | folga de 4 m |
| S-NOME | apelido cortado no meio de um emoji | `sala.js`, `texto` | cortar por letra |

Os LATENT e os OPEN estão no relato de cada pasta, com o que os segura.

## Relatos

[sala](sala/RELATO.md), [protocolo](protocolo/RELATO.md), [simulacao](simulacao/RELATO.md), [fisica](fisica/RELATO.md), [dados](dados/RELATO.md), [dados2](dados2/RELATO.md), [desenho](desenho/RELATO.md).

O modelo do roubo a dois, em `blood/prova`, já existia. Os quatro testes dele passam, mas dois precisam de mais que os 30 s padrão: use `--timeout`.

## Limites

A lista é o que uma leitura do código achou, parte por parte. Nenhuma ferramenta garante que não falte um invariante. Os defeitos da sala foram repetidos no workerd local; os outros vêm das fontes, dos dados e do `jogo.wasm` rodando no node, sem ver a tela.
