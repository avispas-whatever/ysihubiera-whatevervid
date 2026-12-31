import React from 'react';
import {clamp, ease} from '../theme';
// Página de cuaderno con un dibujo que se traza solo. Dibujo propio, no copia el modelo original de 1982.
const INK = '#2B3350', PEN = '#C8432B';
const BODY = [
  'M430 640C425 540 480 470 560 470C650 470 700 545 690 640C685 700 640 745 560 748C485 745 436 700 430 640Z', // cabeza
  'M520 742C522 775 518 800 500 815C450 835 428 870 424 930C420 985 440 1030 470 1050', 'M605 742C603 775 608 800 626 815C676 835 700 870 704 930C706 985 688 1030 656 1050', 'M470 1050C455 1100 460 1140 440 1175H505C512 1130 530 1095 562 1085C595 1095 615 1130 622 1175H688C668 1140 672 1100 656 1050',
  'M428 880C380 910 345 960 338 1015M338 1015L312 1048M338 1015L336 1058M338 1015L362 1050', 'M700 880C748 905 790 880 812 830M812 830L800 788M812 830L838 796M812 830L852 828',
];
const line = (s: number, a: number, d: number) => ({strokeDasharray: 1, strokeDashoffset: 1 - clamp((s - a) / d)});
export const Sketch: React.FC<{s: number; brainAt: number}> = ({s, brainAt}) => {
  const b = ease((s - brainAt) / 0.4), pulse = 1 + 0.03 * Math.sin(s * 6) * b;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, background: '#5B3A24'}}>
      <g transform={`translate(540 960) rotate(${-1.6 + 0.5 * Math.sin(s * 0.7)}) scale(${1 + 0.012 * s}) translate(-540 -960)`}>
        <rect x="40" y="120" width="1000" height="1660" rx="16" fill="#F7EFD9" stroke="#3A2414" strokeWidth="8" />
        {Array.from({length: 27}, (_, i) => <path key={i} d={`M44 ${240 + i * 57}H1036`} stroke="#A9C3D9" strokeWidth="3" opacity=".7" />)}<path d="M150 124V1776" stroke="#E08A7A" strokeWidth="4" opacity=".8" />
        <g transform="translate(54 150) scale(.86)">
        <g fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">{BODY.map((d, i) => <path key={i} d={d} pathLength={1} {...line(s, 0.3 + i * 0.45, 0.8)} fill={s > 3 ? '#8DB58A55' : 'none'} />)}</g>
        <g opacity={ease((s - 1.2) / 0.3)}>{[498, 622].map((x, i) => <g key={x}><ellipse cx={x} cy="632" rx="42" ry="50" fill="#F4C95D" stroke={INK} strokeWidth="9" transform={`rotate(${i ? -14 : 14} ${x} 632)`} /><ellipse cx={x} cy="632" rx="9" ry="36" fill={INK} /></g>)}<path d="M515 712Q560 730 606 712M546 684V690M574 684V690" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" /></g>
        <g opacity={b} transform={`translate(560 520) scale(${pulse * (0.6 + 0.4 * b)})`}><path d="M-88 34C-112 8 -96 -30 -64 -32C-58 -62 -14 -70 0 -48C16 -70 60 -60 64 -32C98 -28 110 8 88 34C60 52 -60 52 -88 34Z" fill="#F2A0A8" stroke={PEN} strokeWidth="8" /><path d="M0 -46V40M-58 -8Q-34 -22 -26 6M58 -8Q34 -22 26 6" fill="none" stroke={PEN} strokeWidth="7" strokeLinecap="round" /></g>
        <g fill="none" stroke={PEN} strokeWidth="8" strokeLinecap="round"><path d="M250 560C320 520 370 520 420 545M420 545L396 522M420 545L390 556" pathLength={1} opacity={b} /></g>
        <g fontWeight="900" fontSize="42" fill={PEN}><text x="172" y="620" opacity={b}>¡Cerebro</text><text x="172" y="668" opacity={b}>enorme!</text><text x="742" y="960" opacity={ease((s - 3.2) / 0.3)}>Tres</text><text x="742" y="1008" opacity={ease((s - 3.2) / 0.3)}>dedos</text></g>
        </g>
      </g>
    </svg>
  );
};
