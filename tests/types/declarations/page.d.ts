interface Window {
  READY?: boolean;
  PARADO?: number;
  FILM?: string[]; FILMED?: string;
  VIVA: number;
  PLACA: () => string;
  RENDEU: () => string;
  T?: any;
  TEMPOS?: any; PARTES_?: any; CUSTO_?: any; BOTTLENECK?: any;
  TELA: typeof TELA;
  VISIT: {
    allowed(): boolean; told(): boolean; start(): void; stop(): void; noticed(): void; mark(stage: string): void;
    follow(pace: () => object | null): void; gpu(maker: string, model: string | null): void; lost(behind: boolean): void;
  };
  webkitAudioContext?: typeof AudioContext;
}
declare const TELA: any;

interface Document { getElementById(id: string): any; }
interface ParentNode { querySelector(selectors: string): any; querySelectorAll(selectors: string): NodeListOf<any>; }

interface Navigator { standalone?: boolean; globalPrivacyControl?: boolean; }
interface Performance { memory?: { usedJSHeapSize: number }; }

declare class AudioWorkletProcessor { readonly port: MessagePort; }
declare function registerProcessor(name: string, processor: new (...a: any[]) => AudioWorkletProcessor): void;
declare const sampleRate: number;

interface EngineRuntime {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?(): void;
  __blood_last_trap_ptr?(): number;
  blood_alloc(bytes: number, align: number): number;
  blood_free(at: number, bytes: number): void;
}

interface Options {
  q: 0 | 1 | 2; esc?: number; auto: 0 | 1; sens: number; inv: 0 | 1;
  limite: 0 | 30 | 60; bordas?: 0 | 2 | 4; sombra: 0 | 1 | 2; longe: 0 | 1 | 2; sem: number; fps: 0 | 1;
}
