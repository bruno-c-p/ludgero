const scope = Object(globalThis), LENGTH = 2, SIDES = 3, RATE = 4, NAME = 64, BLOCK = 4096;

export function openCopy(program) {
  const env = Object.fromEntries(WebAssembly.Module.imports(program).map(({ name }) => [name, () => 0]));
  const e = Object(new WebAssembly.Instance(program, { env }).exports); e.__wasm_call_ctors?.(); return e;
}

function take(e, clip, packed) {
  const n = e.jogo_sound_number(clip, LENGTH), at = e.blood_alloc(n * 4, 16) >>> 0, sides = [];
  for (let side = 0; side < e.jogo_sound_number(clip, SIDES); side++) {
    if (packed) { e.jogo_sound_pack(clip, side, at, n); sides.push(new Int16Array(e.memory.buffer, at, n).slice()); }
    else { e.jogo_sound_copy(clip, side, at, n); sides.push(new Float32Array(e.memory.buffer, at, n).slice()); }
  }
  const sr = e.jogo_sound_number(clip, RATE); e.blood_free(at, n * 4); e.jogo_sound_drop(clip); return { d: sides[0], d2: sides[1], sr };
}

function nameOf(e, i) {
  const at = e.blood_alloc(NAME, 16) >>> 0, n = e.jogo_sound_name(i, at, NAME), name = String.fromCharCode(...new Uint8Array(e.memory.buffer, at, n)); e.blood_free(at, NAME); return name;
}

export function* makeSounds({ program, lean, rooms, style }) {
  const e = openCopy(program);
  if (style) yield take(e, e.jogo_sound_music(style), false);
  else if (rooms) for (const [church, n] of ['ir_rua', 'ir_igreja'].entries()) yield { n, ...take(e, e.jogo_sound_room(church, rooms, lean ? 1 : 0), false) };
  else for (let i = 0; i < e.jogo_sound_count(); i++) yield { n: nameOf(e, i), ...take(e, e.jogo_sound_make(i), lean) };
}

if (typeof scope.registerProcessor === 'function') {
  let e = null, at = 0;
  const open = program => { if (!e) { e = openCopy(program); at = e.blood_alloc(BLOCK * 4, 16) >>> 0; } };
  const lend = (numbers, use) => { const p = e.blood_alloc(numbers.length * 8, 16) >>> 0; new Float64Array(e.memory.buffer, p, numbers.length).set(numbers); const r = use(p, numbers.length); e.blood_free(p, numbers.length * 8); return r; };
  const relay = out => { out.set(new Float32Array(e.memory.buffer, at, out.length)); return true; };
  const param = (name, defaultValue = 0) => ({ name, defaultValue, automationRate: 'k-rate' });
  scope.registerProcessor('motor', class extends scope.AudioWorkletProcessor {
    static get parameterDescriptors() { return [param('rpm'), param('carga'), param('arr'), param('fogo', 1)]; }
    constructor({ processorOptions: { program, numbers, seed } }) {
      super(); open(program); this.engine = lend(numbers, (p, n) => e.jogo_engine_new(scope.sampleRate, seed, p, n));
      this.port.onmessage = ({ data }) => lend(data.numbers, (p, n) => e.jogo_engine_become(this.engine, scope.sampleRate, seed, p, n));
    }
    process(_, [[out]], { rpm, carga, arr, fogo }) { e.jogo_engine_render(this.engine, rpm[0], carga[0], arr[0], fogo[0], at, out.length); return relay(out); }
  });
  scope.registerProcessor('catraca', class extends scope.AudioWorkletProcessor {
    static get parameterDescriptors() { return [param('vel'), param('pedal')]; }
    constructor({ processorOptions: { program } }) { super(); open(program); this.ratchet = e.jogo_ratchet_new(scope.sampleRate); }
    process(_, [[out]], { vel, pedal }) { e.jogo_ratchet_render(this.ratchet, vel[0], pedal[0], at, out.length); return relay(out); }
  });
} else if (typeof scope.WorkerGlobalScope === 'function') scope.onmessage = ({ data }) => {
  for (const m of makeSounds(data)) scope.postMessage(m, m.d2 ? [m.d.buffer, m.d2.buffer] : [m.d.buffer]); scope.postMessage({ fim: 1 });
};
