# Fatia `protocolo`: o que o jogo e a sala precisam combinar

Meta: achar os invariantes do fio entre o jogo (Blood), a página e a sala (`servidor/src/sala.js`) que ninguém declara nem confere, e fechar cada um com prova ou contraexemplo. Nenhum arquivo do produto mudou.

Os scripts leem as constantes direto dos arquivos-fonte. As provas de `servidor.mjs`, `bits.mjs` e `modelo.mjs` rodam a `sala.js` de verdade dentro do node (`_sala.mjs` troca só `cloudflare:workers` e o banco). As de Blood rodam o código de verdade na VM.

## Tabela

| ID | Invariante | Onde | Veredito | Método | Evidência |
|---|---|---|---|---|---|
| T1 | Todo nome de veículo que o jogo escreve (NOMES até BICIS, `bici`, `pm`) a sala aceita | rede.blood 1094, 1658; sala.js 13, 35, 44 | PROVED | os 74 casos na leCarro e leVivo de verdade | tabelas.mjs |
| T2 | Nenhum veículo se chama `p` ou `v` (a sala testa carro primeiro, o jogo testa `v` e `p` primeiro) | sala.js 44; rede.blood 796, 812 | PROVED | todos os nomes | tabelas.mjs |
| T3 | NOMES de frota.blood tem a mesma ordem das chaves de FROTA em catalogo.js | frota.blood 32; catalogo.js 32 | PROVED | os 72 | tabelas.mjs |
| T4 | As poses do jogo e da sala são as mesmas | rede.blood 33, 1626; sala.js 14, 23 | PROVED | as 9, na lePessoa de verdade | tabelas.mjs |
| T5 | PROTO da página igual ao da sala | game/blood/sala.js 7; sala.js 9 | PROVED | leitura das duas | tabelas.mjs |
| T6 | Os corpos da página passam pela sala sem corte e cabem em CORPOS | game/blood/sala.js 7; sala.js 118; rede.blood 412, 449 | PROVED | os 15, pela sala de verdade | tabelas.mjs |
| T7 | Todo código de sala da página casa com a rota do servidor | game/blood/sala.js 9; index.js 8 | PROVED | mesma classe, {3,18} dentro de {3,24} | tabelas.mjs |
| B1 | A máscara de vidro da sala é VIDROS | destroco.blood 8-17; sala.js 98; rede.blood 629 | PROVED | os 32 bits pela sala de verdade | bits.mjs |
| B2 | As casas de ka e kb da página não se sobrepõem e cada leitura de oficina.blood é uma casa | oficina.js 5; oficina.blood 21-78 | PROVED | 16 casas, 13 leituras | bits.mjs |
| B3a, B3b, B3d | As máscaras à mão (`ka & 0x3FF`, `ka & 0x7FFFF`, `kb & 0xFFF`) cobrem só as casas certas | oficina.blood 30, 40, 92, 401 | PROVED | união das casas | bits.mjs |
| B3c | A parte de kb em `solta_rodas` cobre só as casas da roda | oficina.blood 40 | **REFUTED** | união das casas, e `solta_rodas` de verdade | bits.mjs; teste "oficina" |
| B4 | Toda cor de fábrica e da oficina cabe nos 24 bits que a sala guarda | sala.js 37; frota.blood cores; oficina.js 11 | PROVED | 825 + 14 cores | bits.mjs |
| B5 | ka, kb e lata atravessam a sala sem mudar | sala.js 37; rede.blood 1664-1665 | PROVED | `>>> 0` é a identidade em [0, 2^32); 152 bordas | bits.mjs |
| U1 | ka, kb, lata e cor atravessam o texto sem mudar no jogo | rede.blood 1664; json.blood 74-107, 153 | PROVED | até 10 dígitos o leitor acumula o inteiro exato (teto de 17 dígitos) e `casas` fica 0; bordas, os 32 bits e 2000 sorteios | teste "u32" |
| N1 | poe_nid e le_nid se desfazem, e o nome cabe em `[a-z0-9_-]{1,24}` | rede.blood 113-137; sala.js 19 | PROVED | q e n são escritos em decimal e lidos com máscaras (24 e 32 bits) maiores que o domínio; bordas e 2000 sorteios | teste "nid: todo nome" |
| N2 | O contador de nomes de uma sessão cabe em 32 bits | rede.blood 302, 1078, 1115 | **LATENT** | `(sess << 32) \| n` com n = 2^32 + 5 vira o nome 5 | teste "nid: o contador" |
| D1 | O número 11 (modelo + estrago) volta com o mesmo modelo, a 2 e 3 casas | rede.blood 1442, 331, 241 | TESTED | 75 modelos x 122 estragos x 2 | teste "modelo e estrago" |
| J1 | O leitor de JSON lê o que a sala escreve (nome com aspas, barra e meio emoji; expoente; ola aninhado) | json.blood; sala.js 18, 121 | TESTED | casos escolhidos | teste "leitor de JSON" |
| S1 | Todo nid do jogo passa pela gramática da sala, e sessão >= 9 não colide com f-, v-, p-, c- | rede.blood 411; sala.js 19 | PROVED | o maior tem 20 letras | servidor.mjs |
| S2 | A pessoa do jogo passa sem corte (cantos do mapa, lugar até cabem - 1, marcas até 4071) | sala.js 22-28; rede.blood 1624-1638; treino.blood 354; jogo.blood 865 | PROVED | bordas na lePessoa de verdade | servidor.mjs |
| S3 | Carro, pessoa e vaca da rua passam inteiros por leVivo | sala.js 43-46; rede.blood 1093-1188 | PROVED | o extra mais comprido de cada | servidor.mjs |
| S4 | As 4 formas do carro do jogador passam por leCarro | sala.js 34-38; rede.blood 1657-1665, 1451 | PROVED | 21, 24, 25 itens | servidor.mjs |
| S5 | O corte de `h` (60, 6) não muda soco nem tiro em amigo | sala.js 96; policia.blood 169, 323 | PROVED | maior valor de cada fonte | servidor.mjs |
| S6 | O corte de `d` (0.2) não muda tiro na lata | sala.js 98; jogo.blood 363; alvo.blood 5; policia.blood 580 | PROVED | os três valores | servidor.mjs |
| S7 | O corte de `bt` (60) não muda a força da batida | sala.js 99; fisica.blood 470-520; vida.blood 492 | **REFUTED** | sala de verdade corta 100 em 60; trombada de verdade dá vn > 60 | servidor.mjs; teste "batida de frente" |
| S8 | O corte de `pf` (100, 30) não muda quem cai | sala.js 100; estrago.blood 51, 90; rede.blood 829 | PROVED | maior estrago fixo 90 e vida máxima 90 | servidor.mjs |
| S9 | A hora arredondada a 24 passa pela sala | rede.blood 1511, 680; sala.js 105 | PROVED | h = 24 pela sala | servidor.mjs |
| S10 | Todo acontecimento junto de um aviso chega | rede.blood 1327; sala.js 89 | **LATENT** | sala repassa 40 de 41; o jogo junta até 223 | servidor.mjs |
| S11 | Os vivos de um aviso cabem no que a sala lê | rede.blood 1075, 1112, 1177; sala.js 141 | PROVED | 396 <= 400 | servidor.mjs |
| S12 | Todo vivo que o dono tirou sai da sala | rede.blood 736, 1207-1215, 1539; vacas.blood 134; sala.js 142 | **LATENT** | sala de verdade: 401 tirados, 1 fica | servidor.mjs |
| S13 | O aviso do jogo cabe nas 200000 letras da sala, sem a lista `r` | sala.js 85; rede.blood 1601-1698 | PROVED | teto de 111356, com cada número de |x| < 1e6 | servidor.mjs |
| S14 | Duas páginas numa sala nunca têm a mesma sessão | rede.blood 411; ponte.js 276 | **LATENT** | sorte 0 e 16777200 dão sessão 9 | servidor.mjs |
| M0 | As linhas portadas de roubo_tests.blood não mudaram | roubo_tests.blood 136-168, 276-296 | PROVED | busca literal | modelo.mjs |
| M1 | `na_sala` do modelo responde como `estado` da sala | roubo_tests.blood 143-168; sala.js 125-151 | PROVED | 26 estados x 2 x 20 mensagens, sala de verdade | modelo.mjs |
| M2 | `Nota` do modelo faz o que `sai` faz | roubo_tests.blood 276-290; sala.js 186-190 | PROVED | 36 casos | modelo.mjs |
| M3 | `Volta` do modelo manda o mesmo ola que `entra` | roubo_tests.blood 291-296; sala.js 109-123 | PROVED | 16 casos | modelo.mjs |
| M1b | A sala repassa o carro como o dono mandou | sala.js 134, 139, 140 | **LATENT** | 72 casos fora do que `manda` gera | modelo.mjs |

M1, M2 e M3 comparam a sala de verdade com um porte em JavaScript das funções do modelo. M0 confere que as linhas portadas continuam iguais no .blood. Os estados percorridos são os que obedecem a quatro invariantes do próprio modelo: `dir` só com `mot`, `mot` diferente de 0 só com `dono = mot`, ausente não é dono e sala vazia não tem carro. Os quatro se mantêm em cada passo de `na_sala` e `Nota`. Em M3, a pessoa do outro no ola vem da última pessoa que ele mandou (`g.p`), e o modelo usa `mot`. Os dois só diferem quando o carro do outro foi recusado. Aí `dono` não é ele, e tanto o jogo (`longe == i + 1`, rede.blood 518) quanto o modelo (`l.longe == outro + 1`) descartam a informação. O harness monta `g.p` coerente com `mot`, e essa equivalência é argumento, não checagem.

## REFUTED e LATENT

**B3c, rodas soltas por neon pulsando (REFUTED).** `solta_rodas` (oficina.blood 40) olha `kb >> 12 & 0x1FFFF`, os bits 12 a 28. O bit 25 é o neon que pulsa (oficina.blood 6), e não é roda. Na oficina, o painel Neon tem "Jeito: Pulsando" (oficina.js 44). Quem só liga isso deixa `solta_rodas()` verdadeiro sem mexer na roda, e o carro passa a ser desenhado com as rodas separadas, caminho mais caro, de perto e de longe. O teste "oficina" mostra isso no código de verdade. Conserto: usar a máscara `0x1DFFF` (sem o bit 13 do deslocado, que é o 25).

**S7, batida forte cortada pela sala (REFUTED).** O jogo manda `f = vn` de `trombada` (fisica.blood 520), a velocidade de aproximação, que não tem teto. A sala corta `j[4]` em 60 (sala.js 99). Dois Focus de frente a 35 m/s dão vn > 60 na `trombada` de verdade, e a frota vai até 62 m/s cada. Quem recebe chama `pancada(60)` e `amassa_de_longe(.., 60)`, então o carro do outro leva menos estrago que o do dono naquela batida (o teste mede mais de 0.05 de estrago a menos já nesse caso, e a diferença cresce com a velocidade). Conserto: subir o corte para cima de 2 x o v máximo da frota (130 basta) ou cortar no jogo.

**N2, contador da sessão passando de 32 bits (LATENT).** `assume` e `conta_rua` fazem `(sess << 32) | n` sem cortar `n` (rede.blood 302, 1078, 1115). Com `n = 2^32 + 5` o nome sai igual ao quinto. O que impede hoje é precisar de quatro bilhões de nomes numa sessão. Conserto: `n & 0xFFFFFFFF` e pular o 0, ou não se importar.

**S10, mais de 40 acontecimentos num aviso (LATENT).** A sala lê `m.ev.slice(0, 40)` (sala.js 89). O jogo limita `ev` por bytes (`ev.len() > 4000`, rede.blood 1327), e cabem até 223 do menor. O 41º some sem aviso, na sala de verdade. O que impede hoje é o ritmo: o aviso sai a cada ~66 ms quando tem acontecimento (rede.blood 1535-1539). Uma explosão perto de mais de 40 pessoas simuladas por outros dentro de 6.5 m (estrago.blood 7, 90) passaria. Não há dado de jogo que mostre essa multidão. Conserto: o jogo contar os acontecimentos e parar em 40, igual à sala.

**S12, lista `r` sem teto quando se joga sozinho na sala (LATENT).** `saiu_da_rua` põe o nid em `j.sala.tirei` (rede.blood 736). A vaca faz isso sempre que a sala está ligada (vacas.blood 134), e o carro e a pessoa que já tinham nome também. A lista só esvazia em `conta_rua` (1207-1215), que não roda enquanto não há outro jogador (`!so`, rede.blood 1539). Quando alguém entra, a lista inteira vai num aviso. A sala de verdade lê 400 (sala.js 142) e o resto fica como fantasma para quem já o via. Com uns 15 mil nomes o aviso passa de 200000 letras, a sala fecha com 1009 e a página reconecta. Não foi refeito: o acúmulo no jogo, que pede um Jogo inteiro rodando, ficou só na leitura das linhas citadas. O corte na sala foi refeito. O que impede hoje é a quantidade: passar de 400 pede uma sessão longa sozinho no pasto. Conserto: mandar `r` em lotes de até 400 a cada aviso, também quando se está sozinho na sala.

**S14, duas páginas com a mesma sessão (LATENT).** `sess = sorte % 0xFFFFF0 + 9` com sorte de `crypto` (rede.blood 411, ponte.js 276). Sorte 0 e 16777200 dão a mesma sessão. Duas páginas assim numa sala escrevem os mesmos `s<sess>-<n>`, e a sala trata o carro de uma como o da outra. Numa sala cheia a chance é 15/16777200 por entrada. O que impede é o sorteio. Conserto: a sala dar a sessão no `ola` (ela já dá `i`).

**M1b, carro repassado depois de solto (LATENT).** Em `estado`, `k.c = c` e `sai.push(c)` guardam o mesmo array (sala.js 134). A linha 139 zera `k.c[3]` quando a pessoa não está no carro, antes de montar o aviso (140), e o outro recebe `dirige 0` em vez do que o dono mandou. Nos 72 casos em que isso muda o aviso, o dono manda carro com `dirige` e pessoa fora dele. O modelo nunca gera isso (`pessoa = d && mesmo`), e o jogo também não: `envia` só marca `dirige` no carro do jogador, que é o de `j.em()` (rede.blood 1608-1612, 1651). O efeito é o aviso já chegar com o estado depois de solto, que é o que a sala guarda. Conserto, se for querer o aviso fiel: `k.c = [...c]`.

## O que fica OPEN

- **PROTO amarrado à ordem da frota.** O modelo viaja como índice (rede.blood 1442, 331). T3 confere que JS e Blood têm a mesma ordem no mesmo build, mas nada obriga a subir PROTO quando NOMES muda de ordem. Duas páginas de builds diferentes com o mesmo PROTO veriam modelos trocados (já aconteceu do 5 para o 6, game/blood/sala.js 4). Falta um registro de NOMES ao lado de PROTO que um teste compare.
- **Leitor de JSON com texto sem fim.** `texto()` (json.blood 65) anda até achar `"` sem olhar o tamanho. Com JSON malformado lê fora do vetor. A sala só manda `JSON.stringify`, então não foi rodado: um teste não consegue esperar uma armadilha.
- **S13 supõe |x| < 1e6 em cada número.** Com velocidade infinita, `poe_n` escreveria 20 dígitos. A física é de outra fatia.
- **S10:** falta saber se uma multidão de mais de 40 pessoas de outros cabe em 6.5 m no jogo de verdade.

Uma observação sem veredito: `texto(m.n, 16)` na sala corta em unidades de UTF-16 e pode partir um emoji. O jogo lê isso bem (J1), e a página mostra um caractere trocado no nome do amigo. O próprio jogador vê o nome inteiro, os outros veem 16.

## Como rodar

```
node provas/protocolo/tabelas.mjs
node provas/protocolo/bits.mjs
node provas/protocolo/servidor.mjs
node provas/protocolo/modelo.mjs
node provas/protocolo/muta.mjs          # quebra cada prova dos scripts uma vez (34 mutações)
node provas/protocolo/muta_blood.mjs    # quebra cada teste de Blood uma vez (7)
export BLOOD_CC=/opt/homebrew/opt/llvm@20/bin/clang PATH=$HOME/.blood/toolchains/v0.0.20:$PATH
cd blood && blood test jogo/prova_protocolo_tests.blood --engine vm
```

Os testes de Blood rodam na VM. O motor nativo não liga o pacote com FFI aqui (`clang: unknown argument '--allow-undefined'`), e o `roubo_tests.blood` não roda na VM (efeitos de hospedeiro), por isso M1 a M3 rodam o modelo portado.

## O que li e o que não li

Li inteiros: blood/jogo/rede.blood, json.blood, blood/regras/posse.blood, blood/prova/roubo_tests.blood, servidor/src/sala.js, servidor/src/index.js, game/blood/sala.js, game/js/frota/catalogo.js. Li as partes de: oficina.blood (casas, máscaras, rodas), destroco.blood (lata e vidros), frota.blood (cabeçalho, NOMES, cores, v, cabem), vida.blood (batidas e nomes), vacas.blood (nomes e saída), policia.blood, estrago.blood, alvo.blood, queda.blood, treino.blood (marcas da mão), fisica.blood (trombada e pancada), mundo.blood (bordas), jogo.blood (embarque), game/blood/oficina.js (CASAS e paleta), game/blood/ponte.js (sorte).

Não li: o resto de jogo.blood e frota.blood, povo.blood fora dos nomes, a física e o desenho, servidor/teste.mjs além do começo, e a máquina de estados da sala além de `estado`, `sai` e `entra`, que é de outra fatia.
