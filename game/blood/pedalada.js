// O audio.js pede uma coisa só da pedalada do jogo atual, e ela puxa o three.js inteiro, que aqui não existe. O index.html troca uma pela outra.
export const semMotor = v => v.bici || !!v.S?.pedala && !v.pegou;
