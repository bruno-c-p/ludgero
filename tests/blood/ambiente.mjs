// Confere os nomes de navegador, sistema e placa da telemetria, e que o servidor aceita tudo o que a página diz. Não abre navegador: node --test tests/blood/ambiente.mjs
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { detectEnvironment } from '../../game/blood/ambiente.js'; import { ambienteValido } from '../../servidor/src/ambiente.js';

const diz = (userAgent, renderer, mais = {}) => { Object.defineProperty(globalThis, 'navigator', { value: { userAgent, maxTouchPoints: 0, ...mais }, configurable: true }); const a = detectEnvironment(renderer); assert.equal(ambienteValido(a), true, JSON.stringify(a)); return a; };
const WEBKIT = 'AppleWebKit/537.36 (KHTML, like Gecko)', IOS = 'AppleWebKit/605.1.15 (KHTML, like Gecko)', WIN = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${WEBKIT} Chrome/140.0.0.0 Safari/537.36`, ANDROID = 'Mozilla/5.0 (Linux; Android 10; K)', IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X)', MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';

test('navegador e sistema', () => {
  for (const [navegador, sistema, ua, mais] of [
    ['chrome', 'windows', WIN],
    ['edge', 'windows', WIN + ' Edg/140.0.0.0'],
    ['opera', 'windows', WIN + ' OPR/124.0.0.0'],
    ['firefox', 'windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0'],
    ['firefox', 'linux', 'Mozilla/5.0 (X11; Linux x86_64; rv:143.0) Gecko/20100101 Firefox/143.0'],
    ['chrome', 'chromeos', `Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) ${WEBKIT} Chrome/140.0.0.0 Safari/537.36`],
    ['chrome', 'macos', `${MAC} ${WEBKIT} Chrome/140.0.0.0 Safari/537.36`],
    ['safari', 'macos', `${MAC} ${IOS} Version/18.6 Safari/605.1.15`],
    ['safari', 'ios', `${MAC} ${IOS} Version/18.6 Safari/605.1.15`, { maxTouchPoints: 5 }],
    ['safari', 'ios', `${IPHONE} ${IOS} Version/18.6 Mobile/15E148 Safari/604.1`, { maxTouchPoints: 5, standalone: false }],
    ['safari', 'ios', `${IPHONE} ${IOS} Mobile/15E148`, { maxTouchPoints: 5, standalone: true }],
    ['chrome', 'ios', `${IPHONE} ${IOS} CriOS/140.0.7339.101 Mobile/15E148 Safari/604.1`],
    ['firefox', 'ios', `${IPHONE} ${IOS} FxiOS/143.0 Mobile/15E148 Safari/605.1.15`],
    ['edge', 'ios', `${IPHONE} ${IOS} Version/18.0 EdgiOS/140.0.0.0 Mobile/15E148 Safari/604.1`],
    ['embutido', 'ios', `${IPHONE} ${IOS} Mobile/15E148 Instagram 397.0.0.0 (iPhone14,5; iOS 18_6; pt_BR)`],
    ['chrome', 'android', `${ANDROID} ${WEBKIT} Chrome/140.0.0.0 Mobile Safari/537.36`],
    ['samsung', 'android', `${ANDROID} ${WEBKIT} SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36`],
    ['edge', 'android', `${ANDROID} ${WEBKIT} Chrome/140.0.0.0 Mobile Safari/537.36 EdgA/140.0.0.0`],
    ['embutido', 'android', `Mozilla/5.0 (Linux; Android 15; SM-S921B Build/AP3A; wv) ${WEBKIT} Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36`],
    ['outro', 'android', `${ANDROID} ${WEBKIT} Version/4.0 Chrome/123.0.0.0 Mobile Safari/537.36 XiaoMi/MiuiBrowser/14.30`],
    ['outro', 'outro', 'fulano@exemplo.test'],
    ['outro', 'outro', ''],
  ]) assert.deepEqual(diz(ua, undefined, mais), { navegador, sistema, gpu: 'outro' }, ua);
});

test('família da placa, sem o modelo', () => {
  for (const [gpu, renderer] of [
    ['apple', 'Apple GPU'],
    ['apple', 'ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro, Unspecified Version)'],
    ['amd', 'ANGLE (Apple, ANGLE Metal Renderer: AMD Radeon Pro 5500M, Unspecified Version)'],
    ['amd', 'Radeon R9 200 Series, or similar'],
    ['nvidia', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 (0x00002786) Direct3D11 vs_5_0 ps_5_0, D3D11)'],
    ['intel', 'ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)'],
    ['adreno', 'Adreno (TM) 740'],
    ['adreno', 'ANGLE (Qualcomm, Adreno (TM) 650, OpenGL ES 3.2)'],
    ['mali', 'Mali-G78'],
    ['powervr', 'PowerVR Rogue GE8320'],
    ['xclipse', 'ANGLE (Samsung Electronics Co., Ltd., Samsung Xclipse 940, OpenGL ES 3.2)'],
    ['software', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)'],
    ['software', 'ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)'],
    ['software', 'llvmpipe (LLVM 15.0.7, 256 bits)'],
    ['outro', 'WebKit WebGL'], ['outro', '?'], ['outro', ''], ['outro', undefined], ['outro', null],
  ]) assert.deepEqual(diz(WIN, renderer), { navegador: 'chrome', sistema: 'windows', gpu }, renderer);
});

test('o servidor aceita campo ausente e recusa o que não está na lista', () => {
  for (const d of [{}, { gpu: 'mali' }, { navegador: 'chrome', sistema: 'android' }, { tipo: 'js', navegador: 'outro', sistema: 'outro', gpu: 'outro' }]) assert.equal(ambienteValido(d), true, JSON.stringify(d));
  for (const k of ['navegador', 'sistema', 'gpu']) for (const v of [null, '', 0, true, [], ['outro'], {}, 'Outro', 'outro ', 'constructor', WIN, 'Adreno (TM) 740']) assert.equal(ambienteValido({ navegador: 'outro', sistema: 'outro', gpu: 'outro', [k]: v }), false, `${k}: ${JSON.stringify(v)}`);
  for (const d of [null, undefined, 'chrome', 1]) assert.equal(ambienteValido(d), false);
});
