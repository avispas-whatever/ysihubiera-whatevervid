import {buildAzteca} from './azteca';
import {buildSovietica} from './sovietica';
// Mundos de la tanda de enero. Para añadir uno: su archivo y una línea aquí.
export const MUNDOS = {sovietica: buildSovietica, aztecas: buildAzteca};
export type Mundo = keyof typeof MUNDOS;
