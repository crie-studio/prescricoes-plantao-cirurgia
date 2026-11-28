# Condutas e Receitas do Plantão

Extensão do Chrome (painel lateral) para o plantão de cirurgia: escolha o quadro e, em poucos toques, saem a **conduta** para o prontuário, a **receita para casa** e as **orientações ao paciente**. Mesmo estilo do [Gerador de Exame Físico](https://github.com/crie-studio/gerador-exame-fisico).

- **Etapas:** Paciente (alergias e restrições) → Conduta → Receita → Orientações → texto pronto, já copiado.
- **25 quadros prontos:** alta do PS (cólica biliar, diverticulite, hérnia, trauma leve, fratura de costela…), proctologia, pele e partes moles, alta pós-operatória e internação (só conduta), além da receita livre.
- **Alergias:** dipirona, AINE, penicilina, sulfa e gestação trocam ou retiram os remédios da receita, com aviso.
- **Impressão em A4:** receita simples (2 vias se houver antibiótico), receituário de controle especial em 2 vias (tramadol, codeína) e folha de orientações.
- Doses para adultos, como ponto de partida: confira antes de assinar.

## Arquivos

- **Página web:** `index.html` e os arquivos `.js`/`.css` da raiz.
- **Extensão do Chrome:** pasta `extensao/`. Download direto: https://tinyurl.com/condutas-receitas-zip. Página de download: `pagina-download/index.html` (publicada em https://claude.ai/artifact/NACiPuLs8SAzdGo4wGvSXa). O pacote pronto fica em `dist/condutas-receitas-extensao.zip`; as instruções de instalação estão em `extensao/LEIA-ME.txt`.
- Dados para editar: `data-meds.js` (remédios e doses) e `data-quadros.js` (condutas, orientações e quadros).
- Depois de mudar os arquivos da raiz, rode `scripts/build-extensao.sh` para atualizar a extensão e o `.zip`.
