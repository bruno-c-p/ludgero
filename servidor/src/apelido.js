// Words that only count whole ("cu" does not match "Cuca", "viado" does not match "Aviador", "puta" does not match "deputado"), then pieces that count anywhere.
const INTEIRAS = 'cu puta puto putas putos putinha putinho putaria viado viados corno corna bosta fdp vsf vtnc nazi nazista cunt porra porras vadia'.split(' ');
const PEDACOS = 'caralh karalh buceta boceta arrombad cuzao cuzinho merda foder fodas fodid punhet piroca xoxota estupr hitler fuck nigger nigga faggot bitch daputa tomarnocu'.split(' ');
const LETRA = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
const estica = p => [...p].map(c => c + '+').join(''), INTEIRA = new RegExp(`^(${INTEIRAS.map(estica).join('|')})$`), PEDACO = new RegExp(PEDACOS.map(estica).join('|'));

export function feio(nome) {
  const s = nome.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  return [s.replace(/[013457@$!]/g, c => LETRA[c]), s.replace(/\d/g, ' ')].some(t => { const p = t.split(/[^a-z]+/).filter(Boolean), junto = p.join(''); return p.some(x => INTEIRA.test(x)) || INTEIRA.test(junto) || PEDACO.test(junto); });
}
