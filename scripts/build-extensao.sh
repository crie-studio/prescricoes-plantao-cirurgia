#!/usr/bin/env bash
# Copia os arquivos do app para a pasta extensao/ e gera o .zip para instalar no Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
FILES="styles.css data-meds.js data-quadros.js app-core.js ui-base.js ui-steps.js nav.js imprimir.html imprimir.css imprimir.js"
for f in $FILES; do cp "$f" extensao/; done
mkdir -p dist
rm -f dist/condutas-receitas-extensao.zip
(cd extensao && zip -qr ../dist/condutas-receitas-extensao.zip . -x '.*')
echo "Pronto: dist/condutas-receitas-extensao.zip"
