# O que o jogo tem e a versão em Blood tem ou não tem

Feito lendo `game/js` e `game/index.html` do `main` e procurando cada coisa em `blood/jogo` e `game/blood`.
**Igual**: mesmas contas ou mesmo arquivo, e conferido em foto ou teste. **Diferente**: existe, mas não é o mesmo. **Falta**: não existe.
**Ver**: existe algo, e ainda não foi posto lado a lado. Um item só vira **igual** depois de comparado com o jogo.
Só vale o computador; o que é de celular ficou de fora.

## Página, menus e teclas

| Item | No jogo | Na Blood |
|---|---|---|
| Capa com a câmera em volta da Matriz | `menu.js`, `main.js` | Falta |
| Carregamento com porcentagem e dicas | `menu.js` | Diferente: só uma linha de texto |
| Entrada do menu para o jogo, com a tela clareando | `main.js` | Falta |
| Pausa (Esc, P) | `main.js` | Falta |
| Opções: qualidade, sensibilidade, inverter câmera | `index.html`, `main.js` | Falta |
| Volumes separados: geral, veículos, ambiente, gente | `audio.js` | Falta |
| Aba de controles e aba de créditos | `index.html` | Falta |
| Aba "Com amigos" | `sala.js` | Diferente: caixa própria no canto |
| Nome do jogo na janela | `index.html` | Diferente: nome antigo |
| F entra e sai | `main.js` | Diferente: é E |
| E cumprimenta quem está perto | `main.js` | Diferente: só quando não há carro perto |
| L acende o farol | `main.js` | Diferente: é F |
| Q, 1 e 2 trocam a arma | `main.js` | Diferente: só Q |
| Alt anda devagar | `main.js` | Falta |
| Clicar e arrastar gira a câmera sem prender o mouse | `main.js` | Falta |
| Controle de videogame | `main.js`, `menu.js` | Falta |
| Palavras digitadas: nome do veículo, CHUVA, SOL, NOITE, SANTO, ENCRENCA | `main.js` | Falta |

## Tela do jogo

| Item | No jogo | Na Blood |
|---|---|---|
| Velocímetro com arco de giro, marcha e estrago | `ui.js` | Diferente: só o número |
| Barra de vida, "Procurado", balas | `ui.js` | Diferente: outro desenho |
| Borda vermelha e azul no mapa pequeno com a polícia | `ui.js` | Falta |
| Rua e bairro na parte de baixo | `ui.js` | Diferente: outro lugar e letra |
| Mapa pequeno | `ui.js` | Igual |
| Mapa grande com destino e caminho | `ui.js` | Ver |
| Enter no mapa leva ao lugar marcado | `ui.js` | Falta |
| Marcas dos veículos fixos e dos lugares no mapa | `mundo.js` | Falta |
| "SE LASCOU" e "PRESO" | `main.js` | Diferente: outro desenho |
| Nome do veículo ao entrar e dica do grau | `main.js` | Falta |
| Recado de recorde de grau | `grau.js` | Falta |
| "F: entrar" e "pegar carona com" | `ui.js` | Diferente: linha de teclas sempre à vista |
| Legenda do que as pessoas dizem | `falas.js` | Falta |
| Mira | `ui.js` | Diferente: outro desenho |
| Tela do drone | `drone.js` | Diferente: outro desenho |

## Quem joga

| Item | No jogo | Na Blood |
|---|---|---|
| Andar, correr, pular, cair, levantar | `player.js`, `passo.js`, `queda.js` | Igual |
| Movimento vivo por cima da captura | `ginga.js` | Ver |
| Nadar, com respingo e pose própria | `player.js`, `golpe.js` | Falta |
| Câmera a pé perto, longe e nos olhos | `main.js` | Falta: só uma distância |
| Câmera no carro perto, longe, capô e dentro | `main.js` | Diferente: só atrás e dentro |
| Câmera que treme na batida e abre com a velocidade | `main.js` | Falta o tremor; a abertura é para ver |
| Subir na moto e descer dela com calma | `montaria.js` | Falta: aparece montado |
| Andar na caçamba e em cima do carro | `cacamba.js` | Falta |
| Soco e pistola | `player.js` | Ver |
| Boné, óculos e roupas | `chars.js` | Igual |
| Carona e garupa | `montaria.js`, `rede.js` | Igual |

## Veículos

| Item | No jogo | Na Blood |
|---|---|---|
| Carros, motos e bicicletas da frota | `frota/` | Igual |
| Física de carro e moto, grau, bicicleta motorizada | `fisica.js`, `equilibrio.js`, `grau.js`, `pedalada.js` | Igual |
| Painel que funciona visto de dentro | `cabine.js` | Igual |
| Retrovisores | `cabine.js` | Falta |
| Água no vidro e limpador | `cabine.js` | Falta a água |
| Terço balançando | `cabine.js` | Falta |
| Fumaça do motor, fogo e explosão | `veh.js` | Diferente: a fumaça preta ainda não foi vista em foto |
| Veículos fixos pela cidade, que voltam quando somem | `mundo.js` | Falta: só o Fusca e poucos outros |
| Carros nos pátios e garagens | `patios.js` | Igual |
| Rastro de velocidade e marcas de pneu | `efeitos.js`, `fx.js` | Igual |

## Cidade viva

| Item | No jogo | Na Blood |
|---|---|---|
| Trânsito, semáforo, lombada | `nav.js`, `life.js` | Igual |
| Polícia, estrelas, prisão | `life.js` | Ver |
| Recados de cada estrela | `life.js` | Igual |
| Gente da praça: bancos, deque, academia, fotos | `vida_praca.js` | Ver: sem xícara, sacola nem aparelhos em uso |
| Moradores de bicicleta | `ciclistas.js` | Ver |
| Pombos | `pombos.js` | Igual |
| Vacas nos pastos | `life.js`, `chars.js` | Falta |
| Cone, lixeira, cesto e placa que voam na batida | `solto.js` | Falta |
| Chuva que vem sozinha | `main.js` | Ver |
| Salas com amigos | `rede.js` | Igual, menos vacas e recados da sala |

## Cenário e imagem

| Item | No jogo | Na Blood |
|---|---|---|
| Terreno, ruas, calçadas, lombadas, pontes | `world.js`, `piso.js` | Igual |
| Prédios, casas, lojas por dentro, letreiros | `quadras.js`, `centro.js`, `vitrine.js` | Igual de dia |
| Clarão das vitrines na calçada à noite | `noite.js` | Falta |
| Muros e quintais | `quintais.js` | Ver: algumas casas sem muro |
| Igreja por dentro e por fora | `matriz.js` | Igual |
| Canteiros da praça | `praca_chao.js` | Diferente: faixa preta no jardim do letreiro |
| Canteiro central no semáforo | `marcos.js` | Diferente: faltam arbustos |
| Chão da esquina do semáforo | `pista.js` | Diferente: mancha escura |
| Calçada da Della Giustina | `piso.js` | Diferente: o pé afunda |
| Árvores, capim, folhas, beira-rio, montanhas | `veg*.js`, `beira.js` | Igual |
| Postes e faróis | `noite.js` | Diferente: recorte duro da luz em alguns pontos |
| Sombra do sol | `sombra.js` | Ver em movimento |
| Junção dos quadros, brilho, sombra nos cantos, raios, borrão | `post.js`, `efeitos.js` | Igual |
| Reflexo da cena em vidro, pintura e rio | `efeitos.js` | Falta: só o chão molhado reflete |
| Anéis e gotas da chuva no chão | `core.js` | Diferente: mais fracos |
| Céu de noite com chuva | `sky.js` | Diferente: mais cinza |

## Som

| Item | No jogo | Na Blood |
|---|---|---|
| Motor, passos, batidas, chuva, sirene, sino, bichos | `audio.js`, `som/` | Igual: usa os mesmos arquivos |
| Vozes de cumprimento, medo e polícia | `falas.js` | Igual |
| Conversa das rodas de gente | `falas.js` | Falta |
| Sino na abertura | `main.js` | Falta |
