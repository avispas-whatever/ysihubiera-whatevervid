# Voces

Voces gratuitas en español para los vídeos de historia. **Los vídeos de inversión van sin voz.**

Los modelos no se suben al repositorio: se reinstalan en cada espacio de trabajo con
`bash voces/instalar.sh qwen` (o `kokoro`, `chatterbox`, o varios a la vez).
Qwen y Chatterbox necesitan que el entorno permita `huggingface.co` y `us.aws.cdn.hf.co`.

| Motor | Para qué | Tiempo para 10 s de audio (4 núcleos, sin GPU) | Licencia del modelo |
| --- | --- | --- | --- |
| Qwen3-TTS | Inventar una voz describiéndola, con emoción | unos 50 s | [Apache 2.0](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) |
| Chatterbox | Repetir siempre la misma voz inventada | unos 90 s | [MIT](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-es-es) |
| Kokoro | Rapidez; voces fijas, sin emoción | unos 4 s | [Apache 2.0](https://huggingface.co/hexgrad/Kokoro-82M) |

Las tres licencias permiten uso comercial. Chatterbox añade una marca de agua inaudible; no se quita.

## Uso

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

## ElevenLabs (de pago)

`voces/elevenlabs.py` necesita el plan Starter o superior: el gratis no permite uso comercial ni usar por API las voces
de su biblioteca. La clave es un secreto de red del entorno y el programa nunca la ve. Pendiente de probar con una clave real.

```bash
python3 voces/elevenlabs.py --voces
python3 voces/elevenlabs.py --voz VOICE_ID --guion guion.json --salida carpeta/
```

## Avisos

- **Comprueba siempre las frases cortas** con una transcripción automática. En la prueba, Chatterbox añadió palabras
  o pronunció mal en 2 de 3 intentos de «Mierda, me voy a chocar.». Se arregla cambiando la semilla.
- En Qwen la voz puede cambiar entre frases. Genera juntas las frases de un personaje en un mismo texto, o usa Chatterbox.
- No los ejecutes a la vez: compiten por los núcleos y tardan muchísimo más.
- `personajes/` guarda solo voces inventadas. No clonar la voz de ninguna persona real sin su permiso.
  `capitan.wav` se creó con Qwen3-TTS a partir de una descripción.
