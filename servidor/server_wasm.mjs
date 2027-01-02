import fs from 'node:fs';
export default new WebAssembly.Module(fs.readFileSync(new URL('./src/server.wasm', import.meta.url)));
