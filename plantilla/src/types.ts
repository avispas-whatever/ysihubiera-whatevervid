export type Month = {date: string; value: number; paid: number; crisis: boolean};
export type Station = {i: number; year: number; t: number; crisis: boolean};
export type Props = {
  config: {account: string; series: string; asset: string; assetName: string; startYear: number; startMonth?: number; monthlyContribution: number; hook: string; cta: string;
    events: {date: string; label: string}[]};
  months: Month[]; stations: Station[]; secPerMonth: number; arrive: number; duration: number; coverStart: number; coverMs: number;
  result: {value: number; paid: number; gain: number}; lastDate: string; audio: string;
};
// Zona segura en 1080×1920 para Instagram y TikTok. Abajo se dejan libres 480 px (25 %): las medidas publicadas para
// publicaciones normales dan 280-420 px en Instagram y 320 en TikTok. El 35 % (y 1248) de Meta es para anuncios, que llevan botón.
// Todo texto y toda la gráfica van dentro; por debajo de y 840, además, nada de texto más allá de x 900 (botones de TikTok).
export const SAFE = {top: 270, bottom: 1440, left: 65, right: 1015};
export const C = {bg: '#07111F', lime: '#C6FF4A', violet: '#A78BFA', red: '#FF4D5E', white: '#FFFFFF'};
// Posición del tren en meses; arranca con ventaja y a los 1,6 s queda clavada al compás
export const trainPos = (t: number, spm: number, last: number) => Math.min(last, t / spm + 0.6 * Math.max(0, 1 - t / 1.6));
export const eur = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '\u00a0€';
