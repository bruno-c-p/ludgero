// O que o povo da cidade fala. São Ludgero fica no sul de Santa Catarina, no vale do Braço do Norte, de colonização alemã:
// nada de gíria gaúcha (tchê, bah, capaz, barbaridade, guri, piá) nem do manezinho de Florianópolis (tás tolo, és, istepô).
// O "tu" vai com o verbo como se fala ali ("tu é", "tu viu"). Na dúvida, português comum.
// quando alguém leva um susto ou um tranco do jogador
export const FALA = ['Ô, animal!', 'Tá louco, rapaz?', 'Que é isso!', 'Vou contar pra tua mãe!', 'Mas que coisa feia!', 'Olha por onde anda!', 'Bem coisa de quem é de Orleans!', 'Isso não é coisa de gente!', 'Sai pra lá, estrupício!', 'Vou ligar pro padre!'];
// conversa de quem é cumprimentado (tecla E)
export const OI = ['Bom dia! Vai chover, né?', 'Tudo bem contigo?', 'Já tomou café?', 'Domingo tem festa na comunidade!', 'Tu é filho de quem?', 'Tá quente hoje, credo.', 'Vai na missa, hein!', 'Minha cuca tá no forno!', 'O rio tá bonito hoje.', 'Viu a vaca do Nico por aí?'];
// quem corre de tiro ou de briga
export const MEDO = ['Socorro!', 'Valha-me Deus!', 'Corre, gente!', 'Nossa Senhora!'];
// a polícia, ao descer do carro
export const POLICIA = ['Parado aí, rapaz!', 'Encosta!', 'Mão na cabeça!'];

// ---------- vozes ----------
// Cada fala existe gravada em cada voz, em voz/<voz>/<nn>.mp3, onde nn é a posição da fala em TODAS (não mude a ordem sem gerar de novo).
// As vozes são sintetizadas fora do jogo com Kokoro (Apache-2.0) e Piper faber, cadu e jeff (CC0); ver LICENCAS.csv.
export const TODAS = [...new Set([...FALA, ...OI, ...MEDO, ...POLICIA])];
export const VOZES = { m: ['m1', 'm2', 'm3', 'm4', 'm5'], h: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h8'], velho: 'h7' };
// a voz de alguém sai da aparência, que é igual em todas as telas da sala: a mesma pessoa tem sempre a mesma voz
export function vozDe(look) { const mulher = look.av <= 5, idoso = look.av === 8; /* os corpos 0 a 5 são de mulher e o 8 é o senhor, ver chars.js */ if (idoso) return VOZES.velho; const L = mulher ? VOZES.m : VOZES.h, k = (look.av ?? 0) * 7 + Math.round((look.s ?? 1) * 1000) + ((look.shirt ?? 0) >>> 3) + ((look.pants ?? 0) >>> 5); return L[Math.abs(k) % L.length]; }
