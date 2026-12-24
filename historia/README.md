# ¿Y si hubiera…? · Historia

**Dirección actual (Carles, 24-12-2026):** humor en 3D, no divulgación. Plano desde detrás del protagonista, narrador en tercera persona, algún taco suelto, choque → rebobinado → versión alternativa → giro absurdo final que invite a comentar. No hace falta rigor histórico. Lo agradable a la vista manda.
Es `composition: "Comedia"` (`src/comedia/`, ejemplo `videos/h02-titanic-capitan.json`): `world.ts` son los muñecos y el decorado, `state.ts` la animación y el JSON los textos y tiempos. El render completo tarda unos 12 minutos. Voces: `python3 audio/make_voices.py videos/x.json <carpeta voces>` antes del render (necesita Kokoro, ver `voces/` del repositorio); sin ellas, los personajes murmuran. Las normas de más abajo sobre real/imaginado y fuentes son del primer estilo (`h01`), que a Carles no le convenció.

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
