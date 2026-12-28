const espera = ms => new Promise(r => setTimeout(r, ms));

export async function mede({ e, jogo, tela, gl, versao, celular, compressor, cena, ouve, faz }) {
  const n = k => e.jogo_numero(jogo, k), na = f => new Promise(r => faz(() => { f(); r(); })), tecla = (k, s) => na(() => e.jogo_tecla(jogo, k, s));
  while (!window.TEMPOS) await espera(50);
  for (const p of document.querySelectorAll('body>div>pre')) p.parentNode.remove();

  const fila = [], canal = new MessageChannel(), ponto = new Uint8Array(4); let anota = null, js = null, daPlaca = null, perguntas = [];
  const relogio = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const placaTermina = () => { const lia = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, ponto); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, lia); };
  const umPorVez = f => { fila.push(f); canal.port2.postMessage(0); };
  const colhe = () => { while (perguntas.length && gl.getQueryParameter(perguntas[0], gl.QUERY_RESULT_AVAILABLE)) { const q = perguntas.shift(); daPlaca?.push(+(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6).toFixed(2)); gl.deleteQuery(q); } };
  canal.port1.onmessage = () => {
    colhe(); const q = daPlaca && relogio && gl.createQuery(); if (q) gl.beginQuery(relogio.TIME_ELAPSED_EXT, q);
    const t = performance.now(); js = null; try { fila.shift()(t); } finally { if (q) { gl.endQuery(relogio.TIME_ELAPSED_EXT); if (js === null) gl.deleteQuery(q); else perguntas.push(q); } }
    if (js === null) return; placaTermina(); anota?.(performance.now() - t, js);
  };
  ouve((dt, gasto) => { js = gasto; if (!window.RITMO) anota?.(dt, gasto); });
  const quadros = ms => new Promise(r => { const intervalos = [], processador = []; let t = 0; anota = (quadro, gasto) => { intervalos.push(+quadro.toFixed(2)); processador.push(+gasto.toFixed(2)); if ((t += quadro) >= ms) { anota = null; r({ intervalos, processador }); } }; });

  async function passa({ nome, x, z, yaw, hora, jeito }, { aquece, mede, ritmo }) {
    window.RELOGIO(); window.RITMO = ritmo === 'livre' ? umPorVez : null;
    await na(() => e.jogo_tempo(jogo, jeito === 'chuva' ? 1 : 0, -1));
    const ate = async (pronto, falta) => { const fim = performance.now() + 15000; while (!pronto()) { if (performance.now() > fim) throw new Error(`${nome}: ${falta} em 15 s`); await espera(50); } }, dirige = jeito === 'dirige';
    await na(() => dirige ? e.jogo_vai(jogo, n(11) + 1.5, n(12), 0, hora) : e.jogo_vai(jogo, x, z, yaw, hora)); await ate(() => n(0) === 1, 'a cidade não ficou pronta');
    if (dirige) { await tecla(6, 1); await tecla(6, 0); await ate(() => !n(7), 'não entrou no carro'); await na(() => e.jogo_poe(jogo, x, z, yaw)); }
    await quadros(aquece * 1000);
    const anda = dirige || jeito === 'corre', de = [n(3), n(4)]; if (anda) await tecla(0, 1); if (jeito === 'corre') await tecla(4, 1);
    await window.MARCO('começa'); daPlaca = []; const medidos = await quadros(mede * 1000); await window.MARCO('termina');
    for (let i = 0; i < 40 && perguntas.length; i++) { await espera(25); colhe(); } const placa = relogio && gl.getParameter(relogio.GPU_DISJOINT_EXT) ? [] : daPlaca; daPlaca = null; perguntas = [];
    const metros = Math.hypot(n(3) - de[0], n(4) - de[1]);
    if (anda) await tecla(0, 0); if (jeito === 'corre') await tecla(4, 0); if (dirige) { await tecla(6, 1); await tecla(6, 0); }
    window.RITMO = null;
    if (anda && metros < mede * 3) throw new Error(`${nome}: andou só ${metros.toFixed(1)} m`);
    return { ritmo, tela: `${tela.width}×${tela.height}`, cena: `${Math.round(tela.width * cena())}×${Math.round(tela.height * cena())}`, metros: +metros.toFixed(1), desenhos: n(1), triangulos: n(2), carros: n(14), pessoas: n(18), ...medidos, placa };
  }
  window.MEDIDA = { passa, wasm: () => e.memory.buffer.byteLength, versao, celular, compressao: compressor, placa: window.PLACA(), abertura: { quando: window.TEMPOS.quando, soma: window.TEMPOS.soma, mb: window.TEMPOS.mb } };
}
