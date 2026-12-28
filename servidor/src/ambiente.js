const AMBIENTE = {
  navegador: ['chrome', 'safari', 'firefox', 'edge', 'samsung', 'opera', 'embutido', 'outro'],
  sistema: ['android', 'ios', 'windows', 'macos', 'linux', 'chromeos', 'outro'],
  gpu: ['apple', 'adreno', 'mali', 'powervr', 'xclipse', 'nvidia', 'amd', 'intel', 'software', 'outro'],
};

/** Campo ausente vale, porque página antiga não manda; `null` e nome fora da lista não. Os outros campos do evento não são olhados aqui. */
export function ambienteValido(d) {
  return !!d && typeof d === 'object' && Object.entries(AMBIENTE).every(([k, nomes]) => d[k] === undefined || nomes.includes(d[k]));
}
