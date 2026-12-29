// Vale a primeira linha que casa. Navegador que põe o próprio nome depois do Chrome ou do Safari e não está aqui fica em 'outro'.
const NAVEGADORES = [
  ['embutido', /; wv\)|FBA[NV]\/|Instagram/], ['samsung', /SamsungBrowser\//], ['edge', /Edg(e|A|iOS)?\//], ['opera', /(OPR|OPiOS|OPT|OPX)\//], ['firefox', /(Firefox|FxiOS)\//],
  ['chrome', /Chrome\/[\d.]+ (Mobile )?Safari\/[\d.]+$|CriOS\//], ['safari', /Version\/[\d.]+ (Mobile\/\w+ )?Safari\/[\d.]+$/],
];
const SISTEMAS = [['ios', /iPhone|iPad|iPod/], ['android', /Android/], ['windows', /Windows NT/], ['macos', /Macintosh/], ['chromeos', /CrOS/], ['linux', /Linux/]];
const PLACAS = [
  ['software', /SwiftShader|llvmpipe|softpipe|Basic Render|Software Renderer/i], ['adreno', /Adreno/i], ['mali', /Mali|Immortalis/i], ['powervr', /PowerVR/i], ['xclipse', /Xclipse/i],
  ['nvidia', /NVIDIA|GeForce|Quadro|Tegra/i], ['amd', /\bAMD\b|Radeon/i], ['intel', /\bIntel\b/i], ['apple', /\bApple\b/i],
];
const acha = (lista, texto) => lista.find(([, r]) => r.test(texto))?.[0] || 'outro';

/**
 * Só devolve nomes das listas acima. `renderer` é o `nomeDaPlaca(gl)` que o jogo já leu; sem ele, a placa é 'outro'.
 * @param {string} [renderer]
 * @param {{ userAgent: string, maxTouchPoints?: number, standalone?: boolean }} [browser] The server passes what it reads from the request.
 */
export function ambiente(renderer = '', { userAgent, maxTouchPoints = 0, standalone } = navigator) {
  const sistema = acha(SISTEMAS, userAgent);
  return {
    navegador: standalone ? 'safari' : acha(NAVEGADORES, userAgent), // aberto pela tela de início, o iPhone tira o Safari do nome
    sistema: sistema === 'macos' && maxTouchPoints > 1 ? 'ios' : sistema, // o iPad diz que é Macintosh
    gpu: acha(PLACAS, renderer),
  };
}

const MODELS = /\b(Intel|GeForce|Radeon|Adreno|Mali|Immortalis|PowerVR|Xclipse|Apple)\b(?: (UHD|HD|Iris|Arc|GTX|RTX|GT|MX|RX|Pro|Vega|Rogue|M))?[a-zA-Z -]*(\d+)?/i;
/** Family and generation only, such as "intel uhd 6xx" or "geforce gtx 16xx": the exact model would help tell one computer from another. */
export function gpuModel(renderer) {
  const name = renderer.replace(/\((R|TM)\)/gi, '').replace(/^ANGLE \([^,]*, /, '').split(/[,(]| Direct3D| OpenGL/)[0].replace(/\s+/g, ' '), m = MODELS.exec(name); if (!m) return null;
  const [, maker, line, n] = m, digits = n?.slice(0, 4), kept = digits?.length < 4 ? 1 : 2;
  return [maker, line, digits && digits.slice(0, kept) + 'x'.repeat(digits.length - kept)].filter(Boolean).join(' ').toLowerCase().replace(/ m (?=\d)/, ' m');
}
