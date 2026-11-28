/* Condutas e Receitas — página de impressão
   Recebe os dados do painel pelo localStorage (e apaga em seguida); guarda na sessionStorage desta aba para sobreviver a um recarregar. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const doc = document.getElementById('doc');
  document.getElementById('pbtn').addEventListener('click', () => window.print());
  let d = null;
  try {
    const raw = localStorage.getItem('cr-print');
    if (raw) { sessionStorage.setItem('cr-print', raw); localStorage.removeItem('cr-print'); }
    d = JSON.parse(sessionStorage.getItem('cr-print') || 'null');
  } catch (e) { d = null; }
  if (!d) { doc.innerHTML = '<p class="empty">Nada para imprimir. Volte ao painel e toque em “Imprimir receita”.</p>'; return; }

  const D = d.doc || {};
  const head = (title, via) => `<header class="ph"><div class="serv"><b>${esc(D.serv)}</b>${D.end ? `<span>${esc(D.end)}</span>` : ''}</div>
      ${via ? `<span class="via">${esc(via)}</span>` : ''}</header><h1>${esc(title)}</h1>`;
  const pat = () => `<p class="pat"><span>Paciente</span><b>${esc(d.pat)}</b></p>`;
  const sign = () => `<footer class="pf"><div class="date"><span>Data</span><b>${esc(d.date)}</b></div>
      <div class="sig"><span class="line"></span><b>${esc(D.nome || 'Assinatura e carimbo')}</b>${D.crm ? `<span>CRM ${esc(D.crm)}</span>` : ''}</div></footer>`;
  const list = groups => groups.map(g => `<section class="grp"><h2>${esc(g.l)}</h2><ol>${g.its.map(i => `<li><span class="n">${i.n}.</span><div>
      <p class="ln"><b>${esc(i.nm)}</b>${i.q ? `<span class="dots"></span><span class="q">${esc(i.q)}</span>` : ''}</p>
      <p class="pos">${esc(i.pos)}</p></div></li>`).join('')}</ol></section>`).join('');
  const pages = [];

  /* receita simples: 2 vias quando tem antimicrobiano (a farmácia retém uma) */
  const edited = d.rxEdit != null;
  if (edited ? d.rxEdit.trim() : d.simple.length) {
    const body = edited ? `<pre class="edited">${esc(d.rxEdit)}</pre>` : list(d.simple);
    const vias = d.atb && !edited ? ['1ª via · farmácia', '2ª via · paciente'] : [null];
    vias.forEach(v => pages.push(`<article class="page">${head('Receituário', v)}${pat()}<div class="body">${body}</div>${sign()}</article>`));
  }

  /* controle especial: 2 vias com identificação do emitente, do comprador e do fornecedor */
  if (!edited && d.ctrl.length) {
    ['1ª via · retenção da farmácia', '2ª via · orientação ao paciente'].forEach(v => pages.push(`<article class="page ctrl">
      ${head('Receituário de controle especial', v)}
      <div class="box"><h3>Identificação do emitente</h3><p><span>Nome</span><b>${esc(D.nome)}</b></p>
        <p><span>CRM</span><b>${esc(D.crm)}</b></p><p><span>Endereço e telefone</span><b>${esc(D.end)}</b></p></div>
      ${pat()}<p class="pat"><span>Endereço</span><b></b></p>
      <div class="body">${list(d.ctrl)}</div>${sign()}
      <div class="boxes"><div class="box"><h3>Identificação do comprador</h3><p><span>Nome</span><b></b></p><p><span>RG</span><b></b></p>
        <p><span>Endereço</span><b></b></p><p><span>Telefone</span><b></b></p></div>
        <div class="box"><h3>Identificação do fornecedor</h3><p class="tall"><span>Assinatura do farmacêutico</span><b></b></p><p><span>Data</span><b></b></p></div></div>
    </article>`));
  }

  /* orientações ao paciente */
  const O = d.ori || { lines: [], alarm: [] };
  let ob = '';
  if (d.oriEdit != null) ob = d.oriEdit.trim() ? `<pre class="edited">${esc(d.oriEdit)}</pre>` : '';
  else {
    if (O.lines.length) ob += `<ul class="ori">${O.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
    if (O.alarm.length) ob += `<div class="alarm"><h2>Procure o pronto-socorro imediatamente se tiver</h2><ul>${O.alarm.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>`;
  }
  if (ob) pages.push(`<article class="page">${head('Orientações', null)}${pat()}<div class="body">${ob}</div>${sign()}</article>`);

  doc.innerHTML = pages.join('') || '<p class="empty">Nada para imprimir.</p>';
  document.title = d.pat ? 'Receita · ' + d.pat : 'Receita';
  if (!pages.length) return;
  const go = () => setTimeout(() => window.print(), 300);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
})();
