import fs from 'node:fs';
import {build} from './lib.mjs';
const art = fs.readFileSync('src/coverArt.tsx', 'utf8');
for (const f of process.argv.slice(2)) {
  try {
    const p = build(f), c = p.config;
    const warn = !c.hook.includes(String(c.startYear)) || !c.hook.includes(`${c.monthlyContribution} €`);
    console.log(`OK ${f}: ${p.duration}s, valor ${p.result.value.toFixed(2)}, aportado ${p.result.paid}${warn ? '  AVISO: el hook no coincide con cantidad/año' : ''}${new RegExp(`^  '?${c.asset}'?: \\{tint`, 'm').test(art) ? '' : '  AVISO: falta el dibujo de portada en src/coverArt.tsx'}`);
  } catch (e) { console.log(`✗ ${f}: ${e.message}`); }
}
