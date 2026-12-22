import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const id = process.argv[2] ?? 'prototipo-sp500-250-2015';
const {arrive, coverStart, coverMs} = JSON.parse(fs.readFileSync(`out/${id}.timeline.json`));
const times = [0, 1.5, 3.4, 6, 8.3, 12, 15, arrive + 0.8, coverStart - 0.2, coverMs / 1000];
const frames = times.map((t) => Math.round(t * 30));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `out/${id}.mp4`, '-vf',
  `select='${frames.map((f) => `eq(n\\,${f})`).join('+')}',scale=360:640,tile=5x2:padding=12:color=white`,
  '-frames:v', '1', '-update', '1', `out/${id}.hoja.png`], {stdio: 'inherit'});
