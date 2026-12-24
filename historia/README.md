# ¿Y si hubiera…? · Historia

Plantilla de la cuenta de historia alternativa. Es independiente de `../plantilla` (inversión): no comparten código.
Requisitos: Node 18+, Python 3 con `numpy` y `scipy`, ffmpeg.

    npm install
    npm run frames -- videos/h01-titanic.json            # hoja de fotogramas clave en out/
    npm run render -- videos/h01-titanic.json            # vídeo en out/; imprime el thumbnailOffset para Buffer
    npm run logos                                        # redibuja los logos (necesita Playwright)

Si Remotion no puede descargar su navegador: `REMOTION_BROWSER=/ruta/a/chrome-headless-shell`.

## Normas
- 1080×1920, 30 fps, sin voz. Textos dentro de `SAFE` (`src/theme.ts`); por debajo de y 840, nada más allá de x 900.
- Lo real va en coral, con línea continua y la etiqueta «Lo que pasó». Lo inventado va en aguamarina, a trazos y con la etiqueta «Imaginado». Nunca se mezclan en un mismo texto sin etiqueta.
- Cada dato real se contrasta y se guarda en `fuentes/<id>.md`; sin ese archivo no se renderiza.
- Dibujos propios: nada de fotos, fotogramas ni logotipos con derechos.
- El último medio segundo es la portada.

## Vídeo nuevo
1. `videos/<id>.json`: textos, tiempos (`cues`, en segundos) y votación.
2. `fuentes/<id>.md`.
3. Escena en `src/episodes/`, registrada en `SCENES` (`src/Video.tsx`). Cada historia necesita su dibujo.
4. La música (`audio/make_music.py`, 120 BPM) se sincroniza con los `cues`: usa los mismos nombres.
