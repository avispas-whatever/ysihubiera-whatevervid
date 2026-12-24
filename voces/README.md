# Voces

Voces gratuitas en español para los vídeos de historia. **Los vídeos de inversión van sin voz.**

Los modelos no se suben al repositorio. En cada espacio de trabajo nuevo:

```bash
bash voces/instalar.sh
PY=~/.voces/kokoro/venv/bin/python
$PY voces/kokoro.py --texto "¡Todo a babor!" --voz em_alex --salida frase.wav
$PY voces/kokoro.py --guion guion.json --salida carpeta/
```

`guion.json` es una lista de frases: `[{"id": "01-capitan", "voz": "em_alex", "velocidad": 1.1, "texto": "..."}]`.
Sale un WAV por frase y `duraciones.json` con los segundos de cada una, para cuadrar la animación.

## Kokoro

- Voces en español: `em_alex` y `em_santa` (masculinas), `ef_dora` (femenina).
- Medido con 4 núcleos y sin tarjeta gráfica: unos 3 s para 7 s de audio.
- No admite instrucciones de emoción. El tono se ajusta con la puntuación y la velocidad.
- Licencia del modelo: [Apache 2.0](https://huggingface.co/hexgrad/Kokoro-82M), permite uso comercial.
  `kokoro-onnx` es [MIT](https://github.com/thewh1teagle/kokoro-onnx/blob/main/LICENSE).

## Norma

No clonar la voz de ninguna persona real sin su permiso.
