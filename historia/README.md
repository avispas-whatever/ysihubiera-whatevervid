# ¿Y si hubiera…? · Historia

**Dirección actual (Carles, 24-12-2026):** 3D con el punto de vista que mejor cuente cada escena (cenital, travelling, contrapicado, general, primer plano…), un plano distinto por frase; la cámara fija detrás del protagonista era solo para el Titanic, y ningún personaje gira el cuello hacia atrás para mirar a cámara. Casi todo hechos objetivos y contrastados, con las etiquetas «Lo que pasó» e «Imaginado», y un único chascarrillo al final (uno como máximo; ninguno si no aporta, y no hace falta que sea el final). Temas con consecuencias enormes o catastróficas, y una parte imaginada larga que exagera cada vez más (el humor está en lo imposible, sin chistes explícitos). Nada de chistes recurrentes ni voces robóticas. El guion se le enseña antes de hacer el vídeo.
**Formato aprobado:** `videos/h05-titanic-subs-abajo.json`, con `layout: "subsBelow"` (subtítulos abajo, datos y etiquetas arriba, título inicial arriba); para un vídeo nuevo, copia ese JSON.
Versión previa: `videos/h04-titanic-luca.json` (`tone: "serio"`, narrado por Luca, de ElevenLabs; `h03` es el mismo sin voz). La grabación está en la carpeta del proyecto (`voces/elevenlabs/`, o la ruta de `VOCES_AUDIO`); `narration.clips` coloca cada corte. `h01` (línea) y `h02` (humor) son versiones descartadas.
Es `composition: "Comedia"` (`src/comedia/`): `world.ts` son los muñecos y el decorado, `state.ts` la animación y el JSON los textos y tiempos. El render completo tarda unos 12 minutos. Voces: `python3 audio/make_voices.py videos/x.json <carpeta voces>` antes del render (necesita Kokoro, ver `voces/` del repositorio); sin ellas, los personajes murmuran. Las normas de más abajo sobre real/imaginado y fuentes valen también aquí, salvo los colores de la línea.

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

## Piezas reutilizables para un vídeo nuevo

Colón (`videos/h06-colon.json`) es el ejemplo. Escenarios en `WORLDS` (`src/comedia/Comedia.tsx`): `bridge` (Titanic) y `ship` (nao de 1492).
- `src/comedia/puppet.ts`: personaje con colores, pelo y sombrero configurables; se mueve con giro de cabeza, cejas, boca y manos.
- `src/comedia/MapView.tsx`: mapas animados desde el campo `maps` del JSON (encuadre, rutas, lugares, medida y libro), sin tocar código. Mapa base en `land.json` (Natural Earth).
- `audio/make_soft.py` (la que usa `tone: "serio"`): música continua, sin cortes; `"music"` en el JSON elige `piano`, `marimba`, `noche`, `funk`, `aventura` (la elegida por Carles el 25-12-2026) o `tropical`. Temas delicados (11S, Chernóbil, covid, peste negra): `piano`. Cada corte de `narration.clips` admite `"file"`; el final común es `sigueme-luca.mp3`.
- `audio/make_serious.py` (antigua): sin `crash` en `cues`, usa `night`, `land`, `take2`, `dodge` y `punch`.
- Cámara libre por planos: `stage.ts` (`view`) y la lista `shotAt` de `dino.ts`, donde cada plano tiene nombre, inicio, posición y punto de mira. Es el modelo para los vídeos nuevos.
- Muchos escenarios en un vídeo: `roma.ts` (lista `SHOTS` con decorado, cielo, luz y cámara de cada plano) y `romaPiezas.ts` (personas con accesorios, vapor, tren, Coliseo, águila, globo terráqueo, multitudes).
- Voz: Luca (ElevenLabs, `tPj27q4aRdkqwcZ2tKGY`, `eleven_v4`), una sola toma. `narration.clips` se corta por los silencios.

## Portadas

Diseño aprobado por Carles el 24-12-2026. Datos en `videos/portadas.json`; `npm run portadas` crea `public/portadas/<id>.png` (1080×1920).
Todas llevan la pregunta con el tema en amarillo, el protagonista en 3D y el rumbo imaginado en aguamarina a trazos. Lo importante cabe entre y 240 y 1680, la parte que se ve en la cuadrícula del perfil.

Para un vídeo nuevo:

1. Añade una entrada a `videos/portadas.json`, su escena y cielo en `src/portada/scenes.ts` y su rumbo en `ROUTE` (`src/portada/Portada.tsx`). Ejecuta `npm run portadas`.
2. Pon `"cover": "portadas/<id>.png"` en el JSON del vídeo: la portada sale en el último medio segundo, después de `duration`.
3. `npm run render` imprime el `thumbnailOffset` que hay que poner en Buffer.
