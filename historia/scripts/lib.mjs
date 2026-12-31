import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
export const run = (c, a) => execFileSync(c, a, {stdio: 'inherit'});
export const browserArgs = () => (process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : []);
export function load(file) {
  const ep = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (ep.lines) {
    if (ep.lines.some((l) => l.tag === 'real') && !fs.existsSync(ep.sources ?? '')) throw new Error('Hay hechos reales y falta el archivo de fuentes');
    // La portada ocupa el último medio segundo del vídeo
    if (ep.cover && !fs.existsSync(`public/${ep.cover}`)) throw new Error(`Falta la portada public/${ep.cover}: npm run portadas`);
    return ep;
  }
  ep.beats.forEach((b, i) => {
    if (b.from !== (i ? ep.beats[i - 1].to : 0)) throw new Error(`Hueco o solape en el texto ${i + 1}`);
    if (!['hook', 'real', 'rewind', 'imagined'].includes(b.kind)) throw new Error(`Tipo desconocido: ${b.kind}`);
    if (b.text.length > 64) throw new Error(`Texto demasiado largo (máx. 64): ${b.text}`);
  });
  if (!fs.existsSync(ep.sources)) throw new Error(`Falta el archivo de fuentes ${ep.sources}`);
  return ep;
}
