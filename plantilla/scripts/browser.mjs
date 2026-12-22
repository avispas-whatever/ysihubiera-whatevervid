// Opcional: REMOTION_BROWSER=/ruta/a/chrome-headless-shell. Si no, Remotion descarga el suyo.
export const browserArgs = () => process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [];
