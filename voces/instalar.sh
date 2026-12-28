#!/usr/bin/env bash
# Instala las voces gratuitas fuera del repositorio (los modelos pesan demasiado para subirlos).
# Uso: bash voces/instalar.sh [kokoro] [chatterbox] [qwen]     Sin argumentos instala solo Kokoro.
# Carpeta de destino: $VOCES_DIR (por defecto ~/.voces)
set -euo pipefail
DIR="${VOCES_DIR:-$HOME/.voces}"

github() { # url archivo sha256
  local f="$DIR/kokoro/$2"
  if ! echo "$3  $f" | sha256sum -c --status 2>/dev/null; then
    curl -fsSL --retry 3 -o "$f" "$1/$2"
    echo "$3  $f" | sha256sum -c --quiet
  fi
}

hf() { # repo revision archivo destino
  [ -s "$4" ] && return 0
  mkdir -p "$(dirname "$4")"
  curl -fsSL --retry 5 --retry-delay 5 -o "$4.parcial" "https://huggingface.co/$1/resolve/$2/$3"
  mv "$4.parcial" "$4"
}

kokoro() {
  mkdir -p "$DIR/kokoro"
  [ -x "$DIR/kokoro/venv/bin/python" ] || uv venv -q -p 3.12 "$DIR/kokoro/venv"
  uv pip install -q --python "$DIR/kokoro/venv/bin/python" kokoro-onnx==0.6.1 soundfile==0.14.0

  local URL=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
  github "$URL" kokoro-v1.0.onnx 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5
  github "$URL" voices-v1.0.bin  bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
}

# Chatterbox en español de España: habla con la voz de un WAV de referencia (unos 3 GB más Python).
chatterbox() {
  local D="$DIR/chatterbox" M="$DIR/chatterbox/modelo"
  local BASE=ResembleAI/chatterbox RB=5bb1f6ee58e50c3b8d408bc82a6d3740c2db6e18
  local ES=ResembleAI/Chatterbox-Multilingual-es-es RE=7262b364e3222ba9446c9289e7485eadc47ed902
  mkdir -p "$M"
  [ -x "$D/venv/bin/python" ] || uv venv -q -p 3.11 "$D/venv"
  # setuptools<81: la marca de agua necesita pkg_resources
  uv pip install -q --python "$D/venv/bin/python" chatterbox-tts==0.1.7 "setuptools<81"
  hf $BASE $RB ve.pt "$M/ve.pt"
  hf $BASE $RB conds.pt "$M/conds.pt"
  hf $BASE $RB Cangjie5_TC.json "$M/Cangjie5_TC.json"
  hf $ES $RE grapheme_mtl_merged_expanded_v1.json "$M/grapheme_mtl_merged_expanded_v1.json"
  # chatterbox-tts busca los modelos con estos nombres
  hf $ES $RE t3_es_es.safetensors "$M/t3_mtl23ls_v2.safetensors"
  hf $ES $RE s3gen_v3.pt "$M/s3gen.pt"
}

# Qwen3-TTS VoiceDesign: inventa una voz a partir de una descripción (unos 4,5 GB más Python).
qwen() {
  local D="$DIR/qwen" R=Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign V=5ecdb67327fd37bb2e042aab12ff7391903235d3 f
  mkdir -p "$D"
  [ -x "$D/venv/bin/python" ] || uv venv -q -p 3.12 "$D/venv"
  uv pip install -q --python "$D/venv/bin/python" qwen-tts==0.1.1 torch==2.16.0 torchaudio==2.11.1
  for f in config.json generation_config.json merges.txt preprocessor_config.json tokenizer_config.json vocab.json \
    model.safetensors speech_tokenizer/{config.json,configuration.json,preprocessor_config.json,model.safetensors}; do
    hf $R $V "$f" "$D/modelo/$f"
  done
}

[ $# -gt 0 ] || set -- kokoro
for motor in "$@"; do
  case "$motor" in
    kokoro|chatterbox|qwen) "$motor"; echo "Instalado: $motor en $DIR/$motor" ;;
    *) echo "Motor desconocido: $motor (kokoro, chatterbox, qwen)" >&2; exit 1 ;;
  esac
done
