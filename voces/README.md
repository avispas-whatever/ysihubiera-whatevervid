# Voces

Voces en español para los vídeos de historia. **Los vídeos de inversión van sin voz.**

## Vía principal: ElevenLabs

Carles tiene el plan Starter, que permite uso comercial, y el conector de ElevenLabs activo. No hace falta ninguna clave.

| Voz | `voice_id` | Acento |
| --- | --- | --- |
| Luca | `tPj27q4aRdkqwcZ2tKGY` | español peninsular |
| Marto | `ojGau167OE7nUATM1xDa` | español de México |

1. Cierra antes el guion: cada generación gasta créditos (un párrafo de 14 s costó 115).
2. Llama a `creative_generate_speech` con `model_id: eleven_v4`, el `voice_id` y **`generations_count: 1`**
   (por defecto hace 2 tomas y cobra las dos). Con `estimate_only: true` da el coste sin generar.
3. Consulta `creative_get_flow_run_status` con el `flow_id` y los `session_ids` hasta que termine. No repitas la
   generación para reintentar: se cobra otra vez. El resultado trae los tiempos de cada palabra, útiles para los subtítulos.
4. Descarga con `fallback_download_url` (storage.googleapis.com). `elevenlabsusercontent.com` está bloqueado en el entorno.
5. Guarda el audio en `/mnt/project-files/voces/elevenlabs/` para reutilizarlo sin volver a pagar.

## Alternativa gratuita

A Carles las voces gratuitas que oyó le sonaron robóticas. Quedan como reserva.

Los modelos no se suben al repositorio: se reinstalan en cada espacio de trabajo con
`bash voces/instalar.sh qwen` (o `kokoro`, `chatterbox`, o varios a la vez).
Qwen y Chatterbox necesitan que el entorno permita `huggingface.co` y `us.aws.cdn.hf.co`.

| Motor | Para qué | Tiempo para 10 s de audio (4 núcleos, sin GPU) | Licencia del modelo |
| --- | --- | --- | --- |
| Qwen3-TTS | Inventar una voz describiéndola, con emoción | unos 50 s | [Apache 2.0](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) |
| Chatterbox | Repetir siempre la misma voz inventada | unos 90 s | [MIT](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-es-es) |
| Kokoro | Rapidez; voces fijas, sin emoción | unos 4 s | [Apache 2.0](https://huggingface.co/hexgrad/Kokoro-82M) |

Las tres licencias permiten uso comercial. Chatterbox añade una marca de agua inaudible; no se quita.

### Uso

```bash
V=~/.voces
$V/qwen/venv/bin/python voces/inventar.py --descripcion "Voz masculina grave y ronca de capitán, español de España, en pánico" \
  --texto "Mierda, me voy a chocar." --salida frase.wav
$V/chatterbox/venv/bin/python voces/personaje.py --referencia voces/personajes/capitan.wav --guion guion.json --salida carpeta/
$V/kokoro/venv/bin/python voces/kokoro.py --guion guion.json --salida carpeta/
```

`guion.json` es una lista de frases. Los dos programas con guion crean un WAV por frase y
`duraciones.json`, con los segundos de cada una para cuadrar la animación.

- Kokoro: `[{"id": "01", "voz": "em_alex", "velocidad": 1.1, "texto": "..."}]`. Voces: `em_alex`, `em_santa`, `ef_dora`.
- Chatterbox: `[{"id": "01", "texto": "...", "expresividad": 0.7, "semilla": 1}]`.

### Avisos

- **Comprueba siempre las frases cortas** con una transcripción automática. En la prueba, Chatterbox añadió palabras
  o pronunció mal en 2 de 3 intentos de «Mierda, me voy a chocar.». Se arregla cambiando la semilla.
- En Qwen la voz puede cambiar entre frases. Genera juntas las frases de un personaje en un mismo texto, o usa Chatterbox.
- No los ejecutes a la vez: compiten por los núcleos y tardan muchísimo más.
- `personajes/` guarda solo voces inventadas. No clonar la voz de ninguna persona real sin su permiso.
  `capitan.wav` se creó con Qwen3-TTS a partir de una descripción.
