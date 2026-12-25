// Portadas de todos los vídeos del canal: npm run portadas (o npm run portadas -- h07-dinosaurios para una sola) → public/portadas/<id>.png (datos en videos/portadas.json)
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
const only = process.argv.slice(2), covers = JSON.parse(fs.readFileSync('videos/portadas.json', 'utf8')).filter((c) => !only.length || only.includes(c.id));
fs.mkdirSync('public/portadas', {recursive: true});
const serveUrl = await bundle({entryPoint: `${process.cwd()}/src/index.ts`}), browserExecutable = process.env.REMOTION_BROWSER ?? null;
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'swangle'}});
for (const inputProps of covers) {
  const composition = await selectComposition({serveUrl, id: 'Portada', inputProps, browserExecutable, puppeteerInstance});
  await renderStill({serveUrl, composition, inputProps, browserExecutable, puppeteerInstance, output: `public/portadas/${inputProps.id}.png`});
  console.log(`OK public/portadas/${inputProps.id}.png`);
}
await puppeteerInstance.close({silent: true});
