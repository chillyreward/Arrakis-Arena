#!/usr/bin/env bash
# Builds the C++ engines to WebAssembly with clang. Needs clang (with the wasm32 target) and wasm-ld.
# Output goes to public/engines/ and is committed, so the app and its tests do not need a compiler.
set -euo pipefail
cd "$(dirname "$0")"
OUT=../public/engines
mkdir -p "$OUT"
for name in reversi sudoku; do
  clang++ --target=wasm32 -O3 -std=c++17 -fno-exceptions -fno-rtti -fno-threadsafe-statics \
    -nostdlib -ffreestanding -Wall -Wextra \
    -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all -Wl,-z,stack-size=262144 \
    -o "$OUT/$name.wasm" "$name.cpp"
  echo "built $OUT/$name.wasm ($(wc -c < "$OUT/$name.wasm") bytes)"
done
