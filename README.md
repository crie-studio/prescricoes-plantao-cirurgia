# Condutas e Receitas do Plantão

Extensão do Chrome (painel lateral) para o plantão de cirurgia: escolha a patologia ou a queixa e o texto da receita para casa sai pronto e já copiado, para colar na receita. Mesmo estilo do [Gerador de Exame Físico](https://github.com/crie-studio/gerador-exame-fisico).

- **23 receitas prontas:** queixas (dor, dor forte, náuseas), alta do PS (cólica biliar, diverticulite, hérnia, constipação, trauma leve, fratura de costela), proctologia, pele e partes moles e alta pós-operatória.
- Antes do texto, os remédios aparecem **por classe**, só as classes que o quadro usa (as outras ficam em "+ Outras classes de remédio"): toque para incluir, tirar ou trocar por um similar, e escolha a apresentação.
- **Alergias** (dipirona, anti-inflamatório, penicilina, sulfa): bloqueiam os remédios da classe e trocam pelo similar.
- Etiqueta **SUS** em cada remédio e apresentação que está na RENAME 2024 (conferida na 1ª edição, Portaria GM/MS nº 6.324/2024), e opção **Preferir versão do SUS**. Codeína aparece como "SUS só dor crônica" (componente especializado).
- Opção **Com orientações** acrescenta os cuidados e os sinais de alarme no fim do texto.
- Tramadol e codeína saem separados, como receita de controle especial.
- Doses para adultos, como ponto de partida: confira antes de assinar.

## Arquivos

- **Página web:** `index.html`, `app.js`, `styles.css` e os dados.
- **Dados para editar:** `data-receitas.js` (quadros, remédios de cada um e orientações) e `data-meds.js` (nomes, doses, posologias, classes, alergias e SUS).
- **Extensão do Chrome:** pasta `extensao/`. Download direto: https://tinyurl.com/condutas-receitas-zip. O pacote fica em `dist/condutas-receitas-extensao.zip`; instruções em `extensao/LEIA-ME.txt`. Página de download: `pagina-download/index.html` (publicada em https://claude.ai/artifact/NACiPuLs8SAzdGo4wGvSXa).
- Depois de mudar os arquivos da raiz, rode `scripts/build-extensao.sh` para atualizar a extensão e o `.zip`.
