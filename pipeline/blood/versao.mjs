// Amarra a página ao jogo.wasm que saiu junto com ela: node pipeline/blood/versao.mjs, depois de cada compilação da versão em Blood.
// Logo após uma troca de versão a rede pode entregar arquivos de épocas diferentes; a ponte confere a soma e pede de novo até bater.
import fs from 'fs'; import { createHash } from 'crypto';
const R = new URL('../../game/blood/', import.meta.url), soma = f => createHash('sha256').update(fs.readFileSync(new URL(f, R))).digest('hex').slice(0, 12);
const troca = (f, de, por) => { const u = new URL(f, R), t = fs.readFileSync(u, 'utf8'); if (!de.test(t)) throw Error(f + ' mudou: não achei ' + de); fs.writeFileSync(u, t.replace(de, por)); };
troca('mapa.js', /mapa\.bin\?v=\w+/, `mapa.bin?v=${soma('mapa.bin')}`); troca('som.js', /batida\.js(\?v=\w+)?'/, `batida.js?v=${soma('batida.js')}'`); troca('sala.js', /mapa\.js(\?v=\w+)?'/, `mapa.js?v=${soma('mapa.js')}'`); troca('painel.js', /mapa\.js(\?v=\w+)?'/, `mapa.js?v=${soma('mapa.js')}'`); troca('ponte.js', /VERSAO = '[^']*'/, `VERSAO = '${soma('jogo.wasm')}'`); troca('ponte.js', /aperta\.js(\?v=\w+)?'/, `aperta.js?v=${soma('aperta.js')}'`); troca('ponte.js', /poupa\.js(\?v=\w+)?'/, `poupa.js?v=${soma('poupa.js')}'`); troca('ponte.js', /diario\.js(\?v=\w+)?'/, `diario.js?v=${soma('diario.js')}'`); troca('ponte.js', /som\.js(\?v=\w+)?'/, `som.js?v=${soma('som.js')}'`); troca('ponte.js', /medir\.js(\?v=\w+)?'/, `medir.js?v=${soma('medir.js')}'`); troca('ponte.js', /mapa\.js(\?v=\w+)?'/, `mapa.js?v=${soma('mapa.js')}'`); for (const f of ['painel', 'comando']) troca('ponte.js', new RegExp(f + "\\.js(\\?v=\\w+)?'"), `${f}.js?v=${soma(f + '.js')}'`); troca('ponte.js', /sala\.js(\?v=\w+)?'/, `sala.js?v=${soma('sala.js')}'`); troca('ponte.js', /DETALHE = '[^']*'/, `DETALHE = '${soma('detalhe.bin')}'`); troca('ponte.js', /MIUDOS = '[^']*'/, `MIUDOS = '${soma('pecinhas.bin')}'`); troca('ponte.js', /NAVE = '[^']*'/, `NAVE = '${soma('nave.bin')}'`);
troca('ponte.js', /partes\.js(\?v=\w+)?'/, `partes.js?v=${soma('partes.js')}'`);
troca('ponte.js', /custo\.js(\?v=\w+)?'/, `custo.js?v=${soma('custo.js')}'`);
troca('ponte.js', /BEIRA = '[^']*'/, `BEIRA = '${soma('beira.bin')}'`); troca('ponte.js', /MESAS = '[^']*'/, `MESAS = '${soma('mesas.bin')}'`);
// os pedaços do chão saem junto com pele.bin, que tem o tamanho de cada bloco deles, e levam a mesma soma
troca('ponte.js', /PELE = '[^']*'/, `PELE = '${soma('pele.bin')}'`);
// as fotos mato0 a mato3 saem junto com mato.bin e levam a mesma soma
troca('ponte.js', /MATO = '[^']*'/, `MATO = '${soma('mato.bin')}'`);
// todos os recortes de porta levam a mesma soma
troca('ponte.js', /PORTAS = '[^']*'/, `PORTAS = '${createHash('sha256').update(fs.readdirSync(new URL('portas/', R)).sort().map(f => soma('portas/' + f)).join()).digest('hex').slice(0, 12)}'`);
troca('ponte.js', /oficina\.js(\?v=\w+)?'/, `oficina.js?v=${soma('oficina.js')}'`); troca('ponte.js', /oficina\.css(\?v=\w+)?'/, `oficina.css?v=${soma('oficina.css')}'`);
troca('index.html', /tela\.js(\?v=\w+)?"/, `tela.js?v=${soma('tela.js')}"`); troca('index.html', /dedo\.css(\?v=\w+)?"/, `dedo.css?v=${soma('dedo.css')}"`); troca('index.html', /ponte\.js(\?v=\w+)?"/, `ponte.js?v=${soma('ponte.js')}"`); console.log('versão', soma('jogo.wasm'));
