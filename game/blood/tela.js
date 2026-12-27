// O jogo é deitado. Com o celular em pé, a página inteira é desenhada girada, sem pedir para virar; quando o aparelho vira de verdade, o giro sai.
// Roda antes de tudo (sem módulo) para a capa já nascer no lugar. TELA dá as medidas e os pontos do dedo como o jogo os vê.
{
  const raiz = document.documentElement, dedo = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('toque'); let gira = false, W = innerWidth, H = innerHeight;
  // Aberto pela Tela de Início, o iPhone desconta a barra de cima de innerHeight e das alturas de 100%, e sobra uma faixa preta embaixo. Lá o jogo ocupa sempre o aparelho inteiro,
  // então vale o tamanho da tela, que no iPhone é dado sempre em pé
  const app = !!navigator.standalone, iphone = /iPhone|iPod/.test(navigator.userAgent), a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height);
  const mede = () => {
    const pe = innerHeight > innerWidth; [W, H] = app && iphone ? pe ? [a, b] : [b, a] : [innerWidth, innerHeight]; gira = dedo && pe;
    raiz.classList.toggle('deitado', gira); raiz.classList.toggle('app', app && iphone); for (const [k, v] of [['--larga', gira ? H : W], ['--alta', gira ? W : H], ['--janela-l', W], ['--janela-a', H]]) raiz.style.setProperty(k, v + 'px'); if (numeros) numeros.textContent = TELA.numeros();
  };
  let numeros = null; // toca na versão, no canto da capa, para ver as medidas que o aparelho deu
  window.TELA = {
    get w() { return gira ? H : W; }, get h() { return gira ? W : H; },
    x: t => gira ? t.clientY : t.clientX, y: t => gira ? W - t.clientX : t.clientY,
    /** Onde um elemento está, na tela do jogo. */
    caixa(el) { const r = el.getBoundingClientRect(); return gira ? { left: r.top, top: W - r.right, bottom: W - r.left, width: r.height, height: r.width } : r; },
    /** Tela cheia onde o navegador deixa, a partir de um toque. No iPhone só existe com o jogo na Tela de Início. */
    async cheia() { if (!dedo || document.fullscreenElement || !raiz.requestFullscreen) return; try { await raiz.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* fica na janela */ } },
    numeros() {
      const p = document.createElement('div'); p.style.cssText = 'position:absolute;visibility:hidden;width:0'; raiz.append(p); const alto = v => { p.style.height = v; return Math.round(p.getBoundingClientRect().height); }, u = ['100vh', '100lvh', '100svh', '100dvh', 'env(safe-area-inset-top)', 'env(safe-area-inset-right)', 'env(safe-area-inset-bottom)', 'env(safe-area-inset-left)'].map(alto); p.remove();
      return `jogo ${TELA.w}×${TELA.h}${gira ? ' girado' : ''} · janela ${innerWidth}×${innerHeight} · tela ${screen.width}×${screen.height} · vh ${u.slice(0, 4).join('/')} · cantos ${u.slice(4).join('/')} · ${app ? 'Tela de Início' : 'navegador'}${window.PLACA ? ' · ' + window.PLACA() : ''}${window.RENDEU ? ' · ' + window.RENDEU() : ''}`;
    },
  };
  mede(); let espera = []; const remede = () => { mede(); espera.forEach(clearTimeout); espera = [100, 400, 1200].map(t => setTimeout(mede, t)); }; // o iPhone avisa do giro antes de ter as medidas novas
  for (const n of ['resize', 'orientationchange', 'pageshow', 'focus']) addEventListener(n, remede); visualViewport?.addEventListener('resize', remede); document.addEventListener('visibilitychange', remede);
  addEventListener('click', v => { if (v.target.id !== 'ver') return; if (numeros) { numeros.remove(); numeros = null; return; } numeros = document.createElement('div'); numeros.id = 'numeros'; document.body.append(numeros); mede(); });
  if (iphone && !app) raiz.classList.add('com-barra');
}
