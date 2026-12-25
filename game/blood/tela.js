// O jogo é deitado. Com o celular em pé, a página inteira é desenhada girada, sem pedir para virar; quando o aparelho vira de verdade, o giro sai.
// Roda antes de tudo (sem módulo) para a capa já nascer no lugar. TELA dá as medidas e os pontos do dedo como o jogo os vê.
{
  const raiz = document.documentElement, dedo = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('toque'); let gira = false;
  const mede = () => { gira = dedo && innerHeight > innerWidth; raiz.classList.toggle('deitado', gira); raiz.style.setProperty('--larga', innerHeight + 'px'); raiz.style.setProperty('--alta', innerWidth + 'px'); };
  window.TELA = {
    get w() { return gira ? innerHeight : innerWidth; }, get h() { return gira ? innerWidth : innerHeight; },
    x: t => gira ? t.clientY : t.clientX, y: t => gira ? innerWidth - t.clientX : t.clientY,
    /** Onde um elemento está, na tela do jogo. */
    caixa(el) { const r = el.getBoundingClientRect(); return gira ? { left: r.top, top: innerWidth - r.right, bottom: innerWidth - r.left, width: r.height, height: r.width } : r; },
    /** Tela cheia onde o navegador deixa, a partir de um toque. No iPhone só existe com o jogo na Tela de Início. */
    async cheia() { if (!dedo || document.fullscreenElement || !raiz.requestFullscreen) return; try { await raiz.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* fica na janela */ } },
  };
  mede(); addEventListener('resize', mede);
  if (/iPhone/.test(navigator.userAgent) && !navigator.standalone) raiz.classList.add('com-barra');
}
