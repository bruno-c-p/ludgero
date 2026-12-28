# Fatia `desenho`: a ponte com o navegador e o pintor

O que a ponte (`blood/placa/gl.blood`, `game/blood/*.js`) e o desenho (`blood/jogo`) supõem sem dizer nem conferir, e o que se achou.

Método principal: `banca.mjs` roda o `game/blood/jogo.wasm` de verdade no node, com cada importação trocada por uma que anota. A tabela de objetos copia a de `ponte.js` (poe/tira), e os arquivos vêm de `game/blood`, abertos como a página abre sem ajudantes. Uma partida passa pela abertura até a cidade pronta, pela volta de aquecer com noite e dia, por 30 quadros andando, pelo quadro dobrado (no celular) e por uma noite. Os programas de desenho são os que o wasm pede de fato. `glsl.mjs` os lê como a placa leria, com as definições que `ponte.js` põe para cada aparelho.

Na banca, o que vale por uma partida só é TESTED: outro caminho pode fazer diferente. O que confere um conjunto finito por inteiro (texto, tabela, todos os casos) é PROVED.

## Tabela

| ID | Invariante | Onde | Veredito | Método | Evidência |
|---|---|---|---|---|---|
| A1 | Todo import do wasm tem função em `env` | ponte.js 193-228 / jogo.wasm | PROVED | os 77 imports lidos do .wasm | ponte_abi.mjs |
| A2 | Cada função de `env` recebe tantos argumentos quantos o wasm passa | ponte.js env | PROVED | os 77 | ponte_abi.mjs |
| A3 | A assinatura de cada import no wasm é a de gl.blood (lista = ponteiro + tamanho) | gl.blood 5-120 | PROVED | os 77 | ponte_abi.mjs |
| A5 | Toda exportação chamada pelos .js existe | game/blood/*.js | PROVED | as 51 | ponte_abi.mjs |
| A6 | Cada chamada passa tantos argumentos quantos a exportação recebe | idem | PROVED | todas as chamadas | ponte_abi.mjs |
| A7 | Exportação com i64 na frente recebe `jogo` (BigInt) | idem | PROVED | todas | ponte_abi.mjs |
| A8 | Nenhuma exportação é chamada só de dentro de comentário | ponte.js 229 | **REFUTED** | todas | ponte_abi.mjs |
| A9 | Chave de `jogo_numero` lida pela página tem braço em `mede()` | jogo.blood 523 | PROVED | as 14 | ponte_abi.mjs |
| S1 | `WASM` de somas.js é a soma do jogo.wasm | somas.js | PROVED | conta refeita | somas.mjs |
| S2 | As somas de `SOMAS` batem com os arquivos | somas.js | PROVED | as 3686 | somas.mjs |
| S3 | Toda referência `?v=` em blood/*.js, *.css e index.html é a soma do arquivo | game/blood | PROVED | as 207 | somas.mjs |
| S4 | O importmap de index.html aponta a soma de cada módulo | index.html | PROVED | as 85 | somas.mjs |
| S5 | CEDO tem até três turnos, o que rede.js conta (`faltam = [0, 0, 0]`) | rede.js 64 | PROVED | as três listas | somas.mjs |
| S6 | Todo arquivo de CEDO tem soma | somas.js | PROVED | todos | somas.mjs |
| V1 | Toda vista sobre a memória do wasm é usada ou copiada antes de a chamada voltar | ponte.js env, som/painel/mapa/sala | PROVED | as 22 funções de env que olham a memória e os 4 leitores do relato, caso a caso | vistas.mjs |
| V2 | Nenhuma função de env chama o wasm de volta | ponte.js 55 | PROVED | as 78, e o que elas chamam na hora | vistas.mjs |
| V3 | Toda troca do estado que poupa.js guarda passa pelos métodos dele | poupa.js, aparelho.js, aperta.js | PROVED | todo `.bind(gl)` e método de textura dos .js | vistas.mjs |
| R1 | Relato do som: 32 + 20 por carro, 10 por pessoa, 5 por acontecimento, dos dois lados | relato.blood 42 / som.js 50 | PROVED | texto dos dois lados; os 107 relatos da partida | relatos.mjs |
| R2 | ECOS tem um tratador por acontecimento de relato.blood | som.js 37 | PROVED | os 22 | relatos.mjs |
| R3 | Os 32 números do painel estão na mesma ordem em painel.js e em `painel()` | jogo.blood 1885 / painel.js 33 | PROVED | posição a posição | relatos.mjs |
| R4 | Marcas em 4 + 3, rota em pares, árvores de 3 em 3 | jogo.blood 1945, ponte.js 272 | TESTED | partida (rota e placas não apareceram) | relatos.mjs |
| R5 | Toda frase que o jogo manda tem leitor na página | painel.js ditos, ponte.js diga | PROVED | as 11 | relatos.mjs |
| R6 | As casas de ka/kb não se cruzam e são as que oficina.blood lê | oficina.js 5 / oficina.blood 4 | PROVED | as 16 casas, 17 leituras | relatos.mjs |
| R7 | `jogo_parte` (x·4096 + y) volta inteiro em oficina.js | oficina.blood 497 / oficina.js 70 | PROVED | os 16 777 216 pares | relatos.mjs |
| R8 | As chaves de `jogo_kit_de` lidas por oficina.js têm braço | oficina.blood 531 | PROVED | as 6 | relatos.mjs |
| P0 | Todo programa começa por `#version 300 es` (as definições entram depois da 1ª linha) | ponte.js 161 | TESTED | os 109 (computador) e 89 (celular) da partida | programas.mjs |
| P1 | Uniforme dos dois estágios tem o mesmo tipo e precisão; todo amostrador tem precisão | sombreado.blood e demais | TESTED | idem, 4 aparelhos | programas.mjs |
| P2 | Nenhum estágio usa mais de 16 amostradores (máximo visto: 14) | idem | TESTED | idem | programas.mjs |
| P3 | Nenhum estágio passa de 256/224 vetores de uniforme, também com as tabelas do Android | tabelas.js | TESTED | idem; o fragmento chega a **215 de 224** no celular | programas.mjs |
| P4 | Todo nome pedido por `gl_uniforme` existe no programa (fora FOTOS e Prog) | pintor.blood 27 | TESTED | idem | programas.mjs |
| P6 | Índice constante de lista de uniforme cabe no tamanho declarado | idem | TESTED | idem | programas.mjs |
| P7 | Lista mandada por `uv4`/`um4` cabe no uniforme e cobre o que o programa lê | idem | TESTED | idem | programas.mjs |
| E1 | Nenhum número de objeto usado depois de solto ou como outro tipo | ponte.js 53 | TESTED | toda chamada da partida, os dois aparelhos | estado.mjs |
| E2 | Nenhum objeto solto duas vezes | idem | TESTED | idem | estado.mjs |
| E3 | O que a página troca na placa (programa, VAO, alvo, janela) é religado antes de desenhar | aperta.js 95, ponte.js 110-135 | TESTED | idem, com compressão no celular | estado.mjs |
| E4 | Nenhuma unidade com amostradores de tipos diferentes; nenhuma passa de 31 | pintor.blood 27 | TESTED | idem | estado.mjs |
| E5 | Todo amostrador lido tem textura viva do tipo certo na unidade dele | pintor.blood (céu) | **REFUTED** | idem | estado.mjs |
| E6 | Nenhum desenho lê a textura em que escreve | todos os passes | TESTED | idem | estado.mjs |
| E7 | Cada uniforme é posto com o programa dele ligado | idem | TESTED | idem | estado.mjs |
| E8 | Desenho por índices começa em múltiplo do índice; `gl_varios` recebe pares | ponte.js 187 | TESTED | idem | estado.mjs |
| E9 | Atributo com deslocamento e passo em múltiplo do tipo, passo até 255, lugar até 15 | poupa.js | TESTED | idem | estado.mjs |
| E10 | Nenhuma entrada de vértice inteira (a ponte só tem `vertexAttribPointer`) | ponte.js 204 | TESTED | idem | estado.mjs |

## REFUTED e LATENT

**A8, as opções `?sem=longe,perto,guarda,oculto` não fazem nada.** Em `ponte.js` 229, o comentário `// no celular a imagem tem metade da altura...` foi posto na mesma linha antes dos quatro `if (...) e.jogo_sem_*(jogo)`, e tudo depois de `//` deixou de rodar. Começou em 55d526cb (2026-12-27). O jogador não é afetado. Quem mede com essas opções recebe o jogo inteiro e acha que mediu sem a parte. Correção: levar os quatro `if` para a linha seguinte.

**E5, o céu do primeiro quadro lê a unidade 6 vazia.** Os programas do céu e do ambiente (481 e 577 na partida) leem `uRuido` na unidade 6 (pintor.blood 27 põe essa unidade em todo programa). No quadro em que a noite chega pela primeira vez, eles desenham antes do passe que liga a textura de ruído ali. Em todos os quadros seguintes, só funcionam porque a unidade 6 ainda guarda o que o quadro anterior deixou. Isso foi visto nos dois aparelhos (quadro 27) e repetido na banca com o wasm real. Esse primeiro mapa de ambiente sai com as nuvens sem ruído e é refeito alguns quadros depois. Como acontece no aquecimento, atrás da capa, o dano visível hoje é nenhum. O risco é para depois: qualquer passe novo que use a unidade 6 para outra coisa quebra o céu sem aviso. Correção: o passe do céu liga a textura de ruído na unidade 6 antes de desenhar.

## Perto do limite (passou, sem folga)

- P3: no celular, um programa de fragmento usa 215 vetores de uniforme. Isso é contado sem arrumação, o pior caso. O mínimo que todo WebGL 2 garante é 224, e a maior parte vem de `uC[66]`. Mais 10 vetores e um aparelho que dê só o mínimo recusa o programa.

## OPEN

- O jogo.wasm testado é o que está no repositório, e não o recompilei. O commit dele é o mesmo do último que mexeu em blood/jogo (c85a76f8), mas isso não prova que veio daquele texto.
- Números de pessoa e de bicicleta vão ao som como f32, e quem pedala soma 1 000 000 (relato.blood 25). Um `p.id` de pessoa que chegue a 1 000 000 trombaria com o de uma bicicleta em `jogo_boca`. Não medi quantas pessoas nascem por minuto, então não sei se uma sessão chega lá.
- A precisão da GPU não foi provada: não há validador de GLSL nesta máquina. `glsl.mjs` lê declarações e uso, não compila. Um erro de sintaxe passaria.
- O caminho do compressor pelo processador (ASTC na mão, aperta.js 80-88) não foi modelado à parte. Ele mexe em menos estado que o caminho pela placa, que está no modelo.
- Relato 2 (placas dos amigos) e 3 (rota) não aparecem numa partida sem sala nem destino. R4 conferiu só o texto deles.

## O que li e o que não li

Li tudo de gl.blood, ponte.js, rede.js, ajudantes.js, aperta.js, aparelho.js, tabelas.js, poupa.js, som.js, painel.js e relato.blood, e o começo de somas.js. Li só as partes que tocam a ponte em diario.js, mapa.js, sala.js, comando.js e oficina.js. Do Blood, li o que entra na ponte: pintor.blood (pilhas, céu, Prog), jogo.blood (novo, chegou, aceita, foto, mede, painel, marcas), oficina.blood (casas, parte, kit_de) e rede.blood (despacha). Os shaders de pintor, quadro, sombreado, junta, dobra, turnos, noite, oculto, pele, parede, tons, cantos, efeitos, cabine, sujeira, boneco e lataria foram conferidos pelo texto que o wasm de fato monta (os 109 e 89 programas da partida), não lidos à mão um a um. Não li custo.js, partes.js, medir.js nem provas.js além do que embrulham em `gl`. Não li tempos.js nem batida.js. Não conferi a ordem dos turnos de cedo.json contra a ordem de ABERTURA além da contagem (S5) e das somas (S6).

## Como rodar

```
node provas/desenho/ponte_abi.mjs
node provas/desenho/somas.mjs
node provas/desenho/vistas.mjs
node provas/desenho/relatos.mjs
node provas/desenho/programas.mjs computador
node provas/desenho/programas.mjs celular
node provas/desenho/estado.mjs computador
node provas/desenho/estado.mjs celular
sh provas/desenho/mutantes.sh      # cada verificação quebrada de propósito tem de cair
```

Os da banca chamam `uv run --with pillow` uma vez, para abrir `data/mask.webp`. A primeira vez baixa o Pillow. Sozinho, cada um levou de 15 a 45 s nesta máquina. Com dois rodando juntos e outros agentes na máquina, `programas.mjs computador` levou 73,8 s e `estado.mjs celular` 61,7 s, acima dos 60 s do contrato. Quase todo esse tempo é a abertura da cidade dentro do wasm.

`mutantes.sh` roda 41 mutações (de 12 a 20 min). Com `--muta`, só a verificação quebrada decide a saída: as vizinhas podem cair junto, e é certo que caiam.
