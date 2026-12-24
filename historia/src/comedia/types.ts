export type Line = {from: number; to: number; who: 'hook' | 'narrator' | 'captain' | 'statue' | 'black'; text: string};
export type Comedy = {id: string; episode: string; duration: number; cues: Record<string, number>; lines: Line[]; audio?: string};
