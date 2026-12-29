/** Name of a program: a 106-bit hash of the exact GLSL that WebGL would compile. Synchronous, so a backend can use it while the game asks for programs. */
export function programKey(vertex, fragment) {
  const text = `${vertex}\0${fragment}`, half = seed => {
    let a = 0xdeadbeef ^ seed, b = 0x41c6ce57 ^ seed;
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, '0');
  };
  return half(0) + half(1);
}

/** The text ponte.js compiles: its defines go right after the first line. */
export const withDefines = (source, defines) => source.replace('\n', `\n${defines.map(d => `#define ${d}\n`).join('')}`);
