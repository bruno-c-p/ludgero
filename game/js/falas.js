// O que o povo da cidade fala. São Ludgero fica no sul de Santa Catarina, no vale do Braço do Norte, de colonização alemã:
// nada de gíria gaúcha (tchê, bah, capaz, barbaridade, guri, piá) nem do manezinho de Florianópolis (tás tolo, és, istepô).
// O "tu" vai com o verbo como se fala ali ("tu é", "tu viu"). Na dúvida, português comum.
// quando alguém leva um susto ou um tranco do jogador
export const FALA = ['Ô, animal!', 'Tá louco, rapaz?', 'Que é isso!', 'Vou contar pra tua mãe!', 'Mas que coisa feia!', 'Olha por onde anda!', 'Bem coisa de quem é de Orleans!', 'Isso não é coisa de gente!', 'Sai pra lá, estrupício!', 'Vou ligar pro padre!'];
// conversa de quem é cumprimentado (tecla E)
export const OI = ['Bom dia! Vai chover, né?', 'Tudo bem contigo?', 'Já tomou café?', 'Domingo tem festa na comunidade!', 'Tu é filho de quem?', 'Tá quente hoje, credo.', 'Vai na missa, hein!', 'Minha cuca tá no forno!', 'O rio tá bonito hoje.', 'Viu a vaca do Nico por aí?'];
// quem corre de tiro ou de briga
export const MEDO = ['Socorro!', 'Valha-me Deus!', 'Corre, gente!', 'Nossa Senhora!'];
// Moradores que vieram de fora falam do jeito da terra deles. 've': venezuelanos, em espanhol. 'ne': nordestinos.
const DE = {
  ve: {
    OI: ['¡Buenas! ¿Cómo está?', 'Bom dia! Todo bien, gracias.', '¡Epa! ¿Qué más?', 'Bonito día para pedalear.', 'Todavía hablo poquito portugués.', '¡Que le vaya bien!'],
    FALA: ['¡Epa, cuidado!', '¡Ay, chamo!', '¿Qué te pasa?', '¡Mira por dónde vas!', '¡Mi bicicleta!'],
    MEDO: ['¡Auxilio!', '¡Dios mío!', '¡Corre, corre!'],
  },
  ne: {
    OI: ['Oxe, bom dia! Tudo bom?', 'Tudo em paz, visse?', 'Eita, que dia bonito.', 'Cheguei faz pouco e tô gostando daqui.', 'Diga aí!', 'Vá com Deus, viu?'],
    FALA: ['Oxente, tá doido?', 'Vixe Maria!', 'Eita, olha por onde anda!', 'Oxe, que agonia é essa?', 'Se avexe não, homem!'],
    MEDO: ['Valei-me!', 'Vixe, corre!', 'Minha Nossa Senhora!'],
  },
};
export const fala = (de, q) => DE[de]?.[q] || { OI, FALA, MEDO }[q];
// conversa entre dois: um diz, o outro responde
export const PAPO = {
  ve: [['¿Cómo amaneciste, chamo?', 'Bien, gracias a Dios. ¿Y tú?'], ['¿Ya saliste del trabajo?', 'Sí, vengo de la fábrica.'], ['El domingo hacemos arepas en la casa.', '¡Qué chévere! Yo llevo el queso.'], ['¿Hablaste con tu mamá?', 'Anoche. Te manda saludos.'], ['Aquí hace frío en julio, ¿verdad?', '¡Muchísimo! Compra un buen abrigo.'], ['¿Vamos por la avenida?', 'Dale, pero despacio.'], ['Mira qué bonita está la plaza.', 'Sí, con esos árboles da gusto.'], ['Estoy aprendiendo portugués.', 'Yo también, poco a poco.'], ['Hay que echarle aire a esta rueda.', 'En el puesto te prestan la bomba.']],
  ne: [['Oxente, que frio é esse?', 'Espera chegar julho pra tu ver.'], ['Tô com saudade de um cuscuz.', 'Passa lá em casa que a gente faz.'], ['Meu irmão chega de Pernambuco sábado.', 'Que bom! Traz ele pra conhecer a praça.'], ['Arretado esse parquinho, visse?', 'Ficou bonito mesmo.'], ['Vixe, quase perdi o ônibus hoje.', 'Amanhã sai mais cedo de casa.'], ['Domingo vai ter forró lá em casa.', 'Opa, pode contar comigo.'], ['Oxe, e essa chuva que não vem?', 'Pela serra, hoje ainda cai.']],
};
// a polícia, ao descer do carro
export const POLICIA = ['Parado aí, rapaz!', 'Encosta!', 'Mão na cabeça!'];

// ---------- vozes ----------
// Cada fala existe gravada em cada voz, em voz/<voz>/<nn>.mp3, onde nn é a posição da fala em TODAS (não mude a ordem sem gerar de novo).
// As vozes são sintetizadas fora do jogo com Kokoro (Apache-2.0) e Piper faber, cadu e jeff (CC0); ver LICENCAS.csv.
export const TODAS = [...new Set([...FALA, ...OI, ...MEDO, ...POLICIA])];
// quem veio de fora tem lista e pastas próprias: e1 a e3 em espanhol, ne-<voz> para os nordestinos
const junta = de => [...new Set([...DE[de].OI, ...DE[de].FALA, ...DE[de].MEDO, ...PAPO[de].flat()])], LISTA = { ve: junta('ve'), ne: junta('ne') };
export const posicao = (voz, t) => (voz[0] === 'e' ? LISTA.ve : voz.startsWith('ne-') ? LISTA.ne : TODAS).indexOf(t);
const DE_FORA = { ve: { m: ['e1'], h: ['e2', 'e3'], velho: 'e3' }, ne: { m: ['ne-m1', 'ne-m3', 'ne-m5'], h: ['ne-h1', 'ne-h2', 'ne-h4', 'ne-h5'], velho: 'ne-h7' } };
export const VOZES = { m: ['m1', 'm2', 'm3', 'm4', 'm5'], h: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h8'], velho: 'h7' };
// a voz de alguém sai da aparência, que é igual em todas as telas da sala: a mesma pessoa tem sempre a mesma voz
export function vozDe(look, de) { const V = DE_FORA[de] || VOZES; const mulher = look.av <= 5, idoso = look.av === 8; /* os corpos 0 a 5 são de mulher e o 8 é o senhor, ver chars.js */ if (idoso) return V.velho; const L = mulher ? V.m : V.h, k = (look.av ?? 0) * 7 + Math.round((look.s ?? 1) * 1000) + ((look.shirt ?? 0) >>> 3) + ((look.pants ?? 0) >>> 5); return L[Math.abs(k) % L.length]; }
// dois que conversam não podem ter a mesma voz
export const outraVoz = (v, de) => { const V = DE_FORA[de] || VOZES, L = V.m.includes(v) ? V.m : V.h; return L[(L.indexOf(v) + 1) % L.length]; };
// para pipeline/vozes/gera.py
export const listas = () => ({ todas: TODAS, ...LISTA, vozes: [VOZES, DE_FORA.ve, DE_FORA.ne].flatMap(V => [...V.m, ...V.h, ...(V === DE_FORA.ve ? [] : [V.velho])]) });
