"""Voz con ElevenLabs (plan de pago). Solo usa la biblioteca estándar de Python.

La clave no se lee ni se guarda aquí: es un secreto de red del entorno (sitio api.elevenlabs.io, cabecera
xi-api-key) y el proxy la añade a cada petición. No la pongas en el código, en una variable ni en el repositorio.

  python3 voces/elevenlabs.py --voces [--buscar NOMBRE]      lista las voces guardadas en la cuenta
  python3 voces/elevenlabs.py --voz VOICE_ID --guion guion.json --salida carpeta/
  guion.json: [{"id": "01", "texto": "...", "semilla": 1}]

Crea un MP3 por frase y duraciones.json. Cada frase gasta créditos: si el MP3 ya existe con el mismo
texto y los mismos ajustes, no se vuelve a pedir.
"""
import argparse
import hashlib
import json
import subprocess
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://api.elevenlabs.io"


def pedir(ruta, cuerpo=None):
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    peticion = urllib.request.Request(
        API + ruta, data=datos, headers={"Content-Type": "application/json", "User-Agent": "voces/1.0"}
    )
    try:
        with urllib.request.urlopen(peticion, timeout=180) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"ElevenLabs respondió {e.code}: {e.read().decode(errors='replace')[:500]}")


def segundos(archivo):
    orden = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(archivo)]
    return round(float(subprocess.run(orden, check=True, capture_output=True, text=True).stdout), 3)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--voces", action="store_true")
    p.add_argument("--buscar", default="")
    p.add_argument("--voz")
    p.add_argument("--modelo", default="eleven_v4")
    p.add_argument("--guion", type=Path)
    p.add_argument("--salida", type=Path)
    a = p.parse_args()

    if a.voces:
        consulta = {"page_size": 100}
        if a.buscar:
            consulta["search"] = a.buscar
        for v in json.loads(pedir("/v2/voices?" + urllib.parse.urlencode(consulta)))["voices"]:
            print(v["voice_id"], v["name"], v.get("labels") or "", sep="  ")
        return
    if not (a.voz and a.guion and a.salida):
        p.error("hacen falta --voz, --guion y --salida (o --voces)")

    a.salida.mkdir(parents=True, exist_ok=True)
    duraciones, gastados = {}, 0
    for f in json.loads(a.guion.read_text(encoding="utf-8")):
        cuerpo = {"text": f["texto"], "model_id": a.modelo, "language_code": "es", "seed": f.get("semilla", 1)}
        destino, marca = a.salida / f"{f['id']}.mp3", a.salida / f"{f['id']}.huella"
        huella = hashlib.sha256(json.dumps([a.voz, cuerpo], sort_keys=True).encode()).hexdigest()
        if not (destino.exists() and marca.exists() and marca.read_text() == huella):
            ruta = f"/v1/text-to-speech/{urllib.parse.quote(a.voz, safe='')}?output_format=mp3_44100_128"
            destino.write_bytes(pedir(ruta, cuerpo))
            marca.write_text(huella)
            gastados += len(f["texto"])
        duraciones[f["id"]] = segundos(destino)
        print(f"{destino}  {duraciones[f['id']]} s")
    (a.salida / "duraciones.json").write_text(json.dumps(duraciones, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Caracteres enviados: {gastados}")


if __name__ == "__main__":
    main()
