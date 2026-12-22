import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {build} from './lib.mjs';
const p = build(process.argv[2] ?? 'videos/prototipo-sp500-250-2015.json');
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/studio.json', JSON.stringify(p));
execFileSync('npx', ['remotion', 'studio', 'src/index.ts', '--props=out/studio.json'], {stdio: 'inherit'});
