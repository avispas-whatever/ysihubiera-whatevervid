"""Voz en español con Kokoro. Instalar antes con: bash voces/instalar.sh

Una frase:  kokoro.py --texto "¡Todo a babor!" --voz em_alex --salida frase.wav
Un guion:   kokoro.py --guion guion.json --salida carpeta/
  guion.json: [{"id": "01-capitan", "voz": "em_alex", "velocidad": 1.0, "texto": "..."}]
  Crea un WAV por frase y duraciones.json, con los segundos de cada una para montar la animación.
"""
import argparse
import json
import os
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

VOCES = ["em_alex", "em_santa", "ef_dora"]
DIR = Path(os.environ.get("VOCES_DIR", Path.home() / ".voces")) / "kokoro"


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    fuente = p.add_mutually_exclusive_group(required=True)
    fuente.add_argument("--texto")
    fuente.add_argument("--guion", type=Path)
    p.add_argument("--voz", choices=VOCES, default="em_alex")
    p.add_argument("--velocidad", type=float, default=1.0)
    p.add_argument("--salida", type=Path, required=True)
    a = p.parse_args()

    kokoro = Kokoro(str(DIR / "kokoro-v1.0.onnx"), str(DIR / "voices-v1.0.bin"))

    def grabar(texto, voz, velocidad, destino):
        if voz not in VOCES:
            raise SystemExit(f"Voz desconocida: {voz}. Opciones: {', '.join(VOCES)}")
        audio, hz = kokoro.create(texto, voice=voz, speed=velocidad, lang="es")
        destino.parent.mkdir(parents=True, exist_ok=True)
        sf.write(destino, audio, hz)
        segundos = round(len(audio) / hz, 3)
        print(f"{destino}  {segundos} s")
        return segundos

    if a.texto:
        grabar(a.texto, a.voz, a.velocidad, a.salida)
        return
    duraciones = {}
    for f in json.loads(a.guion.read_text(encoding="utf-8")):
        duraciones[f["id"]] = grabar(
            f["texto"], f.get("voz", a.voz), f.get("velocidad", a.velocidad), a.salida / f"{f['id']}.wav"
        )
    (a.salida / "duraciones.json").write_text(json.dumps(duraciones, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
