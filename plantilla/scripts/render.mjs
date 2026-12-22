import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {build} from './lib.mjs';
import {browserArgs} from './browser.mjs';

const files = process.argv.slice(2);
if (!files.length) throw new Error('Uso: npm run render -- videos/x.json');
const run = (c, a) => execFileSync(c, a, {stdio: 'inherit'});
let failed = 0;
for (const file of files) {
  const id = path.basename(file, '.json');
  try {
    const p = build(file);
    fs.mkdirSync('out', {recursive: true}); fs.mkdirSync('public/audio', {recursive: true});
    const tl = `out/${id}.timeline.json`, raw = `out/${id}.raw.wav`;
    p.audio = `audio/${id}.wav`;
    // Para usar tu propia pista: añade "musicFile": "audio/mi-pista.mp3" (dentro de public/) al JSON
    fs.writeFileSync(tl, JSON.stringify(p));
    const source = p.config.musicFile ? `public/${p.config.musicFile}` : raw;
    if (!p.config.musicFile) run('python3', ['audio/make_music.py', tl, raw]);
    run('ffmpeg', ['-y', '-loglevel', 'error', '-stream_loop', '-1', '-i', source, '-t', String(p.duration),
      '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', `public/${p.audio}`]);
    fs.writeFileSync(tl, JSON.stringify(p));
    run('npx', ['remotion', 'render', 'src/index.ts', 'Linea', `out/${id}.mp4`, `--props=${tl}`, '--crf=18', ...browserArgs()]);
    console.log(`OK out/${id}.mp4 ·`, Object.entries(p.result).map(([k, v]) => `${k}=${v.toFixed(2)}`).join(' '), `thumbnailOffset=${p.coverMs}`);
  } catch (e) { failed++; console.error(`✗ ${id}: ${e.message}`); }
}
process.exitCode = failed ? 1 : 0;
