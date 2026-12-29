# Ludgero em Blood

O jogo, escrito em [Blood](https://blood-lang.org/) (0.0.20) e compilado para WebAssembly. Lê os dados de `game/data` e `game/arv`, e a página usa alguns módulos de `game/js` (sons, menus, falas e fichas).

Abre em `/blood/`. `?medir` passa sozinho por sete cenas e mostra o resultado num quadro para mandar um print (`game/blood/medir.js`), `?tempos` mostra quanto levou cada etapa da abertura (`game/blood/tempos.js`), `?fps` mostra quadros por segundo e tempo de processador, `?escala=0.7` fixa a resolução (no celular ela sobe e desce sozinha para segurar os 60 quadros), `?leve` usa as fotos menores que vão para o celular, `?solta` deixa as fotos sem compressão na placa.

## O que é Blood e o que é JavaScript

O navegador só deixa o WebAssembly chegar na placa de vídeo, na rede e no teclado por meio do JavaScript. Por isso existe `game/blood/ponte.js`, que só repassa: chama o WebGL2, busca arquivos, abre imagens e entrega as teclas. Mapa, malhas, física, câmera, céu, sombras, o que desenhar e os shaders ficam em Blood.

Quem baixa é `game/blood/rede.js`. Todo endereço leva a soma do arquivo (`game/blood/somas.js`), e por isso `game/_headers` manda o aparelho guardar os dados por um ano: a segunda abertura só pergunta pela página e pelos `.js` e `.css`. `pipeline/blood/versao.mjs` refaz as somas e tem que rodar sempre que um arquivo de `game/` mudar; em conflito de `somas.js` ou de `?v=`, basta rodar de novo. O que a abertura pede é pedido logo que o jogo.wasm chega, pela lista de `pipeline/blood/cedo.json`, que `pipeline/blood/cedo.mjs` refaz, em três turnos: o mundo, depois ruas e quadras, depois fotos e veículos. O mundo é montado enquanto o último turno chega; ruas e quadras, só depois dele, para não somar com as fotos no pico de memória. O mundo anda e gasta sorteio enquanto carrega: quadra ou piso que a abertura deixa para depois muda quantos quadros o primeiro salto espera, e com isso o trânsito. Todo aparelho abre com os materiais de `mat/c`, e no computador os de `mat/m` entram no lugar, um por vez, depois de abrir. As fotos que o jogo usa menores já são baixadas menores: `pipeline/blood/reduzidas.py` (materiais, roupas, mato e mapas do chão) e `pipeline/blood/modelos.py` (árvores, igreja e objetos) fazem as cópias, e têm que rodar quando o original mudar. Depois de `detalhe.mjs` ou de `pele.mjs`, rode `pipeline/blood/reparte.py`, que separa o que a abertura usa do que só aparece longe da praça. `world.json`, `roads.bin` e `arv/q/lista.json` são da versão em JavaScript: `pipeline/blood/mundo.mjs` tira deles só o que esta usa (`mundo.json`, `guias.bin` e `quadras.json`). Por último, `pipeline/blood/espreme.py` comprime melhor todo `.bin` que mudou, sem mexer no conteúdo.

Num PR, o CI roda `node pipeline/blood/origens.mjs <base>`: se o PR muda algo que um gerador de `pipeline/blood` lê e não muda a saída que vem dali, falha e diz o comando que refaz (a tabela é `pipeline/blood/origens.json`). Se a mudança não muda a saída, ponha num commit do PR a linha `Gerado-ok: <gerador>: <por quê>`. Não é visto o que muda só num módulo do jogo antigo que o gerador não nomeia na tabela, nem um arquivo que esses módulos baixam e a tabela não lista.

Arquivo que para no meio, vem errado ou não vem é pedido de novo, e se não der a tela avisa; `node tests/blood/rede_ruim.mjs` confere cada caso.

Os arquivos pequenos da abertura vêm juntos em pacotes (`game/blood/pac`), e no Safari, que abre Brotli sozinho desde o 18.4, os dados vêm num gêmeo menor, `x.b.bin`. O `versao.mjs` refaz os dois quando um arquivo muda (`pipeline/blood/pacotes.mjs`; se mudar muita coisa, leva uns 3 minutos). Se um deles falhar, vem o arquivo de sempre. No computador, as fotos são abertas e os dados desfeitos por três ajudantes fora da página (`game/blood/ajudantes.js`), e depois da abertura fica um. No celular não há ajudantes, porque eles subiam o pico de memória do Safari; `?ajudantes=1` ou `?ajudantes=1d` (só os dados) liga, para medir. Para comparar: `?sem=pacotes`, `?sem=brotli`, `?sem=ajudantes`.

`game/blood/aperta.js` é a exceção: comprime cada foto na própria placa quando ela chega (BC7 e BC5 no computador, ASTC e EAC no celular), para ocupar um quarto da memória. Antes, faz uma prova; se a placa errar, as fotos ficam sem compressão.

`game/blood/aperta.js` comprime as fotos na placa e prova cada formato antes: no celular, sem EAC o relevo vai em ASTC, e sem o shader do ASTC os blocos saem do processador. O caminho usado e o motivo da troca aparecem ao tocar na versão, na capa, e no aviso de página que fechou.

`game/blood/aparelho.js` prova, no Android, em que formato de cor a placa pinta, e `game/blood/tabelas.js` tira dos shaders, no Android, as tabelas `const vec3 T[31]=vec3[31](...)`, que a placa Mali recusa: elas viram uniformes. Escreve a tabela sempre só com números, para ele saber ler; `?tabelas` liga isso em qualquer aparelho.

Placa fraca (Mali-G57 e parecidas; `placaFraca`, em `game/blood/aparelho.js`) recebe `#define FRACO` em todo shader e malha de peso 4. Shader novo que cobre muita tela ganha ali um caminho curto. No celular comum, a parede a mais de 45 m usa o material curto dela com a luz inteira (`T_LONGE`, em `turnos.blood`). `?fraco` liga em qualquer aparelho, `?fraco=0` desliga, `?peso=1` volta a malha inteira.

| Arquivo | O que faz |
| --- | --- |
| `placa/gl.blood` | as funções que a ponte oferece |
| `jogo/jogo.blood` | estado, carga das quadras, entrada e câmera |
| `jogo/quadro.blood`, `pintor.blood`, `sombreado.blood` | o desenho de cada quadro e os shaders |
| `jogo/mundo.blood`, `cidade.blood`, `ruas.blood`, `avulsas.blood`, `bosque.blood` | relevo, prédios, ruas, árvores |
| `jogo/fisica.blood`, `frota.blood` | veículos e pessoa a pé |
| `jogo/efeitos.blood` | chuva, chão molhado, raio, fumaça, poeira, faísca e marca de pneu |
| `jogo/parkour.blood` | passar por cima das coisas: saltar mureta, escalar muro e carro parado, e as poses com a mão na borda |
| `jogo/carta.blood` | o mapinha do canto e o nome da rua |
| `jogo/policia.blood` | crime, estrelas, viaturas, policiais, soco, pistola, saúde e acordar depois |
| `jogo/rota.blood` | caminho mais curto pelas ruas, usado pelas viaturas |
| `jogo/entrega.blood` | entrega de motoboy: restaurantes, sorteio do cliente, prazo, gorjeta, mochila e seta |
| `jogo/drone.blood` | soltar, voar, voltar para a mão e as poses dos braços |
| `jogo/relato.blood` | o que a página precisa saber para tocar o som (`game/blood/som.js` usa os sons do jogo atual) |
| `jogo/equilibrio.blood`, `motos.blood` | deitar, empinar, cair e o corpo de quem pilota |
| `jogo/transito.blood`, `vida.blood`, `povo.blood`, `gente.blood` | trânsito, carros parados e pessoas |
| `jogo/piso.blood`, `pele.blood` | asfalto, calçada, guia, pintura, rio e grama com a malha e os shaders do jogo, gravados por `pipeline/blood/pele.mjs`. A rua sai com a malha fina, que no jogo só existe perto de quem olha |
| `jogo/noite.blood` | luz de cada poste e farol, clarão em volta das lâmpadas e a vista que se acostuma ao escuro |
| `jogo/turnos.blood` | programas do dia, sem a conta dos postes, e da noite, compilados com o jogo aberto e trocados um por quadro |
| `jogo/capim.blood` | grama aparada na cidade e capim alto no mato, em volta da câmera |
| `jogo/beira.blood` | tufos na beira da calçada e no canteiro, folhas caídas e o tapete de folhas da copa; as faixas de grama vêm de `beira.bin`, feito por `pipeline/blood/beira.mjs` |
| `jogo/treino.blood` | academias: os aparelhos, os exercícios, a barra e o corpo que ganha e perde músculo |
| `jogo/comercio.blood`, `bebida.blood` | pontos de usar a pé, dinheiro e bebidas |
| `jogo/pombos.blood` | pombos da praça: bicam, andam e levantam voo quando alguém corre ou um carro passa |
| `jogo/cabine.blood` | dentro do carro: retrovisores, água no vidro, limpador e terço |
| `jogo/relogios.blood` | mostradores do painel, gravados por `pipeline/blood/relogios.mjs` a partir de `pipeline/gerador/js/cabine.js` |
| `jogo/serra.blood` | montanhas em volta do mapa, prontas em `serra.bin` por `pipeline/blood/serra.mjs` |
| `jogo/cantos.blood` | sombra nos cantos e reflexo no chão molhado |
| `jogo/junta.blood` | no computador: junta os quadros no tempo, sombra de contato, luz no ar, raios de sol, borrão de movimento, brilho e a vista que se acostuma à claridade |
| `jogo/tons.blood`, `parede.blood` | paredes, telhados, vidros e vitrines com o shader do jogo, gravado por `pipeline/blood/parede.mjs` |
| `jogo/detalhe.blood` | centro, praça, móveis da rua e fios, gravados por `pipeline/blood/detalhe.mjs` |
| `jogo/lugares.blood` | lugares gravados por `pipeline/blood/lugares.mjs` |

`jogo/praca_planta.blood` copia as medidas de `pipeline/gerador/js/praca_planta.js`: se a praça mudar lá, muda aqui também.

## Compilar

Precisa da Blood e do LLVM 20 (`clang-20` e `wasm-ld-20`; o 18 não lê o que ela gera).

```sh
export BLOOD_CC=/usr/bin/clang-20 BLOOD_WASM_LD=/usr/bin/wasm-ld-20
(cd blood && blood check .)
pipeline/blood/compila.sh   # compila e amarra a página a este jogo.wasm
```

O `jogo.wasm` fica no repositório para o jogo publicar sem etapa de build. O `compila.sh` parte sempre de um banco vazio, porque com o banco de outra compilação o mesmo código dá outro binário; assim o GitHub refaz e compara byte a byte em todo PR. Com `--symbols`, um defeito mostra o nome da função no console.

## Salas

Até 6 amigos na mesma cidade, no mesmo servidor do jogo em JavaScript (`servidor/src/sala.js`, sem mudança). `game/blood/sala.js` cuida da conexão, do painel e dos nomes; `blood/jogo/rede.blood` escreve e lê os recados. Cada carro e cada pessoa da rua é simulado por um jogador só, os outros adivinham o caminho entre dois avisos, e a sala entrega para outro quando o dono se afasta ou sai. Falta nelas: o drone dos amigos.

Entra-se pelo link do convite (`?sala=fusca-4821`) ou digitando o código em "Com amigos", sem recarregar; os dois passam pela mesma `vai()`. A sala nasce no servidor para qualquer nome, então quem digita um código e não acha ninguém é tirado na hora e avisado. O link continua abrindo a sala mesmo vazia. `node tests/roda.mjs "código da sala"` confere.

## Oficina

Tab, o botão de chave na tela de toque ou "Oficina" na pausa, com o carro parado. As peças são dois números de 32 bits por carro (`ka` e `kb`), que vão no estado da sala junto com a cor. O carro original tem os dois em zero e não passa por nenhuma conta a mais no desenho. Os bits:

- `ka`: 0-4 altura da frente, 5-9 de trás (1 a 20 baixam até quase encostar, 21 a 31 levantam), 10-12 cambagem, 13-15 quanto a roda sai para fora, 16-18 aro, 19-20 mola (original, macia, firme, de pista), 21-23 acabamento (original, liso, metálico, fosco, perolado, cromado), 24-26 película, 27-28 motor, 29-31 aerofólio (0 é sem).
- `kb`: 0-11 cor do neon em 4 bits por canal (0 é sem), 12-23 cor da roda, 24 se ela tem cor, 25 neon que pulsa, 26-28 desenho da roda (0 é o original), 29-31 estilo do som (0 é sem; a página é que toca).

O aerofólio e as rodas novas só viram malha quando aparece o primeiro carro que usa. A música do som é feita em `game/blood/batida.js`, num Worker, com até 1 MB por estilo; sai da memória 15 s depois que ninguém ouve.

`game/blood/oficina.js` põe um ponto em cima de cada parte do carro (altura, rodas, pintura, vidro, neon, motor, aerofólio e som), mostra as cartas e os ajustes da parte escolhida e guarda a garagem no navegador (`gtasl_garagem`, e em `gtasl_garagem_fotos` a foto de cada carro). Teclado e controle chegam por `navega()`, de `game/js/menu.js`. Quem diz onde cada parte está na tela é `jogo_parte`, lido depois de cada quadro; `jogo_oficina_vao` recebe o espaço livre entre os painéis, e a câmera enquadra o carro inteiro nele. O servidor da sala precisa ser publicado junto com a página: o antigo recusa o carro mexido.

`node tests/blood/oficina.mjs` confere tudo com três jogadores, com `npx wrangler dev --port 8799` rodando em `servidor/`.

## Peso dos carros

O pneu de quem joga segura menos por quilo quanto mais carregado (`rende`, em `jogo/fisica.blood`). Na freada o peso vai para a frente, na curva vai para as rodas de fora, e quem decide quanto é a ficha de `game/js/frota`: `peso` (a parte que fica na frente), `cg` (a altura) e `eixo` (a bitola). `mola` diz em quanto tempo ele chega lá. Daí o Onix sair de frente e o Opala soltar a traseira sem regra própria. O trânsito não passa por essa conta. A traseira só solta mais para quem acelera virando para dentro; com o volante solto o carro se endireita. `node --test tests/propriedades/peso.test.mjs` confere, e `VER=1` mostra os números.

## Suspensão

Cada roda de carro e caminhão tem a sua mola (`Carrinho.suspende`, em `jogo/fisica.blood`): o chão daquela roda empurra o canto da carroceria que está em cima dela. O que sai daí se soma à rolagem e ao mergulho do peso, que ficam em `mola`; no plano ele é zero. `mola`, `amort` e `curso` vêm da ficha. `carga` diz quanto cada roda pesa no chão, e para quem joga ela muda a aderência do eixo: na descida da lombada o pneu segura menos. Moto segue com a conta dela. Na sala nada novo viaja: a tela tira o chão de cada roda da altura e da inclinação que já chegam. `tests/propriedades/suspensao.test.mjs` confere.

## Estrago

A lataria amassa onde a pancada pegou, e com ela mais forte caem para-choque, capô e porta, os vidros trincam ou estouram e o farol apaga. Tudo cabe num número de 32 bits por carro, `lata`: oito partes de 3 bits, de 0 a 7 (frente esquerda, meio e direita; trás esquerda, meio e direita; lado esquerdo e direito), e do bit 24 em diante as peças que caíram e os vidros, nas constantes do começo de `jogo/destroco.blood`. Ele vai na sala junto com as peças da oficina, e por isso o servidor precisa ser publicado junto com a página: o antigo recusa o carro amassado.

Quem entorta os pontos é o programa dos carros (`AMASSA`, em `jogo/sombreado.blood`), com as medidas da `FROTA` e o pé do para-brisa tirado da malha. Modelo novo não precisa de nada a mais; só a porta que cai depende do recorte de `game/blood/portas`. A peça solta é a própria malha do carro com só aquele pedaço à vista. Moto não amassa: quem está nela cai quando a batida tira mais de 30 km/h dela, ou 20 km/h na bicicleta (`Carrinho.tranco`, em `jogo/motos.blood`). Vale para poste, muro, árvore e outro veículo. Placa, lixeira e cone que se soltam só tiram uma parte pequena da velocidade, e não derrubam.

Batida que tira mais de 100 km/h do carro, na direção em que ele anda, joga quem dirige pelo para-brisa: `VOA`, no mesmo arquivo. Conta a velocidade perdida até parar (`Carrinho.freada`), sem o que ele quica para trás, e não o velocímetro: raspar num muro a 130 não joga ninguém. Contra outro carro parado do mesmo peso cada um fica com metade, e só de frente um para o outro, os dois a mais de 100, é que alguém voa. Vale para quem joga, para o trânsito e para quem vai de carona. Consertar é na oficina.

Tiro entra por `Jogo.fura_em`, com o ponto e a direção no mundo: acha por onde a bala entra e se ali é vidro. O da porta e o de trás estouram no primeiro, o para-brisa trinca e cai no terceiro. O furo é desenhado pelo programa dos carros (`uF`, até dez por veículo) e cada tela guarda os seus: na sala, a mensagem de tiro (`s`) já traz o ponto, e a de estrago (`d`) leva o vidro que quebrou para quem simula o carro. Quem chega depois vê os vidros, não os furos.

`node tests/blood/destroi.mjs` confere tudo em sala, com `npx wrangler dev --port 8799` rodando em `servidor/`.

## Tiro em gente

Quem atira decide o acerto. O raio sai da câmera e `Jogo.mira_na_gente`, em `jogo/alvo.blood`, procura o primeiro dos 14 volumes presos aos ossos de cada pessoa (`MEMBROS`), na pose que está na tela. Só faz conta quando alguém atira. A cabeça tira 100, o tronco 55, a perna 40 e o braço 30. Pedestre tem 60 de vida e policial, 90. Com menos de 50 a pessoa cambaleia em vez de cair, a não ser que sobre menos de 20 de vida. Quem está em veículo continua com um volume só, de 55. A bala vai de 3 a 140 m da câmera, ou até a primeira parede ou o chão.

Na sala o servidor corta em 60 o dano contra outro jogador, então a cabeça tira 60 dele. Mudar isso muda o servidor e o `PROTO`.

O acerto aparece como um anel em volta da mira (`#marca`) e toca um som curto. O anel é branco no corpo, duplo e amarelo na cabeça, e vermelho no tiro que derruba de vez. Quando o alvo é outro jogador ele nunca fica vermelho, porque a vida dele só existe na tela dele.

`node --test tests/propriedades/acerto.test.mjs` confere as regiões, o dano e a marca.

## Academias

O corpo vai de -1 (seco) a 1 (musculoso), em `Jogo.forma`, e cada aparelho é uma linha de `ESTACOES` em `jogo/treino.blood`. Quanto cada ponto da malha cresce ou encolhe vem de `game/gente/musculo/<corpo>.bin`, feito por `python3 pipeline/musculo.py` e depois `python3 pipeline/blood/espreme.py game/gente/musculo`. O arquivo, de 4 a 7 KB, só é pedido quando alguém com aquele corpo tem músculo. O `.1` do sombreado de gente tem de ser igual ao `ALCANCE` do script. Teste: `npx wrangler dev --port 8799` em `servidor/` e `node tests/blood/academia.mjs`.

## Mapa em pedaços

O mundo é cortado em pedaços de 512 m, e o jogo só tem na memória os que estão em volta de quem joga: uma janela de 8 por 8, que anda junto (`Mundo.centra`). O mapa pode crescer sem o jogo pesar mais.

| Arquivo | O que tem | Quem faz |
|---|---|---|
| `game/blood/chao/N.bin` | relevo, tipo de piso, mata, terra, distância da rua e capim de um pedaço | `pipeline/blood/pedacos.py` |
| `game/blood/chao/longe.bin` | o relevo do mundo inteiro em grosso, para o que se vê ao longe e enquanto o pedaço não chega | `pipeline/blood/pedacos.py` |
| `game/blood/detalhe/N.bin` | muros, fios, pintura e lojas de uma vizinhança | `pipeline/blood/reparte.py` |
| `game/blood/piso/N.bin` | asfalto e calçada | `pele.mjs` e `reparte.py` |

Nada que dependa da altura do chão pode ser montado antes de `Mundo.tem` dizer que o pedaço está ali. Continuam inteiros na memória: as listas de prédios e ruas, as paredes que seguram quem bate, a lista das plantas postas à mão, a foto aérea e a máscara de mata.

## Opções

O menu tem quatro grupos: Gráficos, Controles, Som e Privacidade. `game/blood/ajustes.js` lê, confere e grava as escolhas em `gtasl_opt`. O que falta, vem estragado ou o aparelho não aceita vira o padrão, que é o jogo de quem nunca abriu Opções.

| Opção | O que muda | Quando vale |
| --- | --- | --- |
| Leve, Médio, Bonito (`q`) | quanta gente e quantos carros, e a nitidez das roupas. Não mexe nas outras opções | na hora; roupas, ao recarregar |
| Limite de quadros (`limite`) | pula quadros da tela para dar 30 ou 60 por segundo em média | na hora |
| Suavização de bordas (`bordas`), só no celular | 0, 2 ou 4 amostras. O computador junta quadros no tempo e não usa amostras | ao recarregar |
| Qualidade das sombras (`sombra`) | lado do mapa: 1024, 2048 e 3072 no computador, 1024, 1536 e 2048 no celular | na hora |
| Distância das sombras (`longe`) | raio da última faixa: 120, 220 ou 380 m | na hora |
| Efeitos (`sem`) | um bit para cada efeito desligado, na ordem de `Sem.de`, em `jogo/pintor.blood`. O celular só tem o brilho | na hora |
| Mostrar FPS (`fps`) | quadros por segundo no canto | na hora |

`?q=`, `?bordas=`, `?escala=` e `?fps` valem mais que a escolha gravada. `?medir`, `?custo` e `?partes` ignoram o limite de quadros. Com limite de 30 o quadro dobrado fica desligado: ele deixaria só 15 quadros inteiros por segundo. Com limite, os quadros por segundo não entram na telemetria, porque diriam a escolha e não o aparelho. Se a página cai no celular, `game/blood/diario.js` apaga a escala, as bordas e a qualidade das sombras.

`node tests/blood/opcoes.mjs` confere cada opção no jogo.

## Teste longo

`node tests/blood/horas.mjs` roda muitos minutos de jogo em segundos, sem desenhar, e acusa conta que estoura com o tempo. Rode antes de publicar.

`node tests/blood/abertura.mjs` abre o jogo segurando um arquivo de cada vez até todos os outros chegarem. `node tests/blood/abertura.mjs longe mato` segura só os que têm esses nomes.

## Telemetria de quedas

Diz o que aconteceu quando o jogo cai. Está ligada para todos: na primeira visita um aviso no menu diz o que é enviado e deixa desligar, e depois a escolha muda em Opções, "Enviar falhas e desempenho". Ela fica no aparelho (`gtasl_telemetria`: `1` ligada, `0` desligada, `"visto"` para quem viu o aviso e não respondeu) e não vai no convite da sala. Desligada, nada é guardado nem enviado, e o que esperava envio é apagado. Quem não escolheu e pede para não ser rastreado (`doNotTrack` ou Global Privacy Control) conta como desligado. Navegador comandado por programa (`navigator.webdriver`) também, para os testes e a conferência depois de publicar não entrarem na conta. Quem decide é `game/blood/coleta.js`. O servidor só responde em `/telemetria/` quando tem `TELEMETRIA_CHAVE`. Para usar aqui, em `servidor/`: `npm run telemetria:dev`, abre `http://localhost:8787/blood/` e vê com `npm run telemetria:ver` (ou `npm run telemetria:ver -- 14`, de 1 a 14 dias).

| O que a consulta diz | O que houve |
| --- | --- |
| falha confirmada | o quadro do jogo parou por um defeito do WASM ou do JavaScript, ou a placa de vídeo foi desligada com o jogo na frente |
| possível encerramento | a página estava aberta e na frente, e sumiu sem se despedir. Pode ser falta de memória, defeito do navegador, bateria ou alguém que matou o aplicativo: não há como saber qual |
| erro solto | um erro que ninguém tratou, fora do quadro. O jogo pode ter continuado ou não |
| placa em segundo plano | o sistema desligou a placa com a página escondida, o que é normal no Android |

Enquanto está na frente, cada aba guarda uma ficha no `localStorage` a cada 5 segundos e segura uma trava do navegador (Web Locks) com o mesmo nome. Sair, recarregar ou esconder apaga a ficha. Ficha sem trava na abertura seguinte é um possível encerramento; navegador sem Web Locks espera a ficha ficar um minuto calada. O número do evento é o da ficha, então duas abas que acham a mesma queda contam uma vez.

A consulta também diz quantas sessões falharam. Sessão é uma abertura da página que chegou a aparecer: recarregar começa outra, esconder e voltar não. Cada uma sorteia um número e o manda uma vez no início e de novo em cada evento, para a falha contar na sessão, na versão e no dia (UTC) em que ela começou, mesmo quando só chega na abertura seguinte. O servidor soma uma falha por sessão, e a confirmada vale mais que a possível. Em `serie`, o resumo traz `{ dia, versao, navegador, sistema, gpu, sessoes, confirmadas, possiveis }` por dia inteiro, contando hoje. Erro solto e placa em segundo plano não contam como falha.

O número da sessão não passa de uma abertura para outra, some do navegador depois que a página fecha e o servidor confirma, não aparece em resposta nenhuma e não fica guardado junto do evento. O servidor o guarda por 14 dias, só para não contar a mesma sessão duas vezes, com o dia do início, a versão, o ambiente e se falhou. São no máximo 2000 sessões por dia. As que passam disso ficam de fora da taxa junto com as falhas delas, então um dia com 2000 exatas é uma amostra das primeiras. Quem desligou a coleta não entra na conta, e a sessão que caiu e nunca mais abriu o jogo naquele navegador aparece sem falha.

Cada evento leva a versão da página, a etapa, a fase, os segundos aberta, o tipo de aparelho (`android`, `toque` ou `computador`), o gráfico, o tipo do erro, o motivo numa lista fixa, `arquivo.js:linha` ou as quatro primeiras funções da pilha do WASM (`jogo.wasm:122<441<345<948`), a média e os piores quadros por segundo, e a memória do WASM, do JavaScript (só no Chrome) e da placa (só no toque, contada até 20 segundos depois de abrir). Não leva mensagem de erro, endereço, sala, apelido, nome da placa nem número que ligue uma sessão a outra. Navegador, sistema e placa são opcionais, saem de uma lista fixa e viram `outro` quando faltam. O servidor recusa qualquer campo fora disso, guarda só a hora cheia, por 14 dias e no máximo 5000 eventos, e aceita 120 por minuto, entre eventos e inícios de sessão, somando todo mundo. A página manda no máximo 10 pedidos por abertura e guarda até 20 eventos e 20 inícios sem internet.

`node tests/blood/coleta.mjs` confere o aviso, a escolha e o convite no jogo inteiro. `node tests/blood/telemetria.mjs` derruba abas de verdade numa página vazia, e com `--jogo` abre também o jogo. `node tests/blood/telemetria_sessoes.mjs` confere a conta de sessões do mesmo jeito. `npm run telemetria:teste`, em `servidor/`, confere o servidor.

## Falta

Gente sentada na igreja. Sombra de contato bem junto dos pés e das rodas. Nos retrovisores não aparecem pessoas nem bichos.
