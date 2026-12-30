import fs from 'node:fs';
export const FPS = 30, BEAT = 60 / 130, BAR = 4 * BEAT; // 130 BPM
export const COVER = 0.5; // segundos de portada al final
// Mismo tiempo entre año y año en todos los vídeos, empiecen cuando empiecen: 3 tiempos musicales (1,38 s)
export const SEC_PER_YEAR = 3 * BEAT;

export function build(file) {
  const c = JSON.parse(fs.readFileSync(file, 'utf8'));
  const errors = [];
  for (const k of ['account','series','asset','assetName','hook','cta','currency'])
    if (typeof c[k] !== 'string' || !c[k].trim()) errors.push(`Falta el texto "${k}"`);
  if (!(c.monthlyContribution > 0)) errors.push('"monthlyContribution" debe ser > 0');
  if (!Number.isInteger(c.startYear)) errors.push('"startYear" debe ser un año entero');
  if (c.startYear > 2015) errors.push('"startYear" no puede ser posterior a 2015');
  if (c.startMonth !== undefined && !(Number.isInteger(c.startMonth) && c.startMonth >= 1 && c.startMonth <= 12)) errors.push('"startMonth" debe ser un mes de 1 a 12');
  if (!Array.isArray(c.events) || c.events.some(e => !/^\d{4}-\d{2}$/.test(e.date) || !e.label))
    errors.push('"events" debe ser una lista de {date:"AAAA-MM", label}');
  if (c.hook?.length > 100) errors.push('"hook" demasiado largo (máx. 100 caracteres)');
  if (c.cta?.length > 70) errors.push('"cta" demasiado largo (máx. 70 caracteres)');
  const path = `data/${c.asset}.json`;
  if (!fs.existsSync(path)) errors.push(`No existe ${path}`);
  if (errors.length) throw new Error(errors.join('\n'));
  const data = JSON.parse(fs.readFileSync(path, 'utf8'));
  if (c.currency !== data.currency) throw new Error(`La serie está en ${data.currency}, no en ${c.currency}`);
  const start = `${c.startYear}-${String(c.startMonth ?? 1).padStart(2, '0')}`; // startMonth: solo si el activo empezó a cotizar a mitad de año
  if (data.points[0].date > start)
    throw new Error(`Sin datos: ${data.ticker} empieza en ${data.points[0].date} y se pide ${start}. Importa una serie de rentabilidad total en EUR (ver README).`);
  const pts = data.points.filter(p => p.date >= start);
  let units = 0, paid = 0, peak = 0;
  pts.forEach((p, i) => {
    const [y, m] = p.date.split('-').map(Number);
    const prev = i && pts[i - 1].date.split('-').map(Number);
    if (i && (y * 12 + m) - (prev[0] * 12 + prev[1]) !== 1) throw new Error(`Hueco en los datos antes de ${p.date}`);
    if (!(p.close > 0)) throw new Error(`Precio no válido en ${p.date}`);
  });
  if (pts.length < 24) throw new Error('Se necesitan al menos 24 meses');
  const months = pts.map(p => {
    units += c.monthlyContribution / p.close;
    paid += c.monthlyContribution;
    peak = Math.max(peak, p.close);
    return { date: p.date, value: units * p.close, paid, crisis: p.close / peak - 1 < -(c.crisisDrop ?? 0.08) };
  });
  // La duración del vídeo sale del número de años; los dings caen a compás
  const last = months.length - 1;
  const secPerMonth = SEC_PER_YEAR / 12;
  const arrive = Math.ceil((last * secPerMonth) / BAR - 1e-6) * BAR;
  // Los últimos COVER segundos son la portada; coverMs es el fotograma que se elige como miniatura en Buffer
  const duration = Math.round((Math.max(20, arrive + 4.8) + COVER) * FPS) / FPS;
  const coverMs = Math.round((duration - COVER / 2) * 1000);
  const stations = months.map((m, i) => ({ i, year: +m.date.slice(0, 4), t: i * secPerMonth }))
    .filter(s => s.i === 0 || months[s.i].date.endsWith('-01'))
    .map(s => ({ ...s, crisis: c.events.some(e => +e.date.slice(0, 4) === s.year) }));
  const final = months[last];
  return { config: c, months, stations, secPerMonth, arrive, duration, coverStart: duration - COVER, coverMs,
    result: { value: final.value, paid: final.paid, gain: final.value - final.paid },
    lastDate: data.lastDate, ticker: data.ticker };
}
