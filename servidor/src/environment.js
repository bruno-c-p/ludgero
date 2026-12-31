const ENVIRONMENT = {
  navegador: ['chrome', 'safari', 'firefox', 'edge', 'samsung', 'opera', 'embutido', 'outro'],
  sistema: ['android', 'ios', 'windows', 'macos', 'linux', 'chromeos', 'outro'],
  gpu: ['apple', 'adreno', 'mali', 'powervr', 'xclipse', 'nvidia', 'amd', 'intel', 'software', 'outro'],
};

export function isValidEnvironment(d) {
  return !!d && typeof d === 'object' && Object.entries(ENVIRONMENT).every(([k, names]) => d[k] === undefined || names.includes(d[k]));
}
