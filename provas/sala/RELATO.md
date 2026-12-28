# Sala: `servidor/src/sala.js`

As provas rodam a classe `Sala` de verdade. `mundo.mjs` só finge a plataforma da Cloudflare e anota o que cada jogador entendeu. A busca vai até não sobrar estado novo. Os recados chegam na hora: atraso de rede entre sala e jogador fica com `blood/prova/roubo_tests.blood`.

| Código | O que o código supõe | Onde | Veredito | Como |
|---|---|---|---|---|
| S-CARROS | Cada carro tem no máximo um motorista, que é o dono e está na sala, e ninguém tira do volante quem dirige | `estado`, `sai`, `fato` | PROVED | todos os 1.114 estados, 3 jogadores e 2 carros |
| S-RUA-GENTE | Cada coisa da rua tem um dono só, presente, e a sala sabe quem a conhece | `cidade`, `olha`, `revisa` | PROVED | todos os 5.770 estados, 2 jogadores, 1 coisa |
| S-RUA-PEGA | O mesmo, quando o carro da rua vira carro de jogador | `estado` | PROVED | todos os 2.690 estados, 2 jogadores, 1 coisa |
| S-RUA-TRIO | O mesmo, com três jogadores | `revisa`, `avisaDono` | PROVED | todos os 64.586 estados, 3 jogadores, 1 coisa |
| S-RUA-POLICIA, S-POLICIA | O mesmo, para a polícia | `revisa` | REFUTED | busca e repetição no workerd |
| S-SONO | A sala acorda com os mesmos carros, no mesmo lugar e com o mesmo motorista | `estado`, `fora`, `sai`, construtor | PROVED | todos os 807 estados, 2 jogadores e 1 carro |
| S-SONO-SOME, S-SONO-ROUBA | O mesmo, com quem chega depois do sono | construtor | TESTED, consertado | repetição no workerd e `servidor/teste.mjs` |
| S-SONO-FANTASMA | Quem sai leva embora o que simulava na tela dos outros | `sai`, `revisa` | REFUTED | repetição no workerd |
| S-NOME | O apelido repassado é um texto inteiro | `texto` | REFUTED | entrada escolhida |
| S-FECHANDO | O número de um jogador só volta a ser usado depois que tudo dele saiu | `webSocketMessage`, `todos` | LATENT | busca |
| S-HORA | A hora da sala fica entre 0 e 24 | `entra` | LATENT | entrada escolhida |
| S-TROCA | Com todos parados, a coisa que mudou de dono não volta para o anterior | `revisa` | PROVED | Z3, qualquer distância |
| S-FAIXAS | LONGE < VISTA < ENTRA < SAI | constantes | PROVED | conta |
| S-DESPEJO | Com 40 carros comuns, sempre há um sem motorista para sair | `estado` | PROVED | 6 volantes para 40 carros |
| S-TIPOS | Nenhum veículo se chama `p` ou `v` | catálogo | PROVED | lista inteira |
| S-ANEXO | O que se guarda de cada conexão cabe no anexo | `serializeAttachment` | PROVED | maior caso, 406 bytes |
| S-CORRIDA | Quem entra quando outro sai não herda o número antes do `tchau` | `entra`, `sai` | TESTED | centenas de trocas no workerd por rodada |
| S-CHAVE | A chave de volta de um jogador não vai para outro | `entra` | TESTED | recados de uma sessão |

`defeitos.mjs` estraga uma cópia da sala de treze jeitos, e as buscas percebem os treze.

## O que quebra

**S-SONO-SOME e S-SONO-ROUBA (consertados).** Com todas as abas escondidas a sala dorme depois de uns 10 s. Ela só gravava carro parado: ao acordar, o carro de quem dirigia sumia ou voltava vazio à vaga antiga, e quem chegava podia levá-lo. Agora grava também quando o carro aparece, quando muda de motorista, quando o dono esconde a aba e quando ele sai. Ao acordar, o motorista volta se o anexo da conexão dele confirma o volante. Se a sala dorme sem ninguém avisar que escondeu a aba, o motorista volta, mas o lugar pode ser o da última gravação.

**S-SONO-FANTASMA.** A cidade viva fica só na memória. Se a sala acorda por um jogador e o dono de um pedestre sai antes de contar tudo de novo, a sala não sabe que ele existia e não manda `some`. No jogo, `tchau` não mexe em `povo`, e `povo.blood:324` guarda para sempre quem tem `longe > 0`. A parte da sala foi repetida; a do jogo foi lida. Menor conserto: no `tchau`, o jogo tira o que era de quem saiu e não trocou de dono.

**S-POLICIA.** Esconder a aba manda `fora`, e `revisa` apaga a polícia de quem ficou calado. O `some` chega também ao dono, mas `tira_vivo` não mexe no que é dele. Ele volta mandando só o resumo, e a sala joga fora resumo do que não conhece. Os amigos não veem mais os policiais que o perseguem. A parte da sala foi repetida; a do jogo foi lida. Menor conserto: no `some` de algo que é meu, marcar `avisei = false`, para o próximo aviso ir completo.

**S-NOME.** `texto` corta em 16 unidades e pode partir um emoji no meio. O nome chega com um sinal quebrado no fim. Menor conserto: cortar por letra, com `[...s].slice(0, n).join('')`.

**S-FECHANDO.** Um recado com mais de 200 mil letras fecha a conexão sem passar por `sai`. Até o fechamento terminar, outro pode entrar com o mesmo número e depois ser tirado no lugar dele. O jogo não chega perto desse tamanho. Menor conserto: chamar `this.sai(ws)` antes desse `close`.

**S-HORA.** `m` recusa hora negativa, `oi` não. O jogo nunca manda hora negativa.

## Lido e não lido

Lidos inteiros: `servidor/src/sala.js`, `servidor/src/index.js`, `servidor/teste.mjs`. De `rede.blood`, só o que recebe e envia recados. Ficou de fora: a busca com 4 a 6 jogadores, com mais de uma coisa na rua e com atraso de rede, e `limpaMudos` depois de 150 s.
