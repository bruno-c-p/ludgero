import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { world, NORTH } from './town.mjs'; import { ALWAYS } from './landmarks.mjs';

const LON = -49.1761, LAT = -28.3266, KY = +/^KY = ([\d.]+)/m.exec(readFileSync(new URL('../world_bounds.py', import.meta.url), 'utf8'))[1], KX = 111320 * Math.cos(LAT * Math.PI / 180) * 1.0011;
const SURE = .5, LONGEST = 30;
const GROUPS = {
  church: /worship|religious|church/, school: /school|preschool|learning|education|college|day_care|child_care/, health: /clinic|hospital|health|diagnostics|medicine|outpatient|dental|laborator/, pharmacy: /pharmacy/, fuel: /gas_station|fuel/, bank: /bank|credit_union/, office: /government|community_service|town_hall|police|post_office|library|museum/,
  food: /restaurant|eatery|bar$|^bar|bakery|cafe|coffee|pizz|ice_cream|dessert|food_court/, market: /grocery|supermarket|food_and_beverage|convenience|butcher/, factory: /manufacturer|b2b|factory|industr|agricultur|farm|building_or_construction|warehouse|wholesale/, shop: /store|shopping|dealer|florist|flowers|gift|auto|vehicle|repair|beauty|salon|barber|gym|sport|hotel|motel|lodging|pet|travel|print|media/,
};
const NOT_A_SIGN = /^city of|^pra[cç]a|^morro da|^magia|pelas$|^dra? |^vanessa|^franciely|^tati joias/i, DANGLING = / (e|de|do|da|dos|das|em|a|o|ao|ltda|me)$/i;
const PROPER = [[/margens esquerda/i, 'PSF Margem Esquerda'], [/avivamento alian/i, 'Igreja do Avivamento Aliança'], [/educand[aá]rio municipal divina/i, 'Educandário Divina Providência'], [/educa[cç][aã]o infantil/i, 'Centro de Educação Infantil'], [/^educa.*especial|escola de educa/i, 'APAE São Ludgero'], [/menino deus/i, 'CEI Menino Deus'], [/dom gregorio/i, 'CEI Dom Gregório Warmeling'], [/uberto/i, 'Museu da Colonização'], [/pronto atendimento/i, 'Pronto Atendimento'], [/posto de sa[uú]de central/i, 'Posto de Saúde Central'], [/^copobras/i, 'Copobras'], [/granja lembeck/i, 'Granja Lembeck'], [/afim/i, 'AFIM Moldurarte'], [/reciclagem|recalplast/i, 'Recalplast'], [/packform/i, 'Packform Embalagens'], [/cerbranorte/i, 'Subestação Cerbranorte'], [/frames santa/i, 'Frames Santa Luzia']];
const PRIVATE = /attorney|law_firm|real_estate|professional_service|corporate|home_service|technical_service|design_service|event_or_party|b2b_service|financial_service|behavioral|media_service|psych|accountant/;

export const local = (lon, lat) => [(lon - LON) * KX, (LAT - lat) * KY];
export function places() {
  const out = [], seen = new Set();
  for (const p of JSON.parse(gunzipSync(readFileSync(new URL('../raw/poi.json.gz', import.meta.url))))) {
    const name = p.names?.primary?.replace(/\s*[-|–(,].*$/, '').replace(/[^\p{L}\p{N}&.'/ +-]/gu, '').trim(), kind = p.basic_category || ''; const always = ALWAYS.test(name || ''); if (!name || name.length < 3 || p.confidence < (always ? .4 : SURE)) continue;
    const m = /POINT \(([-\d.]+) ([-\d.]+)\)/.exec(p.wkt), [x, z] = local(+m[1], +m[2]); if (x < world.X0 + 30 || x > world.X0 + 8160 || z < NORTH || z > world.Z0 + 12260) continue;
    const group = Object.entries(GROUPS).find(([, r]) => r.test(kind))?.[0] || (/igreja|capela|par[oó]quia|assembleia/i.test(name) ? 'church' : /escola|col[eé]gio|cei |creche|\beeb\b|\bebm\b/i.test(name) ? 'school' : always ? 'factory' : null); if (!group || !always && PRIVATE.test(kind)) continue;
    if (NOT_A_SIGN.test(name)) continue; const full = PROPER.find(([r]) => r.test(p.names.primary))?.[1] || name; const short = (full.length > LONGEST ? full.split(' ').reduce((s, w) => (s + ' ' + w).length <= LONGEST ? s + ' ' + w : s, '').trim() : full).replace(DANGLING, '').replace(DANGLING, '').replace(DANGLING, ''), key = short.toLowerCase() + Math.round(x / 60) + Math.round(z / 60); if (seen.has(key)) continue; seen.add(key);
    out.push({ name: short, group, x, z, sure: p.confidence, kind, landmark: full !== name && ['school', 'health', 'office'].includes(group) });
  }
  return out.sort((a, b) => b.sure - a.sure);
}
export const shops = [...readFileSync(new URL('../../blood/jogo/comercio.blood', import.meta.url), 'utf8').matchAll(/\(\.(\w+), "([^"]+)", (-?[\d.]+), (-?[\d.]+), ([\d.]+)\)/g)].map(m => ({ name: m[2], group: { Bar: 'food', Loja: 'market', Restaurante: 'food' }[m[1]], x: +m[3], z: +m[4], reach: +m[5], sure: 1, known: true }));
