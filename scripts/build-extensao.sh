#!/usr/bin/env bash
# Copia os arquivos do app para a pasta extensao/ e gera o .zip para instalar no Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
FILES="styles.css data-meds.js data-receitas.js app.js"
for f in $FILES; do cp "$f" extensao/; done
mkdir -p dist
rm -f dist/condutas-receitas-extensao.zip
(cd extensao && zip -qr ../dist/condutas-receitas-extensao.zip . -x '.*')
echo "Pronto: dist/condutas-receitas-extensao.zip"
