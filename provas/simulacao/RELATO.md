# Invariantes implícitas da simulação (blood/jogo)

Fatia `simulacao`: o estado e as contas do próprio jogo. O que a simulação supõe sem tipo, checagem ou teste que garanta, cada coisa com prova ou contraexemplo.

## Tabela

| ID | Invariante | Onde supõe / onde precisa valer | Veredito | Método | Evidência |
|---|---|---|---|---|---|
| SIM01 | `carros.len() == mots.len()` sempre | supõe: todo `j.mots[i]` com `i` de carros. Vale em: jogo.blood:1510, vida.blood:151, vida.blood:177 | PROVED | todos os lugares que mudam as duas listas (3 pares; nenhum outro) | `indices.mjs` |
| SIM02 | `j.meu` é sempre 0 (o Fusca da praça) | vida.blood:153 é a única escrita, `if j.meu > i { j.meu -= 1 }`, falsa com meu 0 | PROVED | todas as escritas | `indices.mjs` |
| SIM03 | `some(i)` nunca recebe o índice 0 (`some` não trata `i == meu`) | vida.blood:140; chamadas em vida.blood:213, policia.blood:373, 415, rede.blood:621, 756, 780, 925, 1555 | OPEN | guarda de cada chamada | `indices.mjs`: as 6 chamadas do jogo local têm guarda; `tira_vivo` (rede.blood:780) e `troca_dono` (rede.blood:925) não olham `meu` |
| SIM04 | `some(i)` nunca recebe `i == dirige` (`some` só desloca `dirige > i`, vida.blood:154) | as mesmas 8 chamadas | PROVED | cada chamada exclui dono `.Jogador`, `longe == 0` ou `sala` | `indices.mjs` |
| SIM04b | `dirige == Some(c)` implica `carros[c].dono == .Jogador` | toma (jogo.blood:801); 19 escritas de outro dono | PROVED | cada escrita acontece com `dirige = .None` junto, ou em carro que não é o dirigido | `indices.mjs`. Só o gancho de teste `jogo_encosta` (jogo.blood:427) quebra |
| SIM05 | `eu.sobre`, que `some` não ajusta, só vira índice logo depois de `Pessoa.anda` recalcular | cacamba.blood:134; anda em jogo.blood:2045, fica_junto em 2048 | PROVED | mesmo ramo, mesma condição, nada que chegue a `some` entre os dois | `indices.mjs` |
| SIM06 | o corpo que caiu de um veículo ignora o veículo certo | queda.blood:327 compara `solta.0` com o índice; `some` não ajusta `quedas` | REFUTED | leitura das duas pontas | `indices.mjs`. Repetição no código real não feita, ver abaixo |
| SIM07 | nenhum laço `for i in 0..j.carros.len()` (ou com o tamanho guardado) chama algo que tire veículo | 54 laços, 17 funções chegam a `some` | PROVED | grafo de chamadas (`j.x(` é `Jogo.x`) até parar de crescer; remoção seguida de `return` conta como saída | `indices.mjs` |
| SIM08 | toda linha de FROTA tem 1 a 11 cores e 1 a 4 lugares | vida.blood:116 (`cores[so.ate(nc)]`), alvo.blood:68 (`caronas[n - 1]`), povo.blood:467 | PROVED | domínio finito: as 75 linhas | `prova_simulacao_tests.blood` |
| SIM09 | o sorteio do elenco sempre acha candidato (`notas[k]` com k = 0 em vida.blood:60-61) e Vida.modelo divide por positivo | vida.blood:42-104 | PROVED | os candidatos não dependem do minuto; divisores calculados da tabela | `prova_simulacao_tests.blood` |
| SIM10 | `Sorte.ate(n)` fica em `[0, n - 1]` para `n >= 1` | transito.blood:20 | PROVED | `(h & 0xFFFFFF)` cabe exato em f32, dividido por 2^24 fica abaixo de 1; o `min` fecha. Amostra de 3000 sementes | `prova_simulacao_tests.blood` |
| SIM10b | toda chamada de `Sorte.ate` recebe `n >= 1` (`ate(0)` para o jogo com integer_overflow) | 32 chamadas na fatia | LATENT | guarda de cada chamada | `sorteio.mjs`; o estouro foi visto no VM (`mutantes.mjs`) |
| SIM11 | quem tira `pil` de um Motorista solta ou passa a linha da tabela de ossos | 10 lugares; policia.blood:436 sem razão | REFUTED | todos os lugares, e o esgotamento com a `Povo` real | `linhas.mjs`, `prova_simulacao_tests.blood` |
| SIM12 | o `dt` do quadro é finito | jogo.blood:1765 (`limita`), 1786 (`vida.relogio -= dt`), 1787 (`relogio < 0.0`) | LATENT | função real com NaN | `prova_simulacao_tests.blood`; ponte.js:334 só manda número finito |
| SIM13 | dinheiro fica em `[0, 9999999]` e sem estouro de i32 | comercio.blood:97-111, entrega.blood:301-316 | PROVED | conta: `resta <= prazo` (entrega.blood:136, 222), `cuidado` em [0, 1], gorjeta no máximo 17; grade conferida | `prova_simulacao_tests.blood` |
| SIM14 | `dirige` e `carona` nunca são Some juntas | carona só em jogo.blood:879, dirige só em jogo.blood:797 | PROVED | quem chama embarca e toma, e em que ramo | `indices.mjs` |
| SIM00 | conversão de float para inteiro satura no Blood (NaN vira 0, infinito vira o máximo) | base de SIM12 e SIM13 | TESTED | valores escolhidos no VM | `prova_simulacao_tests.blood` |

Cada verificação foi quebrada de propósito numa cópia e caiu: `mutantes.mjs` muda 13 trechos de uma cópia de `blood/jogo` e 7 contas de uma cópia do teste Blood, e os 21 casos são pegos.

## REFUTED e LATENT

**SIM11, linha de osso perdida pela viatura (REFUTED).** Com estrelas, a viatura com policial dentro a menos de 32 m ganha uma linha da tabela de ossos para o motorista (motos.blood:500-502). O jogador digita `SANTO` (comando.js:84 chama `jogo_perdoa`), as estrelas vão a zero, e no próximo povoamento `chama_policia` põe a viatura a menos de 90 m para rodar como trânsito com `j.mots[i] = Motorista { rua, d, dir, vmax, gy, dentro }` (policia.blood:436): `pil` volta ao padrão e a linha fica marcada como ocupada para sempre. Cada vez são até 6 viaturas; depois de 111 linhas perdidas (`LINHAS = 112`, gente.blood:8), `ocupa_linha` só devolve NAO: ninguém novo ganha corpo, e quem é tirado de um carro some (`expulsa` volta cedo, povo.blood:675). Pelo caminho natural não acontece: as estrelas só caem sem viatura a 105 m (policia.blood:383), e a essa distância pilotos já soltou a linha (passa de 40 m). Repetição: a `Povo` e o `Motorista` são os do jogo, a troca da linha 436 está copiada campo por campo e `linhas.mjs` amarra a cópia ao fonte; `chama_policia` inteira não rodou, porque precisa de um `Jogo` com ruas. Conserto menor: soltar antes de trocar, `if j.mots[i].pil.tem { j.povo.larga_linha(j.mots[i].pil.lin) }`, ou manter `pil: j.mots[i].pil` na troca.

**SIM06, o corpo ignora o veículo errado (REFUTED).** Quem pula de um carro a mais de 9 m/s cai com `Tombo { solta: i }` (jogo.blood:790), e da moto com `solta: c` por 0,9 s (queda.blood:497). Enquanto `solta_t > 0`, a física do corpo pula o veículo de índice `solta.0` (queda.blood:327). O povoamento roda a cada 0,22 s e tira carros longe; se um deles tem índice menor, o veículo de onde se saiu passa a `i - 1` e bate no corpo, e um outro carro qualquer fica sem colisão nesse tempo. Dá para chegar jogando, o dano é pequeno (um tranco no corpo por menos de um segundo). Não foi repetido no código real: montar `Quedas` precisa da tabela de gente carregada. Conserto menor: comparar pelo número, que já está guardado em `solta.1` (queda.blood:514), `c.solta.1 == v.num`.

**SIM10b, sorteio em lista vazia (LATENT).** `Sorte.ate(0)` faz `0 - 1` em u64 e o jogo para. Das 32 chamadas, só `pega_entrega` (entrega.blood:102) sorteia em `j.ruas.ruas.len()` sem olhar se há rua. O que a mantém fora de alcance: o balcão do restaurante só abre com o jogo aberto, e o jogo só abre depois de montar as ruas do índice. Conserto menor: `if j.ruas.ruas.len() == 0 { return }` antes do laço.

**SIM12, dt NaN (LATENT).** `limita(x, a, b)` devolve x quando ele não é menor que a nem maior que b, e NaN não é nenhum dos dois. Um `dt0` NaN passa pela trava do quadro (jogo.blood:1765); `mexe` não roda (`dt0 >= 0.0` é falso), mas `j.vida.relogio -= dt` fica NaN e `relogio < 0.0` nunca mais é verdade: o trânsito e o povo param de nascer até recarregar a página. Hoje ponte.js:334 manda `Math.max(0, (t - antes) / 1000)` com `antes = performance.now()`, sempre finito. Conserto menor: `if !(dt0 == dt0) { return }` no começo de `um_quadro`.

## O que fica OPEN

**SIM03.** No jogo local, nada tira o Fusca da praça. Pela rede, `tira_vivo` e `troca_dono` chamam `some` sem olhar `meu`. Para o índice 0 chegar lá, o Fusca precisa estar com `nid` diferente de 0, `sala` falso e `longe > 0`. Um caminho possível: entrar no Fusca numa sala (`assume` dá o nid `1 << 32`, rede.blood:302), cair da sala (`esvazia_sala(false)` guarda o nid e põe `sala` falso, rede.blood:436), voltar com outro jogador simulando o Fusca (`chega_carro` acha o índice 0 pelo nid e põe `longe`, rede.blood:866-889), e a sala mandar tirá-lo. Aí `meu` continua 0 mas aponta outro carro, e `povoa` (vida.blood:247) passa a tratá-lo como o Fusca. Falta saber se o servidor manda tirar um veículo fixo, o que é da fatia da rede. Conserto menor, se for: `if c == j.meu { return }` nas duas, ou `some` recusar `meu`.

Para a fatia da rede: `pil.lin` de veículo de amigo é a linha do próprio amigo (rede.blood:522), e `some` (vida.blood:150) e rede.blood:360 e 883 soltam `pil.lin` sem olhar de quem ela é. No jogo local `some` nunca recebe veículo de amigo (as três chamadas locais pulam `longe > 0`), mas as chamadas da rede podem.

## O que li e o que não li

Li inteiros: vida.blood, transito.blood (até a cabeça do Motorista), policia.blood nas partes de estrelas, viaturas e `acorda`, as funções de quadro e entrada de jogo.blood (`novo`, `um_quadro`, `mexe`, `toma`, `derruba`, `embarca`, `desce_carona`, a tecla ENTRA, os ganchos de medição), cacamba.blood, porta.blood até `vai_ate` e as chamadas de `toma`, comercio.blood na parte do dinheiro, entrega.blood no sorteio e no pagamento, as partes de queda.blood que guardam veículo, `Pessoa.anda` em fisica.blood, `pilotos` em motos.blood, `ocupa_linha`, `larga_linha`, `tira` e `expulsa` em povo.blood, e os trechos de rede.blood que chamam `some` ou mudam dono, nid e sala.

Varri por padrão, sem ler linha a linha: toda a pasta blood/jogo atrás de mudança em `carros`, `mots`, `meu`, `dirige`, `carona`, `embarque`, `dono`, `pil`, `.ate(` e laços sobre `carros`.

Não li: passo.blood, equilibrio.blood, atleta.blood, relogios.blood, treino.blood, drone.blood, solto.blood, levanta.blood, estrago.blood (fora `explode`), bebida.blood (fora `paga`), gente.blood (fora as tabelas de aparência), vacas.blood e pombos.blood (fora um sorteio), e as contas de física de fisica.blood. Ali ficam sem exame as divisões e raízes da física, `dt` zero no gancho `jogo_simula` (jogo.blood:662, que não trava o dt, só para medições) e as listas de ossos do atleta.

## Rodar de novo

```
node provas/simulacao/indices.mjs
node provas/simulacao/linhas.mjs
node provas/simulacao/sorteio.mjs
node provas/simulacao/blood.mjs
node provas/simulacao/mutantes.mjs
```

`blood.mjs` e `mutantes.mjs` chamam `blood test --engine vm` com `BLOOD_CC=/opt/homebrew/opt/llvm@20/bin/clang` e o toolchain v0.0.20. O pacote `jogo` não liga nativo fora do navegador (`--allow-undefined` do FFI da placa), por isso o VM.
