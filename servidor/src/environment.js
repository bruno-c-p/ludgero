// Keys and values are the ones the page sends.
const ENVIRONMENT = {
  navegador: ['chrome', 'safari', 'firefox', 'edge', 'samsung', 'opera', 'embutido', 'outro'],
  sistema: ['android', 'ios', 'windows', 'macos', 'linux', 'chromeos', 'outro'],
  gpu: ['apple', 'adreno', 'mali', 'powervr', 'xclipse', 'nvidia', 'amd', 'intel', 'software', 'outro'],
};

/** A missing field is valid, because old pages do not send it; `null` and names outside the list are not. The event's other fields are not checked here. */
export function isValidEnvironment(d) {
  return !!d && typeof d === 'object' && Object.entries(ENVIRONMENT).every(([k, names]) => d[k] === undefined || names.includes(d[k]));
}
