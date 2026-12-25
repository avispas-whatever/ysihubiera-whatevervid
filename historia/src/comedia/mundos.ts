import {buildAtlan} from './atlan';
import {buildTrueque} from './trueque';
import {buildFuego} from './fuego';
import {buildPetroleo} from './petroleo';
import {buildTesla} from './tesla';
import {buildBiblio} from './biblio';
import {buildNapoleon} from './napoleon';
import {buildBomba} from './bomba';
import {buildPeste} from './peste';
import {buildPangea} from './pangea';
import {buildSinLuna} from './sinluna';
import {buildGris} from './gris';
import {buildNeander} from './neander';
import {buildAzteca} from './azteca';
import {buildSovietica} from './sovietica';
// Mundos de la tanda de enero. Para añadir uno: su archivo y una línea aquí.
export const MUNDOS = {sovietica: buildSovietica, atlan: buildAtlan, trueque: buildTrueque, fuego: buildFuego, petro: buildPetroleo, tesla: buildTesla, biblio: buildBiblio, napo: buildNapoleon, bomba: buildBomba, peste: buildPeste, pangea: buildPangea, sinluna: buildSinLuna, gris: buildGris, neander: buildNeander, aztecas: buildAzteca};
export type Mundo = keyof typeof MUNDOS;
