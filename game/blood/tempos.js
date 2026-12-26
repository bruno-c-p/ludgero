// ?tempos: quanto levou cada etapa da abertura, num quadro que cabe num print. Só é baixado quando pedido.
// Os serviços se misturam com as etapas: eles somam o trabalho da página, e o que sobra é espera pela rede, pelas fotos ou pela placa.
const ETAPAS = [['pagina', 'página e programas'], ['compilado', 'jogo.wasm pronto'], ['nascido', 'jogo criado'], ['mundo', 'arquivos do mundo'], ['rede', 'último arquivo que a abertura espera'], ['placa', 'última foto na placa'], ['fotos', 'veículos e folhagem'], ['cidade', 'cidade montada'], ['aberto', 'pronto para jogar']];
const SERVICOS = [['programa', 'contas do jogo'], ['abrir', 'abrindo fotos (várias juntas)'], ['subir', 'fotos para a placa'], ['aquecer', 'aquecimento'], ['placa', 'esperando a placa']];
const s2 = ms => (ms / 1000).toFixed(2).replace('.', ',') + ' s';
export function mostra(T) {
  const r = performance.getEntriesByType('resource').filter(x => x.startTime < T.quando.aberto && !x.name.includes('tempos.js')), rede = r.filter(x => x.transferSize > 0), mb = rede.reduce((a, x) => a + x.transferSize, 0) / 1e6, l = [];
  T.quando.rede = T.rede?.(); for (const k in T.quando) if (!T.quando[k]) delete T.quando[k]; delete T.rede;
  let antes = 0; for (const [k, nome] of ETAPAS) if (k in T.quando) { l.push(`${s2(T.quando[k])}  (+${s2(T.quando[k] - antes)})  ${nome}`); antes = T.quando[k]; }
  l.push(''); for (const [k, nome] of SERVICOS) l.push(`${s2(T.soma[k] || 0)}  ${nome}`);
  l.push('', `${r.length} arquivos, ${rede.length} pela rede, ${mb.toFixed(1).replace('.', ',')} MB`, `último arquivo: ${s2(Math.max(0, ...r.map(x => x.responseEnd)))}`, navigator.userAgent.match(/(iPhone|iPad|Macintosh|Android|Windows|Linux)/)?.[0] + ' ' + (navigator.userAgent.match(/(Version|Chrome)\/[\d.]+/)?.[0] || ''));
  const d = document.createElement('div'), p = document.createElement('pre'), b = document.createElement('button');
  d.style.cssText = 'position:fixed;z-index:99;left:50%;top:50%;transform:translate(-50%,-50%);max-width:94vw;max-height:94vh;overflow:auto;background:#101418;color:#fff;padding:12px 16px;border-radius:12px;font:12px/1.35 ui-monospace,Menlo,monospace';
  p.style.cssText = 'margin:0 0 10px;white-space:pre-wrap;font:inherit'; p.textContent = l.join('\n');
  b.style.cssText = 'font:inherit;padding:8px 14px;border:0;border-radius:8px;background:#fff;color:#101418'; b.textContent = 'Medir de novo'; b.onclick = () => location.reload();
  d.append(p, b); document.body.append(d); window.TEMPOS = { ...T, mb, pela_rede: rede.length }; console.log('tempos', JSON.stringify(window.TEMPOS));
}
