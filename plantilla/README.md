# ¿Y si hubiera? · La línea del dinero

Requisitos: Node 18+, Python 3 con `numpy` y `scipy`, ffmpeg.

    npm install
    npm run render -- videos/prototipo-sp500-250-2015.json   # vídeo en out/
    npm run sheet -- prototipo-sp500-250-2015                # hoja de contacto
    npm run validate                                         # revisa todos los JSON
    npm run batch                                            # renderiza todos
    npm run studio -- videos/mi-video.json                   # vista previa

Remotion descarga su navegador la primera vez. Para usar otro: `REMOTION_BROWSER=/ruta`.

## Vídeo nuevo
Copia un JSON de `videos/`, cambia `monthlyContribution`, `startYear`, `asset`, `assetName`, `hook` y `events`, y renderiza. No se tocan componentes.
Activos: `sp500` (desde 2011), `msciworld` (desde 2010), `nasdaq100` (desde 2015).

## Duración (norma)
El tiempo entre año y año es siempre el mismo, 1,38 s (`SEC_PER_YEAR` en `scripts/lib.mjs`), empiece cuando empiece el vídeo. No hay límite de duración: desde 2015 dura unos 22 s y desde 2010, unos 29 s (norma de Carles, 23-12-2026; sustituye al límite de 20 a 24 s).

## Empezar a mitad de año
Si el activo empezó a cotizar a mitad de año (PayPal, julio de 2015), añade `"startMonth": 7` al JSON y di el mes en el `hook`. La portada lo muestra sola y las estaciones siguen siendo cada enero.

## Portada (norma)
El último medio segundo de cada vídeo es la portada: nombre del activo en grande, su color y su dibujo, sin el resultado.
Buffer no admite subir una imagen aparte, así que la miniatura es ese fotograma. Al programar, pon siempre en el vídeo
`metadata.thumbnailOffset` con el valor que imprime `npm run render` (también está en `out/<id>.timeline.json`, `coverMs`).
La cuadrícula del perfil recorta a 3:4 (y 240–1680): el nombre se ajusta solo para verse entero.
Activo nuevo: añade su color y su dibujo en `src/coverArt.tsx`. Dibujos genéricos, nunca logotipos de marcas; `npm run validate` avisa si falta.

## Carpetas
- `src/` motor visual (Chart = línea y estaciones; Overlays = pregunta, billete, contador, panel, CTA)
- `src/types.ts` incluye `SAFE`, la zona que la interfaz de Instagram y TikTok no tapa (y 270–1440): no coloques nada fuera. Hasta el 23-12-2026 acababa en y 1248, el margen de Meta para anuncios; Carles pidió aprovechar más la parte baja
- Nada puede tapar la gráfica en ningún momento (petición de Carles, 23-12-2026). El hueco de arriba (y 366–644) lo ocupan por turnos la pregunta, el sello «APORTACIÓN MENSUAL», el contador y el panel final; los avisos de caídas van bajo los años y la pregunta final debajo de la leyenda, con la gráfica encogida para dejarle sitio. `Video.tsx` dibuja la gráfica por encima de todo; solo la portada la sustituye en el último medio segundo
  Comprobada también para TikTok el 22-12-2026: su columna de botones empieza hacia y 840 y ocupa unos 120-180 px a la derecha; por debajo de y 840 no pongas texto más allá de x 900
- `data/` series mensuales · `videos/` configuraciones · `audio/` sintonía · `scripts/` cálculo, validación y render

## Datos
Cierres mensuales en EUR de ETF de acumulación (SXR8, EUNL, SXRV), tomados de digrin.com el 22-12-2026.
Último mes cerrado: noviembre 2026. Es una sola fuente externa: contrasta los precios con el proveedor del ETF o tu bróker antes de publicar.
El precio ya descuenta la comisión interna del ETF; no incluye bróker ni impuestos.
La serie `sp500` empieza en 2011 porque antes hay un salto sospechoso (nov. 2010). Para empezar antes usa `sp500-spy` (desde diciembre de 2006): SPY en dólares con dividendos, pasado a euros; ver `contrastes/sp500.md`.

Los ejemplos 2 (2007) y 5 (2000) **no se pueden renderizar aún**: son anteriores a estos ETF.
Hace falta una serie de rentabilidad total en EUR; impórtala con `scripts/import-csv.py`. No se ha rellenado nada a mano.

## Música
`audio/make_music.py` genera la sintonía (130 BPM, phonk suave, motivo ding-dong) y la sincroniza con las estaciones.
El ding-dong es suave y suena una vez al llegar a cada estación (cada año nuevo), nunca en la salida, en el primer año ni en la llegada final (normas de Carles, 22 y 23-12-2026).
Para usar tu pista: guárdala en `public/audio/` y añade al JSON `"musicFile": "audio/mi-pista.mp3"`.
Se normaliza a -14 LUFS. Una pista propia no llevará los dings ni los cambios en crisis.

## Licencias
Montserrat (OFL). Remotion es gratuito para particulares y equipos pequeños; revisa su licencia si sois una empresa mayor.
