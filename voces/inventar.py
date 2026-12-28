"""Inventa una voz a partir de una descripción con Qwen3-TTS. Instalar antes con: bash voces/instalar.sh qwen

  inventar.py --descripcion "Voz masculina grave y ronca, acento castellano, pomposa" --texto "..." --salida voz.wav
  Cada semilla da una voz distinta. Guarda la elegida en voces/personajes/ y úsala con personaje.py.
"""
import argparse
import os
from pathlib import Path

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

DIR = Path(os.environ.get("VOCES_DIR", Path.home() / ".voces")) / "qwen" / "modelo"


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--descripcion", required=True)
    p.add_argument("--texto", required=True)
    p.add_argument("--semilla", type=int, default=1)
    p.add_argument("--salida", type=Path, required=True)
    a = p.parse_args()

    modelo = Qwen3TTSModel.from_pretrained(str(DIR), device_map="cpu", dtype=torch.bfloat16)
    torch.manual_seed(a.semilla)
    # 12,5 pasos por segundo de audio: tope de unos 60 s para que nunca se quede hablando sin fin.
    audios, hz = modelo.generate_voice_design(
        text=a.texto, language="Spanish", instruct=a.descripcion, max_new_tokens=750
    )
    a.salida.parent.mkdir(parents=True, exist_ok=True)
    sf.write(a.salida, audios[0], hz)
    print(f"{a.salida}  {len(audios[0]) / hz:.1f} s")


if __name__ == "__main__":
    main()
