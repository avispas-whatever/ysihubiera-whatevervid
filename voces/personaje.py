"""Un personaje habla en español con Chatterbox. Instalar antes con: bash voces/instalar.sh chatterbox

  personaje.py --referencia voces/personajes/capitan.wav --guion guion.json --salida carpeta/
  guion.json: [{"id": "01", "texto": "...", "expresividad": 0.7, "semilla": 1}]
  Crea un WAV por frase y duraciones.json. La referencia debe ser una voz inventada, nunca la de alguien sin su permiso.
"""
import argparse
import json
import os
import time
from pathlib import Path

import soundfile as sf
import torch
from chatterbox.models.s3gen import S3Gen
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

DIR = Path(os.environ.get("VOCES_DIR", Path.home() / ".voces")) / "chatterbox" / "modelo"

_cargar = S3Gen.load_state_dict


def _cargar_v3(self, estado, strict=True):
    # s3gen_v3 no guarda dos tablas fijas que el constructor ya calcula.
    r = _cargar(self, estado, strict=False)
    faltan = set(r.missing_keys) - {"tokenizer._mel_filters", "tokenizer.window"}
    if faltan or r.unexpected_keys:
        raise RuntimeError(f"Modelo incompatible: faltan {faltan}, sobran {r.unexpected_keys}")
    return r


S3Gen.load_state_dict = _cargar_v3


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--referencia", type=Path, required=True)
    p.add_argument("--guion", type=Path, required=True)
    p.add_argument("--salida", type=Path, required=True)
    a = p.parse_args()

    modelo = ChatterboxMultilingualTTS.from_local(DIR, "cpu")
    modelo.prepare_conditionals(str(a.referencia))
    a.salida.mkdir(parents=True, exist_ok=True)
    duraciones = {}
    for f in json.loads(a.guion.read_text(encoding="utf-8")):
        torch.manual_seed(f.get("semilla", 1))
        t = time.time()
        audio = modelo.generate(f["texto"], "es", exaggeration=f.get("expresividad", 0.7), cfg_weight=0.3)[0].numpy()
        destino = a.salida / f"{f['id']}.wav"
        sf.write(destino, audio, modelo.sr)
        duraciones[f["id"]] = round(len(audio) / modelo.sr, 3)
        print(f"{destino}  {duraciones[f['id']]} s (tardó {time.time() - t:.0f} s)", flush=True)
    (a.salida / "duraciones.json").write_text(json.dumps(duraciones, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
