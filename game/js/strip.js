/** The `.cartas` strips inside `box` scroll by themselves with a finger; with the mouse, only with this. Dragging does not click. Returns a function that lets go of a strip mid-drag. */
export function dragStrips(box) {
  let pull = null, dragged = false;
  const stripOf = v => { const f = v.target.closest('.cartas'); return f && f.scrollWidth > f.clientWidth ? f : null; };
  const glide = p => { let x = p.strip.scrollLeft, last = 0; const step = t => { if (pull !== p) return; const dt = last ? t - last : 0; last = t; p.strip.scrollLeft = x += p.speed * dt; p.speed *= Math.exp(-dt / 120); if (Math.abs(p.speed) > .02) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  box.addEventListener('pointerdown', v => { if (v.pointerType !== 'mouse') return; pull = null; const strip = v.button ? null : stripOf(v), x = TELA.x(v); if (strip) pull = { strip, x, from: x, scrolled: strip.scrollLeft, t: v.timeStamp, speed: 0, held: true }; });
  box.addEventListener('pointermove', v => {
    const p = pull; if (!p?.held || v.pointerType !== 'mouse') return; if (!v.buttons) { pull = null; return; }
    const x = TELA.x(v), dt = v.timeStamp - p.t; if (!dragged) { if (Math.abs(x - p.from) < 6) return; dragged = true; p.strip.setPointerCapture(v.pointerId); }
    p.strip.scrollLeft = p.scrolled + p.from - x; if (dt > 0) { p.speed = p.speed * .4 + (p.x - x) / dt * .6; p.x = x; p.t = v.timeStamp; }
  });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, v => { const p = pull; if (!p?.held || v.pointerType !== 'mouse') return; p.held = false; if (dragged && v.timeStamp - p.t < 60) glide(p); setTimeout(() => dragged = false); });
  box.addEventListener('click', v => { if (dragged) { v.preventDefault(); v.stopPropagation(); } }, true);
  // over a strip the wheel does not zoom the camera; at its end, the panel gets the rest
  box.addEventListener('wheel', v => { const strip = stripOf(v); if (!strip) return; v.stopPropagation(); if (Math.abs(v.deltaX) >= Math.abs(v.deltaY)) return; const x = strip.scrollLeft; strip.scrollLeft += v.deltaY * (v.deltaMode ? 30 : 1); if (strip.scrollLeft !== x) v.preventDefault(); }, { passive: false });
  return () => { pull = null; dragged = false; };
}
