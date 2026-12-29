// Rewrites one WebGL 2 program (GLSL ES 3.00) as the Vulkan-style GLSL 4.50 that naga reads, and describes its interface.
//
// Conventions the WebGPU backend has to follow:
// - group 0: binding 0 is the frame table (uC), binding 1 the other uniforms, both std140 and visible to both stages.
// - group 1: texture i at binding 2i, its sampler at 2i+1.
// - Y is flipped in the vertex stage, so row 0 of every render target is the bottom one, as in WebGL. gl_FragCoord, dFdy and
//   texture reads then match. Winding flips too: GL's CCW is WebGPU's "cw". The canvas needs one flipped copy at the end.
// - constant 0 (HALF_Z) is 1 when the draw uses GL's -1..1 depth.
// - constant 1 + location is the integer range (255, 32767...) of an attribute that WebGL read as a plain integer. WebGPU cannot
//   turn integers into floats when it fetches them, so they come in normalized and are scaled back here. 0 leaves it alone.
//   -1 is for 32-bit integers, which have no normalized format: each comes in as two unorm16 halves, low half first. That is why
//   attributes of one or two numbers are declared as vec4.
import { closing, parse, preprocess, print, reachable, splitCommas } from './glsl.mjs';

const SAMPLER = /^(u?)sampler(2D|2DArray)(Shadow)?$/;
const SIZES = { int: 4, float: 4, vec2: 8, vec3: 12, vec4: 16, ivec4: 16, mat4: 64 }, ALIGN = { int: 4, float: 4, vec2: 8, vec3: 16, vec4: 16, ivec4: 16, mat4: 16 };
const READS = new Set(['texture', 'textureLod', 'textureGrad']), FETCHES = new Set(['texelFetch', 'textureSize']);
const FRAME_TABLE = 'uC';
const up = (v, a) => Math.ceil(v / a) * a, isSampler = type => SAMPLER.test(type);
const constant = size => { const v = Number(Function(`return (${size.join(' ')});`)()); if (!Number.isInteger(v)) throw new Error(`array size ${size.join('')}`); return v; };

/** naga has no combined samplers as parameters: each function that takes one gets a copy per texture it is called with. */
function specialize(declarations) {
  const textures = new Map(declarations.filter(d => d.kind === 'uniform' && isSampler(d.type)).map(d => [d.name, d.type]));
  const generic = new Map(), made = new Map(), out = [];
  for (const d of declarations) if (d.kind === 'function' && d.params.some(p => isSampler(p.type))) generic.set(d.name, [...generic.get(d.name) || [], d]);
  if (!generic.size) return declarations;
  const rewrite = (body, bound) => {
    const r = [];
    for (let i = 0; i < body.length; i++) {
      if (body[i - 1] !== '.' && bound.has(body[i])) { r.push(bound.get(body[i])); continue; }
      const options = body[i + 1] === '(' && generic.get(body[i]);
      if (!options) { r.push(body[i]); continue; }
      const end = closing(body, i + 1), args = splitCommas(body.slice(i + 2, end)).map(a => rewrite(a, bound));
      const f = options.find(o => o.params.length === args.length && o.params.every((p, k) => (isSampler(p.type) ? p.type : undefined) === (args[k].length === 1 ? textures.get(args[k][0]) : undefined)));
      if (!f) throw new Error(`no version of ${body[i]} takes these samplers`);
      const chosen = f.params.map((p, k) => isSampler(p.type) ? args[k][0] : null), name = [f.name + options.indexOf(f), ...chosen.filter(Boolean)].join('_x_');
      if (!made.has(name)) {
        made.set(name, null);
        const inner = rewrite(f.body, new Map(f.params.map((p, k) => [p.name, chosen[k]]).filter(([, v]) => v)));
        out.push({ ...f, name, params: f.params.filter(p => !isSampler(p.type)), body: inner });
      }
      r.push(name, '(', ...args.filter((_, k) => !chosen[k]).flatMap((a, k) => k ? [',', ...a] : a), ')');
      i = end;
    }
    return r;
  };
  for (const d of declarations) {
    if (d.kind !== 'function') out.push(d);
    else if (!d.params.some(p => isSampler(p.type))) { const body = rewrite(d.body, new Map()); out.push({ ...d, body }); }
  }
  return out;
}

/** "float a[4], b[4];" inside a function: naga gives b the type of a as an array of arrays. One declaration per name avoids it. */
function splitLocalArrays(body) {
  const r = [];
  for (let i = 0; i < body.length; i++) {
    const starts = SIZES[body[i]] && ';{}'.includes(body[i - 1] ?? ';') && /^\w/.test(body[i + 1] || '') && body[i + 2] === '[';
    if (!starts) { r.push(body[i]); continue; }
    let end = i; for (let depth = 0; body[end] !== ';' || depth; end++) { if ('([{'.includes(body[end])) depth++; else if (')]}'.includes(body[end])) depth--; }
    for (const d of splitCommas(body.slice(i + 1, end))) r.push(body[i], ...d, ';');
    i = end;
  }
  return r;
}

/** naga wants each function defined before its first call. GLSL has no recursion, so there is always such an order. */
function calleesFirst(functions) {
  const done = new Set();
  const visit = f => { if (done.has(f)) return; done.add(f); for (const g of functions) if (g !== f && f.body.includes(g.name)) visit(g); order.push(f); }, order = [];
  functions.forEach(visit);
  return order;
}

// a 32-bit integer from its two halves, rounded once, as the GL conversion to float is
const INTEGER = 'float from_halves(vec2 h){h=floor(h*65535.0+0.5);return (h.y>=32768.0?h.y-65536.0:h.y)*65536.0+h.x;}';
const HALVES = { float: ['.x', v => `from_halves(${v}.xy)`], vec2: ['.xy', v => `vec2(from_halves(${v}.xy),from_halves(${v}.zw))`] };

const BUILTIN = { gl_VertexID: ['int', '(', 'gl_VertexIndex', ')'], gl_InstanceID: ['int', '(', 'gl_InstanceIndex', ')'] };
const BIAS = 'sample_bias_'; // naga's GLSL reader has no bias on array textures; wgsl() turns these stubs into textureSampleBias

function rewriteBody(body, textures, vertex, stubs) {
  const r = [];
  for (let i = 0; i < body.length; i++) {
    const name = body[i];
    if (body[i - 1] === '.') { r.push(name); continue; }
    if ((READS.has(name) || FETCHES.has(name)) && body[i + 1] === '(') {
      const t = textures.get(body[i + 2]);
      if (!t) throw new Error(`${name} on something that is not a texture uniform: ${body[i + 2]}`);
      const end = closing(body, i + 1), args = splitCommas(body.slice(i + 2, end)).slice(1).map(a => rewriteBody(a, textures, vertex, stubs));
      const [, sign, shape, shadow = ''] = SAMPLER.exec(t.type), read = READS.has(name), split = [`${sign}sampler${shape}${shadow}`, '(', `${t.name}_t`, ',', `${t.name}_s`, ')'];
      if (read) t.sampled = true;
      if (name === 'texture' && args.length === 2 && !vertex) { const stub = BIAS + t.name; stubs.set(stub, t); r.push(stub, '(', ...args[0], ',', ...args[1], ')'); }
      else {
        if (name === 'texture' && vertex) args.splice(1, 1, ['0.0']); // no derivatives in the vertex stage: WebGL reads the first level
        r.push(name === 'texture' && vertex ? 'textureLod' : name, '(', ...split, ...args.flatMap(a => [',', ...a]), ')');
      }
      i = end; continue;
    }
    if (textures.has(name)) throw new Error(`texture ${name} used outside a texture call`);
    if (/^gl_/.test(name) && !BUILTIN[name] && !['gl_Position', 'gl_FragCoord', 'gl_FrontFacing', 'gl_FragDepth'].includes(name)) throw new Error(`unsupported ${name}`);
    r.push(...BUILTIN[name] || [name]);
  }
  return r;
}

function describeBlock(name, uniforms) {
  let offset = 0;
  const members = uniforms.map(u => {
    const count = u.size ? constant(u.size) : 0;
    if (!SIZES[u.type] || count && SIZES[u.type] < 16) throw new Error(`uniform ${u.type}${count ? '[]' : ''} ${u.name}`);
    const at = up(offset, ALIGN[u.type]); offset = at + SIZES[u.type] * (count || 1);
    return { name: u.name, type: u.type, count, offset: at };
  });
  return { name, size: up(offset, 16), members };
}

/** Returns { vertex, fragment, interface } for one linked program. */
export function toVulkan(vertexSource, fragmentSource) {
  const fragment = specialize(reachable(parse(preprocess(fragmentSource)))), wanted = new Set(fragment.filter(d => d.kind === 'in').map(d => d.name));
  const allVertex = parse(preprocess(vertexSource)), vertex = specialize(reachable(allVertex, allVertex.filter(d => d.kind === 'out' && wanted.has(d.name)).map(d => d.name)));
  const uniforms = new Map(), textures = new Map(), varyings = new Map();
  for (const [stage, list] of [['vertex', vertex], ['fragment', fragment]]) for (const d of list) if (d.kind === 'uniform') {
    const group = isSampler(d.type) ? textures : uniforms, old = group.get(d.name);
    if (old && (old.type !== d.type || String(old.size) !== String(d.size))) throw new Error(`uniform ${d.name} differs between stages`);
    group.set(d.name, { ...old || d, [stage]: true });
  }
  if ([...textures.values()].some(t => t.size)) throw new Error('array of samplers');
  for (const d of fragment) if (d.kind === 'in') {
    if (d.size || !SIZES[d.type] || d.type === 'mat4') throw new Error(`varying ${d.type} ${d.name}`);
    if (!vertex.some(v => v.kind === 'out' && v.name === d.name && v.type === d.type)) throw new Error(`varying ${d.name} has no matching output`);
    varyings.set(d.name, varyings.size);
  }
  const attributes = vertex.filter(d => d.kind === 'in').map(d => { if (d.location === null) throw new Error(`attribute ${d.name} has no location`); return { name: d.name, location: d.location, type: d.type }; });
  const table = [...uniforms.values()].filter(u => u.name === FRAME_TABLE), rest = [...uniforms.values()].filter(u => u.name !== FRAME_TABLE);
  const blocks = [table, rest].map((l, i) => l.length ? { binding: i, ...describeBlock(['FrameTable', 'Uniforms'][i], l) } : null).filter(Boolean);
  const order = [...textures.values()], outputs = fragment.filter(d => d.kind === 'out').map(d => ({ name: d.name, location: d.location ?? 0, type: d.type }));

  const stage = (list, isVertex) => {
    const out = ['#version 450'], stubs = new Map(), own = new Set(list.filter(d => d.kind === 'uniform').map(d => d.name)), body = b => rewriteBody(splitLocalArrays(b), textures, isVertex, stubs);
    const text = d => `${d.type} ${d.name}${d.size ? `[${print(d.size)}]` : ''}`;
    if (isVertex) out.push('layout(constant_id=0) const float HALF_Z=0.0;');
    for (const b of blocks) if (b.members.some(m => own.has(m.name))) out.push(`layout(std140,set=0,binding=${b.binding}) uniform ${b.name}{${b.members.map(m => `${m.type} ${m.name}${m.count ? `[${m.count}]` : ''};`).join('')}};`);
    order.forEach((t, i) => { if (!own.has(t.name)) return; const [, sign, shape, shadow = ''] = SAMPLER.exec(t.type); out.push(`layout(set=1,binding=${i * 2}) uniform ${sign}texture${shape} ${t.name}_t;`, `layout(set=1,binding=${i * 2 + 1}) uniform sampler${shadow} ${t.name}_s;`); });
    const before = [], after = [];
    for (const d of list) {
      if (d.kind === 'in' && isVertex) {
        const wide = HALVES[d.type];
        out.push(`layout(constant_id=${d.location + 1}) const float RANGE_${d.location}=0.0;`, `layout(location=${d.location}) in ${wide ? 'vec4' : d.type} in_${d.name};`, `${text(d)};`);
        const range = `RANGE_${d.location}`, value = `in_${d.name}${wide ? wide[0] : ''}`;
        before.push(`${wide ? `if(${range}<0.0)${d.name}=${wide[1](`in_${d.name}`)};else ` : ''}${d.name}=${range}>0.0?floor(${value}*${range}+0.5):${value};`);
        if (wide) out.push(INTEGER);
      } else if (d.kind === 'in' || d.kind === 'out' && isVertex) {
        const at = varyings.get(d.name), flat = fragment.find(v => v.kind === 'in' && v.name === d.name)?.flat || d.type === 'int';
        out.push(at === undefined ? `${text(d)};` : `layout(location=${at}) ${flat ? 'flat ' : ''}${d.kind} ${text(d)};`);
      } else if (d.kind === 'out') out.push(`layout(location=${d.location ?? 0}) out ${text(d)};`);
      else if (d.kind === 'const' || d.kind === 'global') out.push(`${d.kind === 'const' ? 'const ' : ''}${text(d)}${d.init ? '=' + print(body(d.init)) : ''};`);
    }
    const functions = [];
    for (const d of calleesFirst(list.filter(d => d.kind === 'function'))) functions.push(`${d.type} ${d.name === 'main' ? 'game_main' : d.name}(${d.params.map(p => `${p.mode} ${text(p)}`).join(',')})${print(body(d.body))}`);
    for (const [name, t] of stubs) out.push(`vec4 ${name}(${/Array/.test(t.type) ? 'vec3' : 'vec2'} u,float b){return vec4(u.x,b,u.y,0.0);}`);
    if (isVertex) after.push('gl_Position.y=-gl_Position.y;', 'if(HALF_Z>0.5)gl_Position.z=(gl_Position.z+gl_Position.w)*0.5;');
    if (out.includes(INTEGER)) out.splice(1, out.length, INTEGER, ...out.slice(1).filter(l => l !== INTEGER));
    out.push(...functions, `void main(){${before.join('')}game_main();${after.join('')}}`);
    return out.join('\n');
  };
  const result = { vertex: stage(vertex, true), fragment: stage(fragment, false) };
  return { ...result, interface: { attributes, blocks, outputs, varyings: varyings.size, textures: order.map((t, i) => { const [, sign, shape, shadow] = SAMPLER.exec(t.type); return { name: t.name, binding: i * 2, dimension: shape === '2D' ? '2d' : '2d-array', sample: shadow ? 'depth' : sign ? 'uint' : 'float', sampled: !!t.sampled, vertex: !!t.vertex, fragment: !!t.fragment }; }) } };
}

/** Finishes naga's WGSL: bias stubs become real calls, and constant tables are read in place instead of being copied per pixel. */
export function finishWgsl(code) {
  const layered = new Set([...code.matchAll(/var (\w+)_t: texture_2d_array/g)].map(m => m[1]));
  let text = code.replace(new RegExp(`fn ${BIAS}(\\w+)\\((\\w+): (vec[23]<f32>|vec[23]f), (\\w+): f32\\) -> (\\S+) \\{[^]*?\\n\\}`, 'g'), (_, tex, u, type, b, out) =>
    `fn ${BIAS}${tex}(${u}: ${type}, ${b}: f32) -> ${out} {\n    return textureSampleBias(${tex}_t, ${tex}_s, ${layered.has(tex) ? `${u}.xy, i32(floor(${u}.z + 0.5))` : u}, ${b});\n}`);
  const copies = [...text.matchAll(/^\s*var (\w+): array<.*> = (\w+);\n/gm)].filter(([, , c]) => new RegExp(`^const ${c}\\b`, 'm').test(text));
  for (const [line, local, table] of copies) if (!new RegExp(`\\b${local}(\\[[^\\]]*\\])* = `).test(text.replace(line, ''))) text = text.replace(line, '').replace(new RegExp(`\\b${local}\\b`, 'g'), table);
  return 'diagnostic(off, derivative_uniformity);\n' + text;
}
