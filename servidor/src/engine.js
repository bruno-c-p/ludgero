import code from '#code';

const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { ignoreBOM: true });

export class Engine {
  constructor(host) {
    this.room = 0; this.at = 0; this.answer = ''; this.found = new Uint8Array(0); this.said = new Map();
    const env = {
      host_send: (slot, at, size) => host.send(slot, this.sent(at, size)), host_close: (slot, code, at, size) => host.close(slot, code, this.text(at, size)), host_keep: (slot, at, size) => host.keep(slot, this.text(at, size)), host_heard: slot => host.heard(slot),
      host_run: (at, size, from, length) => host.run(this.text(at, size), JSON.parse(this.text(from, length))),
      host_rows: (at, size, from, length) => { this.found = encoder.encode(JSON.stringify(host.rows(this.text(at, size), JSON.parse(this.text(from, length))))); return this.found.length; },
      host_take: at => { this.bytes.set(this.found, at >>> 0); }, host_reply: (at, size) => { this.answer = this.text(at, size); },
      host_list: (at, size) => host.list(JSON.parse(this.text(at, size))), host_alarm: (at, unlessSet) => host.alarm(at, !!unlessSet), host_timer: wait => host.timer(wait),
    };
    this.wasm = Object(new WebAssembly.Instance(code, { env }).exports); this.view = new Uint8Array(this.wasm.memory.buffer); this.wasm.__wasm_call_ctors?.();
  }

  get bytes() { if (this.view.buffer !== this.wasm.memory.buffer) this.view = new Uint8Array(this.wasm.memory.buffer); return this.view; }

  text(at, size) { at >>>= 0; return decoder.decode(this.bytes.subarray(at, at + size)); }
  sent(at, size) { const key = at * 0x400000 + size; let text = this.said.get(key); if (text === undefined) this.said.set(key, text = this.text(at, size)); return text; }

  write(text) {
    const most = text.length * 3; if (most > this.room) { if (this.room) this.wasm.blood_free(this.at, this.room); this.room = Math.max(4096, most); this.at = this.wasm.blood_alloc(this.room, 16) >>> 0; }
    return encoder.encodeInto(text, this.bytes.subarray(this.at, this.at + this.room)).written;
  }

  call(name, ...values) { this.said.clear(); return this.wasm[name](...values); }
  pass(name, text, before = [], after = []) { const size = this.write(text); return this.call(name, ...before, this.at, size, ...after); }
  asked(act) { this.answer = 'null'; act(); return JSON.parse(this.answer); }
  ask(name, question, before, after) { return this.asked(() => this.pass(name, JSON.stringify(question), before, after)); }
}

export class Restarting {
  constructor(host, opening) { this.open = () => { const engine = new Engine(host); return { engine, own: opening ? [engine.call(opening)] : [] }; }; this.now = this.open(); }
  use(act) { try { return act(this.now.engine, this.now.own); } catch (x) { this.now = this.open(); throw x; } }
  pass(name, text) { return this.use(engine => engine.pass(name, text)); }
  ask(name, question, ...after) { return this.use((engine, own) => engine.ask(name, question, own, after)); }
  call(name, ...values) { return this.use((engine, own) => engine.call(name, ...own, ...values)); }
}
