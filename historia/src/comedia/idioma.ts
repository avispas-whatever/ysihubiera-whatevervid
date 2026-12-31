// Idioma del vídeo («lang» en el JSON; español por defecto) para los rótulos dibujados dentro de las escenas y las etiquetas
export type Lang = 'es' | 'en';
let lang: Lang = 'es';
export const setLang = (l: Lang = 'es') => { lang = l; };
export const tr = (es: string, en: string) => (lang === 'en' ? en : es);
