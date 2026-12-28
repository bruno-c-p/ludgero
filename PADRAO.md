# Padrão do jogo (leia antes de mexer)

> O jogo agora é a versão em Blood (`blood/README.md`). As partes daqui que falam de three.js, `core.js`, materiais e programas valem para `pipeline/gerador/`, o jogo antigo guardado como ferramenta que grava o mapa. As de acabamento, limites, veículos, cor e cidade valem para os dois. Os testes `tests/foto.sh` e `tests/webgpu.mjs` saíram: estão no commit `0eb5570`.

Mundo aberto de São Ludgero/SC no navegador, em português. Sandbox livre: **sem história e sem placar**. As entregas de motoboy são opcionais. O dinheiro serve para usar os comércios, e quem fica sem ganha o bastante para continuar. A meta de acabamento é foto de rua: tudo que o jogador vê a 2 metros precisa ter relevo, espessura e desgaste. Caixa lisa, textura esticada, objeto flutuando ou repetição óbvia não passam.

## Técnica
- Three.js 0.187 em `pipeline/gerador/vendor`, módulos ES sem build e sem dependência nova. Só entra asset com licença livre anotada em `game/mat/LICENCAS.csv` (CC0, MIT, CC BY, Apache-2.0). Imagem do Google é só para olhar, nunca para usar.
- Metros. Origem na Igreja Matriz, x = leste, z = sul, y = cima. `H(x,z)` altura do chão, `surf(x,z)` tipo do chão (1 asfalto, 2 lajota, 3 terra, 4 calçada, 5 prédio, 6 água, 8 praça, 0 resto), `along(rua,d)` ponto e direção numa rua, `addSolid` colisão de carro e volume fechado. Quem anda a pé bate na malha desenhada: toda malha sólida nova passa por `maciça(malha)` de `corpo.js` (peça repetida: `maciça(geometria, matriz)`), e `tests/robo.sh` tem que dar 0 em `dentro`. A calçada fica 0,17 m acima de `H`, a rua 0,05 m.
- Geometria estática: `Geo` de `core.js` (`G.col` cor linear via `hex()`, `G.par=[tipo,semente,largura,altura]`, `G.box/cyl/sph/quad/tri/torus`, `G.m` matriz). Os prédios entram na malha do bloco de 256 m (`W.geo(x,z)`), então geometria nova ali não custa draw call. Os tipos de material ficam no shader `FC` de `buildings.js`: 1 parede com janelas, 2 vitrine, 3 metal, 4 liso, 5/6 tijolo, 10 telha, 11 telha metálica, 12 laje, 13 madeira, 14 vidro, 20 placa, 22 metal polido, 23 lâmpada, 24 plástico.
- Objeto repetido: `InstancedMesh`, com versão simples ou sumiço por distância.
- Materiais: `std()`/`hook()` de `core.js`, com `key` única. Uniformes comuns em `U` (`uTime`, `uNight`, `uWet`, `uSun`, `uNoise`). Tudo precisa funcionar de noite e na chuva.

## Limites
- Vista de rua no centro: até 900 draw calls e 3 milhões de triângulos somando sombra. Carregamento até 15 s num notebook comum. `game/` inteiro abaixo de 20 MB.
- Tudo respeita a qualidade `q` (0 leve, 1 médio, 2 alto).
- Veículo novo (o formato está em "Ficha de veículo", no fim): cada um é `nome.bin`, o que se vê da rua, e `nome.perto.bin`, o detalhe e o interior, que só desce quando alguém chega a 32 m. Limites, cobrados por `npm run assa` e por `node pipeline/frota/confere.mjs nome`: carro com 306 mil triângulos somando tudo, 33 mil na malha do meio, 4,5 mil na de longe, 0,75 MB o arquivo da rua e 2,4 MB os dois; moto com 112, 21 e 3 mil, 0,35 e 0,8 MB. Na rua andam 8 carros e 4 motos diferentes por vez. Não estacione veículo novo perto da praça: ele desceria na abertura.
- Malha nova em `game/arv`, `game/arv/q` ou `game/data/frota` passa por `node pipeline/aperta.mjs arquivo.bin`: fica com um terço do tamanho sem perder nada, e quem lê com `gunzip()`, `glb()` ou `Frota` já desfaz sozinho. `npm run assa` e `monta.py` fazem isso no fim.
- Quadra da cidade: `monta.py` já refaz a versão de longe e `game/arv/q/lista.json` (`node pipeline/quadras.mjs NOME`). O jogo descobre as quadras por essa lista; não há nome para acrescentar no código. Conflito na lista ou em `q/longe/`? Rode `node pipeline/quadras.mjs` sem nomes. A malha só está na cena a menos de 460 m do jogador; parede, planta e luz valem sempre. Teste que depende de todas: `?test=1` já abre com tudo, e `T.Quadras.prontas()` espera o que falta (`&aos_poucos=1` liga a chegada por distância).

## Só o que aparece
- `tapado.js` lê, quadro sim, quadro não, a profundidade reduzida do que foi desenhado, e o que está todo atrás dela não é desenhado. Só funciona com `?tapa=1`. Vale sozinho para lotes, terreno e árvores. Coisa nova e parada que não entra em lote pergunta `tapada(cam, x0, y0, z0, x1, y1, z1)` com uma caixa que a contenha inteira, antes de se pôr na cena daquele quadro.
- Folha com recorte: material com `folha2()` e, junto da malha, `previa(malha)`. O `fc` tem de terminar com o recorte pronto em `diffuseColor.a`. Essa `previa` é a primeira coisa do quadro, antes das paredes, para nada ser pintado atrás da copa.
- Mexeu em material ou programa? Rode `node tests/webgpu.mjs` antes de juntar: o WebGPU, padrão no Chrome do Mac, recusa coisas que o WebGL aceita (código depois de um `return` solto no `main`, por exemplo). Ao medir com `&gpu`, confira que `gpu` continua no endereço: se um programa falha, a página recarrega sozinha no WebGL.
- Para comparar: `?medir&par=com descarte,sem previa,folha depois` alterna cada versão com o jogo normal na mesma rodada e dá a mediana da diferença (`dif`, em ms; se `meio` não cruza o zero, é de verdade). `&cena=bairro noite&em=x,z,ângulo` escolhe o lugar, e `?tapa=1` liga o descarte, que vem desligado porque o processador que ele gasta quase empata com o que poupa. `?previa=0` desliga a folha em duas passadas; em tela de toque ela começa desligada até ser medida no celular, e `?previa=1` liga.

## Materiais escaneados
`pipeline/gerador/js/mat.js` carrega 31 camadas (lista e tamanho real em `pipeline/materiais.py`) em duas pilhas, `uPm` (cor + rugosidade) e `uPn` (normal x, y, oclusão, altura), disponíveis em TODO material feito com `std()`/`hook()`:
- `esc(camada, metros)` enche `mA` e `mB`; `escR` faz o mesmo sem repetição visível (gira e desloca o material a cada mancha; `escD` só desloca, para telha e tábua; `escL` sorteia cada lajota sextavada); `rel(camada)` devolve a cor dividida pela média, para multiplicar pela cor do lugar.
- normal: `normal=nmap(normal, uv, (mB.xy*2.-1.)*força)` no `fn`, com a mesma uv passada a `esc` (use `-v` quando v sobe).
- oclusão: multiplique a cor por `mix(1., mB.b, .8)`.
Nada de cor lisa nem de ruído de código onde existe camada escaneada. Precisa de outra? Os 48 materiais originais estão em `/tmp/work/mat/materiais`; acrescente no fim da lista e rode só a sua camada. Limite de 16 texturas por material (Mac): conte antes de somar.

## Foco atual
Só o entorno da Igreja Matriz: igreja, torre, praça, avenida Tombrock e as fachadas que dão de frente para a praça (raio de uns 130 m). O resto da cidade é fundo. Relevo real do levantamento aéreo do Estado.
Régua: a imagem `/mnt/user-data/uploads/60e9fac5-image.png` (Manhattan feita por agentes) e os quadros em `/tmp/work/v/`. Compare lado a lado, na altura do olho (1,7 m), antes de dizer que terminou.

## Cor e luz
O jogo começa no fim de tarde (19h, sol a 14° no nor-noroeste, licença de cena para a frente da Matriz pegar luz de lado). Céu de foto HDRI (`game/ceu`, `pipeline/ceus.py`), que também dá a luz de ambiente e o reflexo. Sol quente, sombra com a cor do céu, névoa leve no fundo. Paredes brancas, gelo, cinza e areia são maioria; cor forte só em detalhe (porta, placa, toldo). Telha cerâmica alaranjada, asfalto cinza escuro neutro, lajota sextavada cinza gasta.

## A cidade de verdade
Sul de Santa Catarina, colonização alemã, cidade pequena e bem cuidada. Casas de alvenaria com telhado de quatro águas, varanda, grade ou muro baixo com portão, garagem com portão de alumínio, ar-condicionado split, antena, caixa-d'água azul. Comércio de um a três andares com platibanda, marquise, letreiro em caixa, vidro e porta de enrolar. Prédios de uns dez andares com sacada no centro. Poste de concreto com base pintada de branco e muita fiação. Avenida Mons. Frederico Tombrock asfaltada, com canteiro central. Calçada de paver ou cimento, com rampa na garagem. Morros verdes no fundo, rio Braço do Norte a oeste.

## Como testar
`tests/foto.sh cenario.js saida.jpg [largura altura]` roda o jogo sem GPU (uns 30 s) e monta as fotos. Cada bloco do cenário é separado por `---` e só fotografa se tiver `shot()` no texto. `vw(x,z,h, alvoX,alvoZ,alvoH, abertura)` põe a câmera onde quiser. Veja `tests/cenarios/vista-centro.js`. `T.sky.hour=21` muda a hora, `T.G`, `T.P`, `T.R.info.render` ajudam a medir. Linha com `ERR`, `EXC` ou `>` é erro: tem que sair limpo.

## Som
Nenhum som é arquivo gravado: tudo é calculado. `game/js/som/sons.js` tem uma receita por som (passos, batidas, sinos, bichos, chuva), feita com as peças de `som/dsp.js` e gerada num worker enquanto o jogo carrega. O motor é sintetizado ao vivo em `som/motor.js` (AudioWorklet). `game/js/audio.js` põe cada som no mundo: `sfx.nome(x, y, z)` toca num ponto (sem posição = no jogador), com distância, abafamento atrás de parede, dentro do carro e dentro da igreja. Som novo: escreva a receita, confira nível e espectro antes de ligar, e use um dos grupos de volume (`veic`, `amb`, `gente`, `menu`) para o controle das Opções valer.

Prédios usam dois programas de vídeo a partir do mesmo `FC` de `buildings.js`. O curto (`#define LISO`) desenha parede, telha, metal e madeira; o completo também tem loja, letreiro, janela com reflexo e pedra. Tipo novo e pesado leva número acima de 32 e fica dentro de `#ifndef LISO`; tipo leve e comum fica fora dele.

## Materiais de veículo

Todo veículo usa o mesmo material (`mat(u, tipo)` em `pipeline/gerador/js/frota/index.js`) e o mesmo reflexo (`pipeline/gerador/js/frota/rua.js`): uma rua de mentira com céu da hora, casas, asfalto e postes, refeita junto com o céu. Por quadro não custa nada. Veículo que monta material próprio passa por `comRua(material)` e põe `fl: BRILHO` no gancho.

No gerador (`pipeline/frota/assa.js`, tabela `T`) escolha pelo nome, sem inventar cor de metal:

- `pintura`: verniz por cima da cor da ficha. Cor metálica entra na lista `metal` da ficha.
- `cromo`: para-choque, friso, calota, aro de farol. `cromoR`: cromado gasto. `espelho`: só o vidro do retrovisor.
- `rodaLiga`: roda de liga clara. `rodaEscura` ou `liga`: roda escura. `aluminio`, `motor`, `raio` e `bengala`: peças de moto. `roda`: aro de aço pintado. Nunca `cromo` nem branco em roda de liga.
- `vidro`, `vidroF`, `vidroG`: janelas, do mais claro ao mais escuro. `lente` e `lenteG`: farol. `refletor` atrás da lente. `vermelho`, `ambar`, `re`: lanternas.
- `borracha`, `plastico`, `preto`, `grade`, `pneu`: foscos, sem verniz.
- Tipo 22: madeira envernizada, para aplique de painel (exemplo em `fusca_dentro.js`).

O quarto byte da cor de cada vértice guarda a oclusão: quanto do céu aquele canto enxerga (no vidro ele é a opacidade). `npm run assa` calcula sozinho; para refazer só isso em carro pronto, `node pipeline/frota/oclusao.mjs nome`. O pneu fica pelo menos 1 cm para dentro do arco: ajuste `EIXO.xd` e `EIXO.xt` em `nome_forma.js` e repita o valor em `ficha.eixo`, que só serve ao desenho.

Para conferir, fotografe dentro do jogo, numa rua: num fundo vazio o cromado não tem o que refletir e sai branco.

## Carro visto de dentro

O jogo tem câmera de dentro, então o interior é visto a uns 30 cm. O formato está em "Interior de veículo", no fim, e os exemplos são `fusca_dentro.js` e `gol_dentro.js`: `carro(0)` devolve também `interior`, `volante`, `limpadores` e `vivo`, e `npm run assa` grava tudo no `.bin`. O jogo desenha a face dos relógios, os ponteiros, os espelhos e as gotas (`pipeline/gerador/js/cabine.js`). Carro sem `vivo` abre a câmera do mesmo jeito, sem ponteiro nem espelho. Confere com `tests/foto.sh tests/cenarios/dentro.js saida.jpg`.

## Ficha de veículo

Vale para `game/js/frota/catalogo.js` e os arquivos ao lado dele.

```text
Catálogo da frota própria. Cada veículo mora num arquivo ao lado e em dois .bin em data/frota: nome.bin (o que se vê da rua) e nome.perto.bin (detalhe e interior), que pipeline/frota grava juntos.
Veículo novo: só troque o arquivo dele, que já está na lista (null = ainda não existe). Tudo o que é dele vai ali dentro, som e mostrador também, para duas pessoas nunca mexerem no mesmo arquivo.
Confira com node pipeline/frota/confere.mjs nome. Nome que não está na lista: um arquivo e uma linha aqui.
A sala (servidor/src/sala.js) também lê daqui: nada de three nem de DOM neste arquivo e nos dos veículos.
O nome é minúsculo, começa com letra e tem de 2 a 12 letras ou números; não pode ser moto, bici nem pm, que são de casa.
Trânsito, vaga, código, letra no mapa, som e sala leem daqui; o modelo só é baixado quando o primeiro aparece.
  ficha    medidas e física. eixo = [meia bitola da frente, de trás]; zf = z da roda da frente; wb = entre-eixos; r e tw = raio e largura do pneu. As rodas saem daqui, não do .bin
           jeito = { … } é o caráter: o que muda em relação a PADRAO, em fisica.js (mola, marchas, torque, freio, volante, turbo, 4x4). Todo veículo tem um ponto forte e um fraco; tests/cenarios/carros.js compara todos
  lugares  onde cada um senta, em metros do carro: em = raiz do corpo (x, chão, z do quadril); quadril = altura; costas = quanto deita; curva = quanto a coluna fecha;
           pe = [afastamento, assoalho, z do tornozelo, ponta para cima]; volante = [x, y, z, raio]. 0 dirige, os outros são carona
  rua      peso no trânsito e nas vagas (0 = só por código)     codigo  palavra que faz aparecer, ou lista delas     letra  marca no mapa
  picape: gl e sg cobrem só a cabine; cacamba na ficha diz onde dá para ficar em pé (formato em game/js/cacamba.js)
  painel   na ficha: [x, y, meia distância] dos dois mostradores, para quem usa o tipo 5
  motor    como é o som (os campos de TIPOS, em som/motor.js) e giro = [lenta, corte de giro, volume]; ou som = nome de um tipo que já existe
  mostrador  desenho do painel visto de dentro (os campos de ESTILO, em cabine.js)       moto    1 = duas rodas, com motociclista
```

## Interior de veículo

O que `pipeline/frota/dentro.js` espera de cada carro.

```text
carro(0) devolve, além de corpo e roda:
  interior    { material: malha }  tudo o que fica parado na cabine: painel, bancos, portas, forro, pedais, alavancas. Aguenta ser visto a 30 cm
  volante     { material: malha }  no lugar, em metros do carro; gira em volta de vivo.volante
  limpadores  [{ material: malha }, ...]  um por palheta, deitados no descanso, no lugar
  vivo        o que o jogo precisa saber, gravado no cabeçalho do .bin e lido por pipeline/gerador/js/cabine.js:
    olho         [x, y, z] do olho de quem dirige; os caronas saem daqui e de `lugares`
    volante      { c: centro, n: eixo apontando para quem dirige }
    limpadores   [{ p: eixo no vidro, n: normal do vidro para fora, e: direção da palheta no descanso, r: [começo, fim da borracha], ang: quanto varre }]; ang negativo varre para o outro lado
    mostradores  [{ t, c, n, r, ... }] face virada para n. t: vel (max, passo), giro (max em mil), gas, temp; a = [ângulo do zero, do fim] em radianos a partir de cima, sentido do relógio; estilo: ver ESTILO em cabine.js
                 t: 'bordo', w, h (meia largura e meia altura): computador de bordo; cor: 'ambar' (padrão) ou 'vermelho'
                 t: 'luz', q: pisca | farol | oleo | bateria | freio;  t: 'lcd', w, h: visor laranja com a velocidade em números, a gasolina e a temperatura
    espelhos     [{ c, n, w, h, o (1 = oval), olha: [para o lado, para cima, abertura em graus] }] o de dentro primeiro; olha é medido a partir de trás do carro
    pendura      [x, y, z] de onde balança o terço, se tiver
```
