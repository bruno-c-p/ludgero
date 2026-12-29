import assert from 'node:assert/strict';
import test from 'node:test';
import { parse, preprocess, print, reachable, tokenize } from '../shaders/glsl.mjs';
import { toVulkan } from '../shaders/vulkan.mjs';

const live = source => preprocess(source).join(' ');
const VERTEX = '#version 300 es\nlayout(location=0) in vec4 aP;out vec2 vU;void main(){vU=aP.xy;gl_Position=aP;}';
const fragment = (body, globals = '') => `#version 300 es\nprecision highp float;${globals}in vec2 vU;out vec4 o;void main(){${body}}`;

test('macros with arguments, nested macros and undef', () => {
  assert.equal(live('#define A(x,y) x+y*B\n#define B 2.\nA(f(1,2),3)\n#undef B\nB'), 'f ( 1 , 2 ) + 3 * 2. B');
});
test('a macro body that spans two lines', () => assert.equal(live('#define A int a; \\\nint b;\nA'), 'int a ; int b ;'));
test('only one branch of #if/#elif/#else survives, also when nested in a dead one', () => {
  assert.equal(live('#define X 2\n#if X==1\na\n#elif defined(X)&&X>1\nb\n#else\nc\n#endif'), 'b');
  assert.equal(live('#ifdef NO\n#if 1\na\n#else\nb\n#endif\n#else\nc\n#endif'), 'c');
});
test('a macro call split over lines is one call', () => assert.equal(live('#define A(x) [x]\nA(1\n+2)'), '[ 1 + 2 ]'));
test('declarations keep type, size, start value, flat and location', () => {
  const [a, b, c, d] = parse(tokenize('layout(location=3) in highp vec4 aP;flat in float vT;float g=1.,h[2];'));
  assert.deepEqual([a.kind, a.type, a.name, a.location], ['in', 'vec4', 'aP', 3]);
  assert.equal(b.flat, true); assert.deepEqual(c.init, ['1.']); assert.deepEqual(d.size, ['2']);
});
test('unreached functions and globals are dropped', () => {
  assert.deepEqual(reachable(parse(tokenize('float a,b;float f(){return a;}float g(){return b;}void main(){f();}'))).map(d => d.name), ['a', 'f', 'main']);
});
test('tokens that would merge stay apart when printed', () => {
  for (const s of ['return x', 'a- -b', 'a+ +b', 'else if(x)']) assert.deepEqual(tokenize(print(tokenize(s))), tokenize(s));
});
test('a texture parameter becomes one function per texture, chosen by sampler type', () => {
  const r = toVulkan(VERTEX, fragment('o=f(uA,vU)+f(uB,vec3(vU,0.));', 'uniform sampler2D uA;uniform highp sampler2DArray uB;vec4 f(sampler2D t,vec2 u){return texture(t,u);}vec4 f(highp sampler2DArray t,vec3 u){return texture(t,u);}'));
  assert.match(r.fragment, /texture\(sampler2D\(uA_t,uA_s\),u\)/); assert.match(r.fragment, /texture\(sampler2DArray\(uB_t,uB_s\),u\)/);
  assert.deepEqual(r.interface.textures.map(t => [t.name, t.binding, t.dimension, t.sampled]), [['uA', 0, '2d', true], ['uB', 2, '2d-array', true]]);
});
test('the frame table has its own block and the others follow std140', () => {
  const r = toVulkan(VERTEX, fragment('o=uC[1]+uV[1]+vec4(uF)+uJ;', 'uniform vec4 uC[2];uniform float uF;uniform vec4 uV[2];uniform vec4 uJ;'));
  assert.deepEqual(r.interface.blocks.map(b => [b.binding, b.size, b.members.map(m => `${m.name}@${m.offset}`).join()]), [[0, 32, 'uC@0'], [1, 64, 'uF@0,uV@16,uJ@48']]);
});
test('a function that is called before its definition is moved up', () => {
  const { fragment: f } = toVulkan(VERTEX, fragment('o=g();}vec4 g(){return vec4(vU,0.,1.);', 'vec4 g();'));
  assert.ok(f.indexOf('vec4 g(){') < f.indexOf('game_main'));
});
test('what the game does not use is refused, not mistranslated', () => {
  assert.throws(() => toVulkan(VERTEX, fragment('o=vec4(gl_PointCoord,0.,1.);')), /unsupported gl_PointCoord/);
  assert.throws(() => toVulkan(VERTEX, fragment('o=s.v;', 'struct S{vec4 v;};')), /unsupported struct/);
});
test('attributes of one or two numbers can carry 32-bit integers in halves', () => {
  const { vertex } = toVulkan('#version 300 es\nlayout(location=0) in vec4 aP;layout(location=3) in vec2 aA;out vec2 vU;void main(){vU=aA;gl_Position=aP;}', fragment('o=vec4(vU,0.,1.);'));
  assert.match(vertex, /location=3\) in vec4 in_aA;/); assert.match(vertex, /if\(RANGE_3<0\.0\)aA=vec2\(from_halves\(in_aA\.xy\),from_halves\(in_aA\.zw\)\)/);
  assert.match(vertex, /location=0\) in vec4 in_aP;/); assert.doesNotMatch(vertex, /RANGE_0<0/); assert.equal(vertex.split('float from_halves').length, 2);
  const back = v => { const [lo, hi] = [v & 65535, v >>> 16].map(h => Math.floor(Math.fround(h / 65535) * 65535 + .5)); return Math.fround((hi >= 32768 ? hi - 65536 : hi) * 65536 + lo); };
  for (const v of [0, 1, -1, 65535, 65536, -65536, 1234567, -7654321, 2 ** 31 - 1, -(2 ** 31)]) assert.equal(back(v), Math.fround(v));
});
