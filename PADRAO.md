# Padrão do jogo (leia antes de mexer)

Mundo aberto de São Ludgero/SC no navegador, em português. Sandbox livre: **sem missões, sem dinheiro, sem placar**. A meta de acabamento é foto de rua: tudo que o jogador vê a 2 metros precisa ter relevo, espessura e desgaste. Caixa lisa, textura esticada, objeto flutuando ou repetição óbvia não passam.

## Técnica
- Three.js 0.187 em `game/vendor`, módulos ES sem build e sem dependência nova. Tudo procedural: nada de imagem do Google nem asset sem licença livre.
- Metros. Origem na Igreja Matriz, x = leste, z = sul, y = cima. `H(x,z)` altura do chão, `surf(x,z)` tipo do chão (1 asfalto, 2 lajota, 3 terra, 4 calçada, 5 prédio, 6 água, 8 praça, 0 resto), `along(rua,d)` ponto e direção numa rua, `addSolid` colisão. A calçada fica 0,17 m acima de `H`, a rua 0,05 m.
- Geometria estática: `Geo` de `core.js` (`G.col` cor linear via `hex()`, `G.par=[tipo,semente,largura,altura]`, `G.box/cyl/sph/quad/tri/torus`, `G.m` matriz). Os prédios entram na malha do bloco de 256 m (`W.geo(x,z)`), então geometria nova ali não custa draw call. Os tipos de material ficam no shader `FC` de `buildings.js`: 1 parede com janelas, 2 vitrine, 3 metal, 4 liso, 5/6 tijolo, 10 telha, 11 telha metálica, 12 laje, 13 madeira, 14 vidro, 20 placa, 22 metal polido, 23 lâmpada, 24 plástico.
- Objeto repetido: `InstancedMesh`, com versão simples ou sumiço por distância.
- Materiais: `std()`/`hook()` de `core.js`, com `key` única. Uniformes comuns em `U` (`uTime`, `uNight`, `uWet`, `uSun`, `uNoise`). Tudo precisa funcionar de noite e na chuva.

## Limites
- Vista de rua no centro: até 900 draw calls e 3 milhões de triângulos somando sombra. Carregamento até 15 s num notebook comum. `game/` inteiro abaixo de 20 MB.
- Tudo respeita a qualidade `q` (0 leve, 1 médio, 2 alto).

## Cor e luz
Manhã de dezembro, sol quente e baixo, sombra azulada, névoa leve no fundo. Paredes brancas, gelo, cinza e areia são maioria; cor forte só em detalhe (porta, placa, toldo). Telha cerâmica alaranjada, asfalto cinza escuro neutro, lajota sextavada cinza gasta.

## A cidade de verdade
Sul de Santa Catarina, colonização alemã, cidade pequena e bem cuidada. Casas de alvenaria com telhado de quatro águas, varanda, grade ou muro baixo com portão, garagem com portão de alumínio, ar-condicionado split, antena, caixa-d'água azul. Comércio de um a três andares com platibanda, marquise, letreiro em caixa, vidro e porta de enrolar. Prédios de uns dez andares com sacada no centro. Poste de concreto com base pintada de branco e muita fiação. Avenida Mons. Frederico Tombrock asfaltada, com canteiro central. Calçada de paver ou cimento, com rampa na garagem. Morros verdes no fundo, rio Braço do Norte a oeste.

## Como testar
`tests/foto.sh cenario.js saida.jpg [largura altura]` roda o jogo sem GPU (uns 30 s) e monta as fotos. Cada bloco do cenário é separado por `---` e só fotografa se tiver `shot()` no texto. `vw(x,z,h, alvoX,alvoZ,alvoH, abertura)` põe a câmera onde quiser. Veja `tests/cenarios/vista-centro.js`. `T.sky.hour=21` muda a hora, `T.G`, `T.P`, `T.R.info.render` ajudam a medir. Linha com `ERR`, `EXC` ou `>` é erro: tem que sair limpo.
