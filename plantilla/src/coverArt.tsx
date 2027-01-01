import React from 'react';
import {C} from './types';

// Color y dibujo de la portada de cada activo. Dibujos genéricos: nunca logotipos de marcas.
// Se dibujan centrados en 0,0 y caben en un círculo de radio 250. "K" es el color oscuro de fondo.
const K = C.bg;
const flag = (id: string, inside: React.ReactNode) => (
  <g><clipPath id={id}><circle r="240" /></clipPath><g clipPath={`url(#${id})`}>{inside}</g><circle r="240" fill="none" stroke="#fff" strokeWidth="12" /></g>
);
const globe = (c: string) => (
  <g fill="none" stroke={c} strokeWidth="24"><circle r="235" fill={`${c}33`} /><ellipse rx="105" ry="235" /><path d="M-235 0H235M-203 -118H203M-203 118H203" /></g>
);
const ingot = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`} strokeLinejoin="round"><path d="M-75 -60H75L118 60H-118Z" fill="#FFD34D" stroke={K} strokeWidth="12" /><path d="M-48 -26H48" stroke="#fff" strokeWidth="16" strokeLinecap="round" /></g>
);
const tower = (x: number, w: number, h: number, c: string) => (
  <g key={x}><rect x={x} y={230 - h} width={w} height={h} rx="10" fill={c} />
    {Array.from({length: Math.floor((h - 40) / 62)}, (_, k) => <path key={k} d={`M${x + 24} ${230 - h + 46 + k * 62}H${x + w - 24}`} stroke={K} strokeWidth="18" strokeDasharray="20 14" />)}</g>
);

const skyline = <g>{[[-240, 104, 270, '#FF7A85'], [-122, 112, 400, '#fff'], [4, 104, 320, '#FF7A85'], [122, 118, 460, '#fff']].map(([x, w, h, c]) => tower(x as number, w as number, h as number, c as string))}</g>;

export const ART: Record<string, {tint: string; art: React.ReactNode}> = {
  bitcoin: {tint: '#F7A83B', art: <g><circle r="250" fill="#F7A83B" /><circle r="205" fill="none" stroke={K} strokeWidth="14" />
    <path d="M-62 -110V110M-62 -110H22a52 52 0 0 1 0 105H-62M-62 -5H36a57 57 0 0 1 0 115H-62M-28 -150V-110M22 -150V-110M-28 110V150M22 110V150" fill="none" stroke={K} strokeWidth="36" strokeLinejoin="round" /></g>},
  oro: {tint: '#FFD34D', art: <g>{ingot(-122, 110)}{ingot(122, 110)}{ingot(0, -14)}</g>},
  nvidia: {tint: '#7BE08A', art: <g stroke="#7BE08A" strokeWidth="24" strokeLinecap="round">{[-120, -40, 40, 120].map((k) => <path key={k} d={`M${k} -240V240M-240 ${k}H240`} />)}
    <rect x="-180" y="-180" width="360" height="360" rx="40" fill="#7BE08A" stroke="none" /><rect x="-105" y="-105" width="210" height="210" rx="22" fill={K} stroke="none" /></g>},
  apple: {tint: '#E4E9F2', art: <g><rect x="-135" y="-245" width="270" height="490" rx="48" fill="#E4E9F2" /><rect x="-109" y="-219" width="218" height="438" rx="26" fill={K} />
    <rect x="-38" y="-200" width="76" height="22" rx="11" fill="#E4E9F2" />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <rect key={k} x={-83 + (k % 3) * 60} y={-140 + Math.floor(k / 3) * 66} width="46" height="46" rx="12" fill={[C.lime, C.violet, '#6CC5FF', '#F7A83B', '#FF7A85', '#FFD34D', '#6CC5FF', C.lime, C.violet][k]} />)}
    <path d="M-45 192H45" stroke="#E4E9F2" strokeWidth="10" strokeLinecap="round" /></g>},
  sp500: {tint: '#FF7A85', art: skyline},
  'sp500-spy': {tint: '#FF7A85', art: skyline},
  nasdaq100: {tint: '#5FE3E0', art: <g><rect x="-245" y="-200" width="490" height="330" rx="34" fill="#5FE3E0" /><rect x="-215" y="-170" width="430" height="270" rx="14" fill={K} />
    <path d="M-150 -100L-80 -35L-150 30M-40 36H70" fill="none" stroke="#5FE3E0" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" /><path d="M0 130V215M-110 215H110" stroke="#5FE3E0" strokeWidth="34" strokeLinecap="round" /></g>},
  msciworld: {tint: '#6CC5FF', art: globe('#6CC5FF')},
  emergentes: {tint: '#4FD6A0', art: globe('#4FD6A0')},
  acwi: {tint: '#9DB4FF', art: globe('#9DB4FF')},
  smallcaps: {tint: '#FFB27A', art: <g><path d="M-190 -20V220H190V-20" fill="#FFB27A" /><rect x="-140" y="50" width="130" height="110" rx="10" fill={K} /><rect x="40" y="50" width="100" height="170" rx="10" fill={K} />
    <path d="M-200 -200H200L240 -40H-240Z" fill="#fff" /><path d="M-120 -200L-144 -40H-48L-40 -200ZM40 -200L48 -40H144L120 -200Z" fill="#FFB27A" /></g>},
  ibex35: {tint: '#FFC93C', art: flag('es', <g><rect x="-250" y="-250" width="500" height="500" fill="#C60B1E" /><rect x="-250" y="-120" width="500" height="240" fill="#FFC400" /></g>)},
  dax: {tint: '#FFCE3A', art: flag('de', <g><rect x="-250" y="-250" width="500" height="170" fill="#000" /><rect x="-250" y="-80" width="500" height="160" fill="#DD0000" /><rect x="-250" y="80" width="500" height="170" fill="#FFCE00" /></g>)},
  japon: {tint: '#FF6B7A', art: flag('jp', <g><rect x="-250" y="-250" width="500" height="500" fill="#fff" /><circle r="125" fill="#BC002D" /></g>)},
  tesla: {tint: '#FF6B6B', art: <g><path d="M-245 90V10Q-245 -20 -210 -28L-130 -45L-70 -125Q-55 -145 -25 -145H60Q90 -145 112 -122L180 -45Q245 -35 245 25V90Z" fill="#FF6B6B" /><path d="M-85 -45L-42 -102H8V-45ZM40 -45V-102H68L118 -45Z" fill={K} />
    {[-140, 140].map((x) => <g key={x}><circle cx={x} cy="95" r="62" fill={K} /><circle cx={x} cy="95" r="42" fill="#fff" /></g>)}<path d="M20 -20L-30 42H4L-14 88L42 24H8Z" fill="#fff" /></g>},
  meta: {tint: '#7DA8FF', art: <g><path d="M-190 -200H190Q240 -200 240 -150V60Q240 110 190 110H-40L-150 215V110H-190Q-240 110 -240 60V-150Q-240 -200 -190 -200Z" fill="#7DA8FF" />{[-110, 0, 110].map((x) => <circle key={x} cx={x} cy="-45" r="32" fill={K} />)}</g>},
  amazon: {tint: '#E8B27A', art: <g><path d="M0 -240L215 -125V125L0 240L-215 125V-125Z" fill="#E8B27A" /><path d="M-215 -125L0 -10L215 -125M0 -10V240" fill="none" stroke={K} strokeWidth="16" strokeLinejoin="round" /><path d="M-108 -182L108 -67V20" fill="none" stroke={K} strokeWidth="16" strokeLinejoin="round" /></g>},
  microsoft: {tint: '#8FD0FF', art: <g><rect x="-190" y="-170" width="380" height="260" rx="26" fill="#8FD0FF" /><rect x="-162" y="-142" width="324" height="204" rx="8" fill={K} /><path d="M-245 110H245L215 165H-215Z" fill="#8FD0FF" /><path d="M-110 -85H60M-110 -40H110M-110 5H20" stroke="#8FD0FF" strokeWidth="20" strokeLinecap="round" /></g>},
  alphabet: {tint: '#B5E853', art: <g fill="none" stroke="#B5E853" strokeLinecap="round"><circle cx="-45" cy="-45" r="155" strokeWidth="44" fill="#B5E85333" /><path d="M75 75L205 205" strokeWidth="60" /></g>},
  'cartera-sp500-msciworld': {tint: '#C9A8FF', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#FF7A85" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#6CC5FF" /></g>},
  cocacola: {tint: '#FF6A5E', art: <g><path d="M60 -245L20 -150" stroke="#fff" strokeWidth="26" strokeLinecap="round" /><path d="M-150 -150H150L112 235H-112Z" fill="#FF6A5E" /><rect x="-172" y="-172" width="344" height="46" rx="20" fill="#fff" />
    {[[-60, -40], [50, 10], [-30, 90], [62, 140], [-62, 180], [10, -60]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="17" fill="#fff" />)}</g>},
  mcdonalds: {tint: '#FFB547', art: <g><path d="M-225 -45Q-215 -205 0 -205Q215 -205 225 -45Z" fill="#FFB547" />{[[-110, -110], [-35, -150], [45, -110], [120, -120]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="17" ry="10" fill="#fff" />)}
    <path d="M-235 -18Q-190 28 -145 -5T-48 -5T48 -5T145 -5T235 -18" fill="none" stroke="#7BE08A" strokeWidth="32" strokeLinecap="round" /><rect x="-225" y="34" width="450" height="66" rx="33" fill="#B5623A" /><path d="M-225 122H225V150Q225 205 170 205H-170Q-225 205 -225 150Z" fill="#FFB547" /></g>},
  netflix: {tint: '#FF7083', art: <g><rect x="-245" y="-185" width="490" height="310" rx="34" fill="#FF7083" /><rect x="-215" y="-155" width="430" height="250" rx="14" fill={K} /><path d="M-48 -105L82 -30L-48 45Z" fill="#fff" stroke="#fff" strokeWidth="18" strokeLinejoin="round" /><path d="M-95 200H95M0 125V200" stroke="#FF7083" strokeWidth="32" strokeLinecap="round" /></g>},
  'cartera-sp500-oro': {tint: '#FFC2A0', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#FF7A85" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#FFD34D" /></g>},
  'cartera-ibex35-sp500': {tint: '#FFB08A', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#FFC93C" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#FF7A85" /></g>},
  'cartera-nasdaq100-oro': {tint: '#CFE59A', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#5FE3E0" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#FFD34D" /></g>},
  'cartera-msciworld-bitcoin': {tint: '#A9D8FF', art: <g><path d="M0 0L0 -240A240 240 0 1 0 74 -228Z" fill="#6CC5FF" /><path d="M10 -30V-262A240 240 0 0 1 84 -250Z" fill="#F7A83B" /></g>},
  bankofamerica: {tint: '#8FB8FF', art: <g fill="#8FB8FF"><path d="M0 -235L240 -105H-240Z" /><rect x="-225" y="-85" width="450" height="34" rx="6" />{[-170, -57, 57, 170].map((x) => <rect key={x} x={x - 28} y="-35" width="56" height="190" rx="6" fill="#fff" />)}<rect x="-240" y="172" width="480" height="48" rx="8" /><circle cy="-150" r="22" fill={K} /></g>},
  disney: {tint: '#C3A6FF', art: <g fill="#C3A6FF"><path d="M-220 225V0H-120V60H-70V-40H70V60H120V0H220V225Z" /><path d="M-235 0L-170 -125L-105 0ZM105 0L170 -125L235 0Z" fill="#fff" /><path d="M-85 -40L0 -215L85 -40Z" fill="#fff" /><path d="M0 -215V-250L52 -232L0 -214" fill="#FFD34D" /><path d="M-42 225V140A42 42 0 0 1 42 140V225Z" fill={K} />{[-170, 170].map((x) => <rect key={x} x={x - 14} y="50" width="28" height="52" rx="14" fill={K} />)}<rect x="-14" y="0" width="28" height="52" rx="14" fill={K} /></g>},
  bbva: {tint: '#6FC3FF', art: <g><rect x="-245" y="-155" width="490" height="310" rx="40" fill="#6FC3FF" /><rect x="-245" y="-95" width="490" height="62" fill={K} /><rect x="-195" y="15" width="100" height="78" rx="14" fill="#FFD34D" /><path d="M-50 40H190M-50 84H110" stroke="#fff" strokeWidth="24" strokeLinecap="round" /></g>},
  'cartera-sp500-70-msciworld-30': {tint: '#E6A0E8', art: <g><path d="M0 0L0 -240A240 240 0 1 1 -228 74Z" fill="#FF7A85" /><path d="M-16 -12L-244 62A240 240 0 0 1 -16 -252Z" fill="#6CC5FF" /></g>},
  amd: {tint: '#FF9A5C', art: <g><path d="M-150 -110H150Q225 -110 240 20L250 120Q250 180 195 180Q160 180 130 140L95 90H-95L-130 140Q-160 180 -195 180Q-250 180 -250 120L-240 20Q-225 -110 -150 -110Z" fill="#FF9A5C" /><path d="M-130 -60V40M-180 -10H-80" stroke={K} strokeWidth="34" strokeLinecap="round" />{[[130, -50], [130, 30], [90, -10], [170, -10]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="20" fill={K} />)}</g>},
  'cartera-cocacola-mcdonalds': {tint: '#FF9066', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#FF6A5E" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#FFB547" /></g>},
  nike: {tint: '#FFA36B', art: <g><path d="M-235 -110Q-190 -70 -130 -110L-95 -150Q-20 -60 90 -10Q230 20 240 100H-235Z" fill="#FFA36B" /><path d="M-240 118H245Q240 175 190 175H-200Q-240 175 -240 118Z" fill="#fff" /><path d="M-62 -50L-20 -92M-14 -18L26 -58M40 8L74 -30" stroke={K} strokeWidth="20" strokeLinecap="round" /></g>},
  'cartera-apple-nvidia': {tint: '#B4E6B8', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#E4E9F2" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#7BE08A" /></g>},
  jpmorgan: {tint: '#E3BE8A', art: <g><rect x="-235" y="-235" width="470" height="450" rx="46" fill="#E3BE8A" /><rect x="-180" y="-180" width="360" height="340" rx="26" fill={K} /><circle cy="-10" r="105" fill="none" stroke="#E3BE8A" strokeWidth="26" /><path d="M0 -115V95M-105 -10H105M-74 -84L74 64M74 -84L-74 64" stroke="#E3BE8A" strokeWidth="20" /><circle cy="-10" r="34" fill="#fff" /><rect x="-190" y="215" width="80" height="30" rx="8" fill="#E3BE8A" /><rect x="110" y="215" width="80" height="30" rx="8" fill="#E3BE8A" /></g>},
  visa: {tint: '#8EA2FF', art: <g><g transform="rotate(-10)"><rect x="-235" y="-190" width="430" height="270" rx="34" fill="#fff" /><rect x="-235" y="-140" width="430" height="52" fill={K} /></g><rect x="-190" y="-70" width="430" height="270" rx="34" fill="#8EA2FF" stroke={K} strokeWidth="14" /><rect x="-145" y="-20" width="84" height="64" rx="12" fill="#FFD34D" /><path d="M-140 100H180M-140 146H60" stroke="#fff" strokeWidth="22" strokeLinecap="round" /></g>},
  paypal: {tint: '#7FD0FF', art: <g><rect x="-140" y="-250" width="280" height="500" rx="46" fill="#7FD0FF" /><rect x="-112" y="-206" width="224" height="400" rx="20" fill={K} /><circle cy="-60" r="78" fill="#FFD34D" /><path d="M26 -92A42 42 0 1 0 26 -28M-52 -70H2M-52 -48H2" fill="none" stroke={K} strokeWidth="14" strokeLinecap="round" /><path d="M0 60V150M-36 112L0 150L36 112" fill="none" stroke="#7BE08A" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" /></g>},
  starbucks: {tint: '#7FD9A8', art: <g><path d="M-150 -120H150L112 240H-112Z" fill="#fff" /><path d="M-139 -20H139L124 120H-124Z" fill="#7FD9A8" /><rect x="-175" y="-165" width="350" height="52" rx="18" fill="#7FD9A8" /><path d="M-130 -165L-112 -215H112L130 -165Z" fill="#7FD9A8" /><ellipse cy="50" rx="34" ry="48" fill={K} transform="rotate(25 0 50)" /><path d="M14 10Q-22 50 -14 90" fill="none" stroke="#7FD9A8" strokeWidth="9" /></g>},
  mastercard: {tint: '#FFC07A', art: <g><path d="M-140 -210H140V150H-140Z" fill="#FFC07A" /><rect x="-160" y="-245" width="320" height="400" rx="34" fill="#FFC07A" /><rect x="-118" y="-205" width="236" height="110" rx="14" fill={K} /><path d="M-90 -150H40" stroke="#7BE08A" strokeWidth="20" strokeLinecap="round" />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <rect key={k} x={-112 + (k % 3) * 82} y={-68 + Math.floor(k / 3) * 66} width="60" height="46" rx="10" fill={K} />)}<path d="M-100 155H100V245L75 225L50 245L25 225L0 245L-25 225L-50 245L-75 225L-100 245Z" fill="#fff" /></g>},
  'cartera-amazon-alphabet': {tint: '#D6CE72', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#E8B27A" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#B5E853" /></g>},
  'cartera-sp500-90-bitcoin-10': {tint: '#FF9E8F', art: <g><path d="M0 0L0 -240A240 240 0 1 1 -141 -194Z" fill="#FF7A85" /><path d="M-10 -30L-151 -224A240 240 0 0 1 -10 -270Z" fill="#F7A83B" /></g>},
  'cartera-siete-magnificas': {tint: '#A9C4FF', art: <g><path d="M6 -13L6 -249A236 236 0 0 1 191 -160Z" fill="#E4E9F2" /><path d="M14 -3L198 -150A236 236 0 0 1 244 49Z" fill="#8FD0FF" /><path d="M11 9L241 61A236 236 0 0 1 113 221Z" fill="#B5E853" /><path d="M0 14L102 227A236 236 0 0 1 -102 227Z" fill="#E8B27A" /><path d="M-11 9L-113 221A236 236 0 0 1 -241 61Z" fill="#7BE08A" /><path d="M-14 -3L-244 49A236 236 0 0 1 -198 -150Z" fill="#7DA8FF" /><path d="M-6 -13L-191 -160A236 236 0 0 1 -6 -249Z" fill="#FF6B6B" /></g>},
  'cartera-sp500-80-oro-20': {tint: '#FF9F9A', art: <g><path d="M0 0L0 -240A240 240 0 1 1 -228 -74Z" fill="#FF7A85" /><path d="M-12 -16L-240 -90A240 240 0 0 1 -12 -256Z" fill="#FFD34D" /></g>},
  'cartera-visa-mastercard': {tint: '#C6B3E0', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#8EA2FF" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#FFC07A" /></g>},
  'cartera-netflix-disney': {tint: '#E79AC8', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#FF7083" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#C3A6FF" /></g>},
  costco: {tint: '#8CC8FF', art: <g><path d="M-245 -185H-175L-120 60H150" fill="none" stroke="#fff" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" /><path d="M-155 -120H235L185 20H-124Z" fill="#8CC8FF" /><path d="M-60 -120L-42 20M40 -120V20M140 -120L122 20M-140 -50H210" stroke={K} strokeWidth="14" /><circle cx="-85" cy="140" r="42" fill="#FFD34D" /><circle cx="125" cy="140" r="42" fill="#FFD34D" /></g>},
  'cartera-amd-nvidia': {tint: '#C9C97A', art: <g><path d="M-14 -240A240 240 0 0 0 -14 240Z" fill="#FF9A5C" /><path d="M14 -240A240 240 0 0 1 14 240Z" fill="#7BE08A" /></g>},
};
