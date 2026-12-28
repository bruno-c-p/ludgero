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

/** Só devolve nomes das listas acima. `renderer` é o `nomeDaPlaca(gl)` que o jogo já leu; sem ele, a placa é 'outro'. */
export function ambiente(renderer = '') {
  const { userAgent, maxTouchPoints, standalone } = navigator, sistema = acha(SISTEMAS, userAgent);
  return {
    navegador: standalone ? 'safari' : acha(NAVEGADORES, userAgent), // aberto pela tela de início, o iPhone tira o Safari do nome
    sistema: sistema === 'macos' && maxTouchPoints > 1 ? 'ios' : sistema, // o iPad diz que é Macintosh
    gpu: acha(PLACAS, renderer),
  };
}
