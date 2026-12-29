/** Page script that simulates a GPU that takes `build` ms per program, one at a time, and has no KHR_parallel_shader_compile, like Firefox on Windows. With `stuck`, no fence placed after a program is ever reached. */
export const slowGpu = options => {
  const { build, stuck } = typeof options === 'number' ? { build: options, stuck: false } : options;
  const G = WebGL2RenderingContext.prototype, real = {}, due = new WeakMap(); let free = 0, flushed = 0, linked = false; const never = new WeakSet(); window.PROGRAMS = 0; window.STOPPED = 0;
  const change = (k, f) => { real[k] = G[k]; G[k] = f; }, stop = until => { const t = performance.now(); if (until <= t) return; while (performance.now() < until); STOPPED += until - t; };
  change('getExtension', function (n) { return n === 'KHR_parallel_shader_compile' ? null : real.getExtension.call(this, n); });
  change('linkProgram', function (p) { real.linkProgram.call(this, p); PROGRAMS++; linked = true; free = Math.max(free, performance.now()) + build; });
  // Any question about a program waits for the whole queue, and so does a second flush() while the first is still in it
  for (const k of ['getProgramParameter', 'getUniformLocation', 'getShaderParameter']) change(k, function (...a) { stop(free); return real[k].apply(this, a); });
  change('flush', function () { stop(flushed); flushed = free; real.flush.call(this); });
  change('fenceSync', function (...a) { const s = real.fenceSync.apply(this, a); due.set(s, free); if (stuck && linked) never.add(s); linked = false; return s; });
  change('getSyncParameter', function (s, n) { return never.has(s) || performance.now() < due.get(s) ? this.UNSIGNALED : real.getSyncParameter.call(this, s, n); });
};
