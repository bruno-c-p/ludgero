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
export const POLICIA = ['Parado aí, rapaz!', 'Encosta!', 'Mão na cabeça!'];
