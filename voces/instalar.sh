#!/usr/bin/env bash
# Instala las voces gratuitas fuera del repositorio (los modelos pesan demasiado para subirlos).
# Uso: bash voces/instalar.sh            Carpeta de destino: $VOCES_DIR (por defecto ~/.voces)
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
DIR="${VOCES_DIR:-$HOME/.voces}"
mkdir -p "$DIR/kokoro"

[ -x "$DIR/kokoro/venv/bin/python" ] || uv venv -q -p 3.12 "$DIR/kokoro/venv"
uv pip install -q --python "$DIR/kokoro/venv/bin/python" kokoro-onnx==0.6.1 soundfile==0.14.0

URL=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
bajar() { # archivo sha256
  local f="$DIR/kokoro/$1"
  if ! echo "$2  $f" | sha256sum -c --status 2>/dev/null; then
    curl -fsSL --retry 3 -o "$f" "$URL/$1"
    echo "$2  $f" | sha256sum -c --quiet
  fi
}
bajar kokoro-v1.0.onnx 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5
bajar voices-v1.0.bin  bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d

echo "Listo. Prueba: $DIR/kokoro/venv/bin/python $AQUI/kokoro.py --texto 'Hola' --salida hola.wav"
