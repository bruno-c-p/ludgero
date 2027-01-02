type PlayerState = (number | string)[];
type CarState = (number | string | null)[];
type LiveState = any[];

declare module '*.wasm' { const code: WebAssembly.Module; export default code; }
declare module '#code' { const code: WebAssembly.Module; export default code; }
