import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FOLDER = process.argv[2] || path.resolve(HERE, '../../blood/jogo');
const SERVER = process.argv[3] || path.resolve(HERE, '../../blood/server');
const files = fs.readdirSync(FOLDER).filter(f => f.endsWith('.blood') && !f.endsWith('_tests.blood')).sort();
const source = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(FOLDER, f), 'utf8').split('\n')]));
const server = ['update', 'street', 'room', 'join', 'events'].map(f => fs.readFileSync(path.join(SERVER, f + '.blood'), 'utf8')).join('\n');

const HEADER = /^(?:pub |priv )?fn (?:[A-Za-z_]\w*\.)?([A-Za-z_]\w*)\s*[(<]/;
const functionAt = (f, i) => { for (let k = i; k >= 0; k--) { const m = HEADER.exec(source[f][k]); if (m) return m[1]; } return '?'; };
const linesMatching = re => files.flatMap(f => source[f].flatMap((t, i) => re.test(t) ? [{ f, i, t, fn: functionAt(f, i) }] : []));
const bodyOf = (f, name) => { const l = source[f]; const i = l.findIndex(t => HEADER.exec(t)?.[1] === name); let end = i + 1; while (end < l.length && !HEADER.test(l[end])) end++; return l.slice(i, end).join('\n'); };

const failures = [];
const check = (ok, claim) => { if (!ok) failures.push(claim); };

const WRITERS = new Set(['assume', 'chega_carro', 'esvazia_sala', 'ouve', 'limpa_rua', 'chega_vivo', 'conta_rua', 'povoa']);
const nids = [...linesMatching(/\b(?:c|carros\[[^\]]+\])\.nid\s*=(?!=)/), ...linesMatching(/Carrinho \{[^}]*\bnid:/)];
for (const e of nids) check(WRITERS.has(e.fn), `new write of a vehicle nid at ${e.f}:${e.i + 1} (${e.fn})`);

const net = 'rede.blood';
const assume = bodyOf(net, 'assume'), carArrives = bodyOf(net, 'chega_carro'), liveArrives = bodyOf(net, 'chega_vivo'), countStreet = bodyOf(net, 'conta_rua');
check(/c\.nid = if i == j\.meu \{ 1u64 << 32 \} else if vaga > 0 \{ \(2u64 << 32\) \| vaga\.to_u64\(\) \} else \{ \(j\.sala\.sess << 32\) \| j\.sala\.n \}/.test(assume), 'assume: 1 << 32 only for j.meu');
check(/if i == NAO && nid == 1u64 << 32 \{ i = j\.meu \}/.test(carArrives), 'chega_carro: 1 << 32 always goes to j.meu');
check(!/1u64 << 32/.test(liveArrives), 'chega_vivo does not map 1 << 32 to j.meu');
check(/if i != NAO && \(j\.carros\[i\]\.sala \|\| j\.carros\[i\]\.dono == \.Jogador\) \{ return \}/.test(liveArrives), 'chega_vivo skips a room car and the one I drive');
check(/if c\.sala \|\| c\.longe > 0 \|\| i == j\.meu \|\|/.test(countStreet), 'conta_rua skips j.meu');
check(/c\.nid = if j\.mots\[i\]\.vaga > 0 \{ \(2u64 << 32\)[^\n]*else \{ \(j\.sala\.sess << 32\) \| j\.sala\.n \}/.test(countStreet), 'conta_rua gives a nid from vaga (2 << 32) or from the session');
const sess = linesMatching(/sala\.sess\s*=(?!=)|\bs\.sess\s*=(?!=)/);
check(sess.length === 2 && sess.some(e => /j\.sala\.sess = \(sorte\.to_u64\(\) % 0xFFFFF0\) \+ 9/.test(e.t)) && sess.some(e => /s\.sess = j\.sala\.sess/.test(e.t)), `session written outside jogo_sala: ${sess.map(e => `${e.f}:${e.i + 1}`).join(', ')}`);
for (const e of linesMatching(/Carrinho \{[^}]*\bnid:/)) check(/nid: f\.nid/.test(e.t) && e.fn === 'povoa' && /let f = j\.carros\[j\.meu\]/.test(source[e.f].slice(e.i - 3, e.i).join('\n')), `Carrinho literal with nid at ${e.f}:${e.i + 1}`);
check(/if i == j\.meu \|\| c\.sala/.test(bodyOf(net, 'limpa_rua')), 'limpa_rua skips j.meu');

for (const e of linesMatching(/Motorista \{[^}]*\bvaga\b/)) {
  const fresh = /entra_carro\(/.test(e.t), copy = /vaga: j\.mots\[i\]\.vaga/.test(e.t), declares = /pub struct Motorista/.test(e.t);
  check(fresh || copy || declares, `Motorista with vaga outside entra_carro at ${e.f}:${e.i + 1}`);
}
check(/j\.mots\.push\(Motorista \{ fixo: 1 \}\)/.test(source['jogo.blood'].join('\n')), 'the Fusca is born with Motorista { fixo: 1 }, vaga 0');
check(/pub vaga: u32 = 0/.test(source['transito.blood'].join('\n')), 'default vaga is 0');
const slotWrites = linesMatching(/\.vaga\s*=(?!=)/).filter(e => /mots/.test(e.t));
check(slotWrites.length === 0, `Motorista vaga written directly: ${slotWrites.map(e => `${e.f}:${e.i + 1}`).join(', ')}`);

const removes = bodyOf(net, 'tira_vivo'), swaps = bodyOf(net, 'troca_dono');
check(/if nid == 0 \{ return \}/.test(removes) && /let c = j\.carro_da_rede\(nid\)/.test(removes), 'tira_vivo finds the car through carro_da_rede');
check(/if nid == 0 \{ return \}/.test(swaps) && /let i = j\.carro_da_rede\(nid\)/.test(swaps), 'troca_dono finds the car through carro_da_rede');
check(/if nid == 0 \{ return NAO \}/.test(bodyOf(net, 'carro_da_rede')), 'carro_da_rede does not find nid 0');

const inserts = server.match(/\.live\.insert\(/g) || [], street = /fn Room\.take_street\([^]*?\n\}\n/.exec(server)?.[0] || '';
check(inserts.length === 1 && street.includes('.live.insert('), 'the room gains a live entity outside take_street()');
check(/r\.take_street\(k, j, street\)/.test(server) && /let street = j\.field\(0, "v"\)/.test(server), 'take_street() reads the v list');
const vanishes = server.match(/\\"t\\":\\"some\\"/g) || [], owners = server.match(/\\"t\\":\\"dono\\"/g) || [];
check(vanishes.length === 1 && owners.length === 1, `some (${vanishes.length}) or dono (${owners.length}) sent from a new place`);
check(/mine\.push\(v\.id\.clone\(\)\)/.test(street) && /r\.hide\(k, mine\)/.test(street), 'the some from take_street() only returns ids from the v list itself');
check(/let at = r\.street\(id\)\n\s*if at == NONE \|\| r\.alive\(\)\[at\]\.owner != number/.test(server), 'r only carries ids of live entities');

const ok = failures.length === 0;
for (const f of failures) console.error('  ' + f);
console.log(`${ok ? 'PROVED' : 'OPEN'} SIM03 with players running this code, tira_vivo and troca_dono never call some(0): the Fusca only has nid 0 or 1 << 32, 1 << 32 never enters a v list, and the room only sends some, r and dono with ids from a v list`);
const doorOpen = /nid: f\.nid/.test(source['vida.blood'].join('\n')) && !/Carrinho \{[^}]*nid: f\.nid[^}]*sala:/.test(source['vida.blood'].join('\n')) && !/1u64 << 32/.test(liveArrives);
console.log(`${doorOpen ? 'LATENT' : 'OPEN'} SIM03b a forged client that sends 1 << 32 in the v list makes the others remove the Fusca, if their Fusca was remade by povoa (old nid, sala false)`);
process.exit(ok && doorOpen ? 0 : 1);
