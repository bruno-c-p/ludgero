import fs from 'node:fs'; import path from 'node:path'; import { LIMITS, ROWS, VALUES } from './protocol.mjs';
const FOLDER = path.resolve(import.meta.dirname, '../../blood/server'), upper = s => s.replace(/[A-Z]/g, c => '_' + c).toUpperCase();

export function wireModule() {
  const rows = ['PLAYER', 'CAR', 'LIVE_CAR', 'LIVE_PERSON', 'JOLT'].flatMap(n => ROWS[n].fields.map(([f], i) => `pub const ${n}_${upper(f)}: u64 = ${i}`));
  return `namespace server\n\n${rows.join('\n')}\n\n${Object.entries(LIMITS).map(([k, v]) => `pub const MOST_${upper(k)}: u64 = ${v}`).join('\n')}\n\npub const POSES: [str; ${VALUES.poses.length}] = ${JSON.stringify(VALUES.poses)}\n`;
}

function letterTables() {
  const hidden = [], letters = [];
  for (let c = 0; c < 0x110000; c++) if (/[\p{C}\p{Zl}\p{Zp}]/u.test(String.fromCodePoint(c))) { if (hidden.at(-1)?.[1] === c - 1) hidden.at(-1)[1] = c; else hidden.push([c, c]); }
  for (let c = 128; c < 0x110000; c++) {
    if (c >= 0xd800 && c < 0xe000) continue; const plain = String.fromCodePoint(c).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9@$!]/gu, ' '); if (plain && !plain.trim()) continue;
    const last = letters.at(-1), follows = last?.to === c - 1; if (follows && last.text === plain && last.step === 0 && !plain) { last.to = c; continue; }
    if (follows && plain.length === 1 && last.text.length === 1 && plain.charCodeAt(0) === last.text.charCodeAt(0) + c - last.from) { last.to = c; last.step = 1; continue; } letters.push({ from: c, to: c, text: plain, step: 0 });
  }
  const lines = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => '    ' + l.slice(i * n, i * n + n).join(', ') + ',').join('\n');
  return `namespace server\n\npub const HIDDEN: [(u32, u32); ${hidden.length}] = [\n${lines(hidden.map(r => `(${r.join(', ')})`), 8)}\n]\n\npub const LETTERS: [(u32, u32, u32, str); ${letters.length}] = [\n${lines(letters.map(r => `(${r.from}, ${r.to}, ${r.step}, ${JSON.stringify(r.text)})`), 6)}\n]\n`;
}

if (process.argv[1] === import.meta.filename) { fs.writeFileSync(path.join(FOLDER, 'wire.blood'), wireModule()); if (process.argv.includes('--letters')) fs.writeFileSync(path.join(FOLDER, 'letters.blood'), letterTables()); }
