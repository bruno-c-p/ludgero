import { FROTA } from './catalogo.js';
export const eMoto = k => k === 'moto' || !!FROTA[k]?.moto;
export const ELENCO = { carros: 8, motos: 3, fica: 40, agora: () => Date.now() / 6e4 };
const RUA = Object.entries(FROTA).filter(([, c]) => c.rua && !c.caminhao).map(([k, c], i) => ({ k, p: c.rua, moto: !!c.moto, i })), CG = { k: 'moto', p: .14, moto: true };
const soma = L => L.reduce((s, r) => s + r.p, 0), MOTOS = soma([...RUA, CG].filter(r => r.moto)) / soma([...RUA, CG]);
const FIXO = [0, 1].map(m => { const L = [...RUA, CG].filter(r => +r.moto === m); return L.find(r => r.k === (m ? 'moto' : 'fusca')).p / soma(L); });
const acaso = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
let feito = -1, atual = null; export function elenco() {
  const m = Math.floor(ELENCO.agora()); if (m === feito) return atual; feito = m; const nota = r => Math.max(acaso(r.i, Math.floor(m / ELENCO.fica + acaso(r.i, -5))), 1e-9) ** (1 / Math.sqrt(r.p)), L = RUA.filter(r => r.k !== 'fusca').map(r => [nota(r), r]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const carros = [...RUA.filter(r => r.k === 'fusca'), ...L.filter(r => !r.moto).slice(0, ELENCO.carros - 1)], motos = [CG, ...L.filter(r => r.moto).slice(0, ELENCO.motos)]; return atual = { carros, motos };
}
export function daRua(u, serve) {
  const E = elenco(), m = u < MOTOS, L = E[m ? 'motos' : 'carros'], F = FIXO[+m]; u = m ? u / MOTOS : (u - MOTOS) / (1 - MOTOS); if (u < F) return L[0].k; const R = L.slice(1).filter(r => !serve || serve(r.k)); u = (u - F) / (1 - F) * soma(R);
  for (const r of R) if ((u -= r.p) < 0) return r.k; return L[0].k;
}
