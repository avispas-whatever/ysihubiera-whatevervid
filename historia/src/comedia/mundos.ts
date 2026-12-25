import {buildPangea} from './pangea';
import {buildSinLuna} from './sinluna';
import {buildGris} from './gris';
import {buildNeander} from './neander';
import {buildAzteca} from './azteca';
import {buildSovietica} from './sovietica';
// Mundos de la tanda de enero. Para añadir uno: su archivo y una línea aquí.
export const MUNDOS = {sovietica: buildSovietica, pangea: buildPangea, sinluna: buildSinLuna, gris: buildGris, neander: buildNeander, aztecas: buildAzteca};
export type Mundo = keyof typeof MUNDOS;
