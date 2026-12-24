// Fotogramas clave sin renderizar el vídeo entero: npm run frames -- videos/x.json 0 5 12.5 → out/<id>.hoja.png
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {load, run} from './lib.mjs';
const [file, ...rest] = process.argv.slice(2), ep = load(file);
const times = rest.length ? rest.map(Number) : (ep.lines ?? ep.beats).map((b) => (b.from + b.to) / 2);
fs.rmSync('out/frames', {recursive: true, force: true}); fs.mkdirSync('out/frames', {recursive: true});
const serveUrl = await bundle({entryPoint: `${process.cwd()}/src/index.ts`});
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: ep.composition ?? 'Historia', inputProps: ep, browserExecutable, puppeteerInstance});
for (const [i, t] of times.entries())
  await renderStill({serveUrl, composition, inputProps: ep, browserExecutable, puppeteerInstance, frame: Math.round(t * 30), scale: 0.5, output: `out/frames/${String(i).padStart(2, '0')}.png`});
await puppeteerInstance.close({silent: true});
const cols = Math.min(5, times.length);
run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', 'out/frames/%02d.png', '-vf', `scale=432:-1,tile=${cols}x${Math.ceil(times.length / cols)}:padding=10:color=white`, '-frames:v', '1', '-update', '1', `out/${ep.id}.hoja.png`]);
