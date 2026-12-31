// Dibuja las opciones de logo: logo/*.svg, logo/*.png (1080 px) y out/logos.png (comparativa con recorte circular).
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const INK = '#130C26', REAL = '#FF6B4A', IMG = '#4DE3FF', W = '#FFF7EC';
const line = (d, c, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="120" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const dot = (x, y, r, c, w = 34) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${W}" stroke="${c}" stroke-width="${w}"/>`;
const logos = {
  // La Y de «¿Y si…?» es una vía que se bifurca
  'a-bifurcacion': `<rect width="1080" height="1080" fill="${INK}"/><path d="M540 600C560 480 780 430 780 250" fill="none" stroke="${IMG}" stroke-width="120" stroke-dasharray="92 48" stroke-dashoffset="-104"/>${line('M540 850V600C520 480 300 430 300 270', REAL)}${dot(540, 600, 62, INK)}`,
  // Hermano del logo de inversión: la interrogación, en coral
  'b-interrogacion': `<rect width="1080" height="1080" fill="${REAL}"/><g transform="translate(0 -27)">${line('M340 415A200 200 0 1 1 652 581C585 626 540 645 540 712', INK).replace('120', '132')}<circle cx="340" cy="415" r="36" fill="${W}"/>${dot(540, 905, 66, INK)}</g>`,
  // Un reloj que va hacia atrás
  'c-reloj': `<rect width="1080" height="1080" fill="${IMG}"/>${line('M330 330A297 297 0 1 1 243 540', INK).replace('120', '92')}<path d="M196 392L424 416L396 190Z" fill="${INK}" stroke="${INK}" stroke-width="26" stroke-linejoin="round"/>${line('M540 380V552L648 640', REAL).replace('120', '78')}`,
};
fs.mkdirSync('out', {recursive: true});
const b = await chromium.launch(), page = await b.newPage({viewport: {width: 1080, height: 1080}});
for (const [k, body] of Object.entries(logos)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080">${body}</svg>`;
  fs.writeFileSync(`logo/${k}.svg`, svg);
  await page.setContent(`<style>*{margin:0}svg{display:block}</style>${svg}`);
  await page.screenshot({path: `logo/${k}.png`});
}
const uri = (k) => `data:image/svg+xml;base64,${fs.readFileSync(`logo/${k}.svg`).toString('base64')}`;
const font = fs.readFileSync('public/fonts/Montserrat.ttf').toString('base64');
const names = ['A · La Y que se bifurca', 'B · La interrogación', 'C · El reloj atrás'];
await page.setViewportSize({width: 1500, height: 720});
await page.setContent(`<style>@font-face{font-family:M;src:url(data:font/ttf;base64,${font});font-weight:100 900}*{margin:0}body{background:#fff;font:800 32px M;color:${INK};display:flex;justify-content:space-around;padding:50px 20px}
div{text-align:center}img{border-radius:50%;display:block;margin:0 auto 34px}img+img{margin:34px auto}</style>` +
  Object.keys(logos).map((k, i) => `<div><img src="${uri(k)}" width="380"><img src="${uri(k)}" width="84">${names[i]}</div>`).join(''));
await page.evaluate(() => document.fonts.ready);
await page.screenshot({path: 'out/logos.png'});
await b.close();
