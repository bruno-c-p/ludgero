# O que o jogo tem e a versão em Blood tem ou não tem

Feito lendo `game/js` e `game/index.html` do `main` e procurando cada coisa em `blood/jogo` e `game/blood`.
**Igual**: mesmas contas ou mesmo arquivo, e conferido em foto ou teste. **Diferente**: existe, mas não é o mesmo. **Falta**: não existe.
**Ver**: existe algo, e ainda não foi posto lado a lado. Um item só vira **igual** depois de comparado com o jogo.
Só vale o computador; o que é de celular ficou de fora.

## Página, menus e teclas

| Item | No jogo | Na Blood |
|---|---|---|
| Capa com a câmera em volta da Matriz | `menu.js`, `main.js` | Igual |
| Carregamento com porcentagem e dicas | `menu.js` | Igual |
| Entrada do menu para o jogo, com a tela clareando | `main.js` | Igual |
| Pausa (Esc, P) | `main.js` | Igual |
| Opções: qualidade, sensibilidade, inverter câmera | `index.html`, `main.js` | Igual |
| Volumes separados: geral, veículos, ambiente, gente | `audio.js` | Igual: usa o mesmo audio.js do jogo |
| Aba de controles e aba de créditos | `index.html` | Igual |
| Aba "Com amigos" | `room.js` | Igual no código; entrar, sair e a sala cheia foram testados |
| Nome do jogo na janela | `index.html` | Igual |
| F entra e sai | `main.js` | Igual |
| E cumprimenta quem está perto | `main.js` | Igual: conferido no Mac |
| L acende o farol | `main.js` | Igual |
| Q, 1 e 2 trocam a arma | `main.js` | Igual |
| Alt anda devagar | `main.js` | Igual |
| Clicar e arrastar gira a câmera sem prender o mouse | `main.js` | Igual |
| Controle de videogame | `main.js`, `menu.js` | Igual no código; no Mac faltou confirmar o gatilho direito |
| Palavras digitadas: nome do veículo, CHUVA, SOL, NOITE, SANTO, ENCRENCA | `main.js` | Saíram: o jogo não tem mais trapaça |

## Tela do jogo

| Item | No jogo | Na Blood |
|---|---|---|
| Velocímetro com arco de giro, marcha e estrago | `ui.js` | Igual |
| Barra de vida, "Procurado", balas | `ui.js` | Igual |
| Borda vermelha e azul no mapa pequeno com a polícia | `ui.js` | Igual |
| Rua e bairro na parte de baixo | `ui.js` | Igual |
| Mapa pequeno | `ui.js` | Igual |
| Mapa grande com destino e caminho | `ui.js` | Igual |
| Enter no mapa leva ao lugar marcado | `ui.js` | Igual |
| Marcas dos veículos fixos e dos lugares no mapa | `placed_vehicles.js` | Igual |
| "SE LASCOU" e "PRESO" | `main.js` | Igual |
| Nome do veículo ao entrar e dica do grau | `main.js` | Igual |
| Recado de recorde de grau | `wheelie.js` | Igual |
| "F: entrar" e "pegar carona com" | `ui.js` | Igual |
| Mira | `ui.js` | Igual |
| Tela do drone | `drone.js` | Igual |

## Quem joga

| Item | No jogo | Na Blood |
|---|---|---|
| Andar, correr, pular, cair, levantar | `player.js`, `gait.js`, `sway.js`, `fall.js` | Igual, também em pedestres, amigos e policiais a menos de 22 m. A mira do policial não foi vista em foto |
| Movimento vivo por cima da captura | `sway.js` | Igual |
| Nadar, com respingo e pose própria | `player.js`, `strike.js` | Mesmas contas no respingo. O risco de água do jogo só sai em WebGPU, onde o ruído estica em cada quadro; a versão em Blood refaz essa conta, também na fumaça e na poeira |
| Câmera a pé perto, longe e nos olhos | `main.js` | Igual |
| Câmera no carro perto, longe, capô e dentro | `main.js` | Igual; capô conferido no Gol e no Fusca |
| Câmera de fora: segue com atraso curto, sobe por cima do que tapa a vista, treme na batida e abre com a velocidade | `main.js`, `bodies.js` | Mesma conta. O que tapa a vista são as caixas das paredes, e no jogo são as malhas |
| Subir na moto e descer dela com calma | `mounting.js` | Igual: vai a pé até o lado esquerdo, passa a perna e desce do mesmo jeito. No carro vai até a porta e senta em 0,385 s, como no jogo |
| Andar na caçamba e em cima do carro | `dumpster.js` | Igual: pula a borda, anda lá dentro, vai junto e cai rolando se sair com ela correndo. Com amigos, o lugar viaja no sistema do veículo, e quem cai cai igual nas duas telas |
| Soco e pistola | `player.js` | Mesmas contas, com o coice; derrubar com a pistola foi conferido no Mac |
| Boné, óculos e roupas | `chars.js` | Igual |
| Carona e garupa | `mounting.js`, `net.js` | Igual |

## Veículos

| Item | No jogo | Na Blood |
|---|---|---|
| Carros, motos e bicicletas da frota | `frota/` | Igual |
| Física de carro e moto, grau, bicicleta motorizada | `physics.js`, `balance.js`, `wheelie.js`, `pedalada.js` | Igual |
| Painel que funciona visto de dentro | `cabin.js` | Igual: números, letras, cores e luzes de aviso são os do jogo |
| Forro, courino, tecido e tapete por dentro | `frota/index.js` | Igual de dia e à noite; na chuva o forro sai um pouco mais amarelado |
| Retrovisores | `cabin.js` | Igual, com pessoas e bichos, que aparecem com a pose do quadro anterior. Vaca e pombo no espelho não foram vistos em foto |
| Água no vidro e limpador | `cabin.js` | Igual |
| Terço balançando | `cabin.js` | Igual |
| Fumaça do motor, fogo e explosão | `veh.js` | Igual: a escura quase não aparece de dia nas duas versões |
| Veículos fixos pela cidade, que voltam quando somem | `placed_vehicles.js` | Igual: ficam onde foram deixados e voltam novos ao lugar deles depois de destruídos |
| Carros nos pátios e garagens | `yards.js` | Igual |
| Rastro de velocidade e marcas de pneu | `effects.js`, `fx.js` | Igual |

## Cidade viva

| Item | No jogo | Na Blood |
|---|---|---|
| Trânsito, semáforo, lombada | `nav.js`, `life.js` | Igual |
| Polícia, estrelas, prisão | `life.js` | Mesmas contas. Em 12 chamadas com 2 estrelas a viatura chegou em 8 a 30 s; falta comparar o tempo com o jogo |
| Recados de cada estrela | `life.js` | Igual |
| Gente da praça: bancos, deque, academia, fotos | `square_life.js` | Igual: bancos, celular, quiosque, deque com mesas e louça, academia com os aparelhos se mexendo e foto no letreiro. O interior do quiosque e a noite não foram comparados lado a lado |
| Moradores de bicicleta | `cyclists.js` | Igual, também em dupla e conversando |
| Pombos | `pigeons.js` | Igual |
| Vacas nos pastos | `life.js`, `chars.js` | Igual; numa sala são as mesmas para todos |
| Cone, lixeira, cesto e placa que voam na batida | `loose.js` | Igual |
| Obstáculos redondos (postes, árvores, móveis) e troncos da mata | `world.js`, `veg.js`, `veh.js` | Igual: os 19.285 do jogo conferidos um a um, posição e grossura |
| Fumaça e marca de pneu na derrapada | `fx.js`, `veh.js` | Igual |
| Chuva que vem sozinha | `main.js` | Igual: mesmo sorteio |
| Salas com amigos | `net.js` | Igual, com vacas, recados de quem derrubou quem, explosão e estrago dos veículos em todas as telas. As salas daqui não se misturam com as do jogo |

## Cenário e imagem

| Item | No jogo | Na Blood |
|---|---|---|
| Terreno, ruas, calçadas, lombadas, pontes | `world.js`, `floor.js` | Igual, com as rampas nas faixas de pedestre e a calçada das quadras descendo na guia rebaixada |
| Postes de concreto e travessas dos fios | `buildings.js` | Igual: 1.908 postes |
| Pintura, sujeira, luzes, vidro e placas dos carros | `frota/index.js` | Igual: mesmas contas, 32 placas, luz de ré |
| Móveis de rua e da praça | `furniture.js`, `square_objects.js` | Igual: mesmo material, desgaste e ferrugem, e a peça detalhada até 38 m (55 nos postes) |
| Prédios, casas, lojas por dentro, letreiros | `blocks.js`, `downtown.js`, `shop_window.js` | Igual de dia e à noite nos pontos comparados |
| Até onde se veem letreiros, detalhes de fachada e quadras | `blocks.js`, `slice.js` | Igual: mesmas distâncias; antes as peças pequenas sumiam cedo demais |
| Carro visto de perto, por fora | `frota/index.js`, `parked.js` | Igual: a menos de 7 m aparecem bancos, volante, limpadores e emblemas; dos parados, só no mais próximo. A malha é baixada a 32 m |
| Reflexo do céu nos materiais | three.js | Mesma conta, mesma tabela e o mesmo borrado por aspereza. A cor da porta do Gol metálico bate com a do jogo de dia; à noite, conferida em foto |
| Clarão das vitrines na calçada à noite | `night.js` | Igual |
| Muros e quintais | `backyards.js` | Igual em três ruas de bairro comparadas por foto |
| Igreja por dentro e por fora | `church.js` | Igual |
| Canteiros da praça | `square_floor.js` | Igual |
| Canteiro central no semáforo | `bridges.js` | Igual |
| Chão da esquina do semáforo | `road.js` | Igual |
| Calçada da Della Giustina | `floor.js` | Igual: no jogo o pé também afunda |
| Árvores, capim, folhas, beira-rio, montanhas | `veg*.js`, `edges.js` | Igual: nada nasce nos lotes cercados e cada planta tem o tom dela. O capim ralo na beira da rua de terra também |
| Postes e faróis | `night.js` | Igual: o mapa dos postes cobre a cidade inteira |
| Sombra do sol | `shadow.js` | Igual, menos a travessa do poste, que sai uns 9 cm mais larga no chão. Causa provável, não provada: o tamanho do ponto do mapa de sombra, que muda com a distância de outro jeito em cada versão |
| Junção dos quadros, brilho, sombra nos cantos, raios, borrão | `post.js`, `effects.js` | Igual |
| Reflexo da cena em vidro, pintura e rio | `effects.js` | Igual na vitrine, na pintura e no rio |
| Rua de casas e postes refletida na lataria | `frota/street.js` | Igual, fora a cor do espelho retrovisor |
| Buraco, remendo e tampa de poço no asfalto | `road.js`, `floor.js` | Igual |
| Anéis e gotas da chuva no chão | `core.js` | Igual: mesma conta, comparado com a cena parada |
| Céu de noite com chuva | `sky.js` | Igual: comparado com a chuva cheia nas duas |

## Som

| Item | No jogo | Na Blood |
|---|---|---|
| Motor, passos, batidas, chuva, sirene, sino, bichos | `audio.js`, `som/` | Igual: as amostras são calculadas em `blood/sound` |
| Vozes de cumprimento, medo e polícia | `falas.js` | Igual |
| Conversa das rodas de gente | `falas.js` | Igual: voz, resposta com outra voz e boca mexendo |
| Sino na abertura | `main.js` | Igual |
