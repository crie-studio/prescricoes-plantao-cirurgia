/* Condutas e Receitas — telas: paciente, conduta, receita, catálogo, orientações e texto final */

const VIA_L = { oral: 'Uso oral', topico: 'Uso tópico', externo: 'Uso externo' };

/* ---------- paciente: porteira "sem restrições" ou alergias ---------- */
function pacView() {
  const none = !S.restr.length;
  const card = qcard(STEP.pac[0], stepEyebrow('pac'), STEP.pac[2],
    '<p class="qc-note">Marque o que vale para este paciente: a receita do quadro é ajustada sozinha.</p>');
  const tiles = optTiles(RESTR.map(r => {
    const on = S.restr.includes(r.id);
    return { attrs: `data-restr="${r.id}"`, label: r.l, sub: r.sub, on, cls: 'multi', sev: on ? 'r' : 'n' };
  }));
  const go = none ? '' : contTile(S.returnToEnd ? 'Voltar ao texto final' : `Continuar com ${S.restr.length > 1 ? 'as restrições' : 'a restrição'}`);
  return `<div class="bento">${card}
    ${primaryTile('data-act="norestr"', '✓ Padrão do quadro', 'Sem alergias ou restrições', 'Segue com a receita padrão', none)}
    ${tiles}${go}</div>`;
}

/* ---------- conduta ---------- */
function condView() {
  const q = S.q, int = q.type === 'int', cards = [];
  if (q.hd.length > 1) {
    cards.push(gcard('Hipótese diagnóstica', `<div class="chips">${q.hd.map((h, i) =>
      chip(`data-hd="${i}"`, h.l, S.hd === i)).join('')}</div>`));
  }
  q.cg.forEach(g => cards.push(gcard(g.l, `<div class="chips">${g.o.map(o =>
    chip(`data-cg="${g.id}" data-o="${o.id}"`, o.l, condOn(g, o.id))).join('')}</div>`, { hint: g.one ? '' : 'vários' })));
  const des = Object.keys(DES).filter(k => !int || ['obs', 'int', 'cc', 'transf'].includes(k));
  cards.push(gcard('Desfecho', `<div class="chips">${des.map(k => chip(`data-des="${k}"`, DES[k][0], S.des === k)).join('')}</div>`));
  if (!int) {
    cards.push(gcard('Atestado', `<div class="chips">${ATEST.map(n =>
      chip(`data-atest="${n}"`, `${n} ${n > 1 ? 'dias' : 'dia'}`, S.atest === n)).join('')}</div>`, { hint: 'opcional' }));
  }
  const enc = Object.keys(ENC).filter(k => ENC[k][2] === (int ? 'i' : 'a'));
  cards.push(gcard(int ? 'Comunicação' : 'Encaminhamento e retorno', `<div class="chips">${enc.map(k =>
    chip(`data-enc="${k}"`, ENC[k][0], S.enc.includes(k))).join('')}</div>`, { hint: 'vários' }));
  const free = `<label class="tile gcard free" style="--d:4;--m:2" for="free-cond"><span class="gc-l">Outra conduta</span>
    <input id="free-cond" data-free="cond" type="text" autocomplete="off" placeholder="Texto livre, entra como mais um item" value="${esc(S.condFree)}"></label>`;
  const hd = hdText();
  const card = qcard(STEP.cond[0], stepEyebrow('cond'), STEP.cond[2],
    (hd ? `<p class="qc-prev">${esc(hd)}</p>` : '') + '<p class="qc-note">Já vem marcado o padrão do quadro. Toque para tirar ou incluir.</p>');
  return `<div class="bento secgrid">${card}${cards.join('')}${free}${contTile(nextLabel('cond'))}</div>
    ${accel([['condreset', 'Voltar ao padrão do quadro']])}`;
}

/* ---------- receita ---------- */
function rxCard(it, i) {
  const P = medP(it), M = MEDS[it.m], open = S.rxOpen === i, blk = itemBlock(it), q = qtyText(it);
  const adjustable = M.ap.length > 1 || !P.pos;
  let rows = '';
  if (open) {
    const r = [];
    if (M.ap.length > 1) r.push(['Apresentação', M.ap.map(a => chip(`data-rxap="${a.id}" data-i="${i}"`, a.l, it.ap === a.id)).join('')]);
    if (!P.pos) {
      r.push(['Intervalo', [6, 8, 12, 24].map(h => chip(`data-rxfr="${h}" data-i="${i}"`, h === 24 ? '1x ao dia' : `${h}/${h} h`, it.fr === h)).join('')]);
      r.push(['Duração', [0, 3, 5, 7, 10, 14].map(d => chip(`data-rxd="${d}" data-i="${i}"`, d ? `${d} dias` : 'Sem prazo', it.dias === d)).join('')]);
      if (P.prn) r.push(['Quando', chip(`data-rxprn="1" data-i="${i}"`, cap(P.prn), it.prn)]);
    }
    rows = r.map(([l, c]) => `<div class="rx-row"><span class="gc-sl">${l}</span><div class="chips">${c}</div></div>`).join('');
  }
  const tag = P.ctrl ? 'Controle especial · 2 vias' : P.atb ? 'Antimicrobiano · 2 vias' : '';
  return `<div class="tile gcard rxcard${blk ? ' blocked' : ''}${open ? ' open' : ''}" style="--d:4;--m:2">
    <div class="rx-head"><div class="rx-nm"><b>${esc(P.nm)}</b><span>${esc([VIA_L[viaOf(it)], q].filter(Boolean).join(' · '))}${tag ? ` · <em>${tag}</em>` : ''}</span></div>
      <button class="x" data-rxdel="${i}" aria-label="Tirar ${esc(M.n)} da receita" title="Tirar da receita">×</button></div>
    <p class="rx-pos">${esc(posText(it))}</p>
    ${blk ? `<p class="rx-warn">Atenção: conflita com “${esc(RL[blk].l)}”.</p>` : ''}
    ${rows}
    ${adjustable ? `<button class="rx-adj" data-rxopen="${i}" aria-expanded="${open}">${open ? 'Pronto' : P.pos ? 'Trocar apresentação' : 'Ajustar dose, intervalo ou duração'}</button>` : ''}
  </div>`;
}
function rxView() {
  const restr = S.restr.length ? 'Restrições: ' + S.restr.map(r => RL[r].l).join(' · ') + '.' : 'Sem restrições marcadas.';
  const card = qcard(STEP.rx[0], stepEyebrow('rx'), STEP.rx[2], `<p class="qc-note">${esc(restr)}</p>`);
  const subs = S.subs.length ? `<div class="tile warnbox" style="--d:4;--m:2"><p class="eyebrow">Ajustado pelas restrições</p>
    <ul>${S.subs.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : '';
  const items = S.rx.length ? S.rx.map(rxCard).join('')
    : '<div class="tile gcard" style="--d:4;--m:2"><p class="hint">Nenhum remédio na receita ainda. Use as sugestões ou o catálogo.</p></div>';
  const sug = S.q.sug.filter(m => !inRx(m));
  const sugCard = sug.length ? gcard('Sugestões para o quadro', `<div class="chips">${sug.map(m =>
    chip(`data-addm="${m}"`, '+ ' + MEDS[m].n, false, medBlock(m) ? 'sev-r' : 'add')).join('')}</div>`, { hint: 'um toque adiciona' }) : '';
  const add = `<button class="tile opt addmed" style="--d:4;--m:2" data-act="cat"><span class="t-label">+ Catálogo de remédios</span>
    <span class="t-sub">${Object.keys(MEDS).length} opções, com busca</span></button>`;
  return `<div class="bento secgrid">${card}${subs}${items}${sugCard}${add}${contTile(nextLabel('rx'))}</div>
    ${accel([S.q.rx.length ? ['rxreset', 'Voltar ao padrão'] : null, S.rx.length ? ['rxclear', 'Limpar receita'] : null])}`;
}

/* ---------- catálogo ---------- */
function catView() {
  const search = `<label class="search in-card" for="msearch"><span class="sr">Buscar remédio</span>
    <input id="msearch" data-search="med" type="search" autocomplete="off" placeholder="Buscar remédio"></label>`;
  const card = qcard('+', 'Receita · ' + S.q.l, 'Catálogo de remédios', search + '<p class="qc-note">Toque para incluir ou tirar. Doses para adultos.</p>');
  const secs = MED_CATS.map(([cid, title]) => {
    const ms = Object.keys(MEDS).filter(m => MEDS[m].cat === cid);
    const tiles = optTiles(ms.map(m => {
      const M = MEDS[m], b = medBlock(m), on = inRx(m);
      return { attrs: `data-addm="${m}"`, label: M.n, on, cls: 'multi', sev: b ? 'r' : 'n', nohk: true,
        sub: b ? 'Conflita com: ' + RL[b].l : (M.sub ? M.sub + ' · ' : '') + M.ap.map(a => a.l).join(', '),
        k: norm([M.n, M.sub, M.k, ...M.ap.map(a => a.nm)].join(' ')) };
    }));
    return `<section class="msec"><div class="sec-l"><p class="eyebrow">${esc(title)}</p></div><div class="bento presets">${tiles}</div></section>`;
  }).join('');
  const n = S.rx.length;
  return `<div class="bento">${card}</div>${secs}<p class="hint none" id="mnone" hidden>Nenhum remédio encontrado com essa busca.</p>
    <div class="bento endpad">${contTile(`Voltar para a receita (${n} ${n === 1 ? 'item' : 'itens'})`, true, true, 'back')}</div>`;
}

/* ---------- orientações ---------- */
function oriView() {
  const rel = new Set(S.q.ori.concat(S.q.orx));
  const show = id => S.more || rel.has(id) || oriOn(id);
  let hidden = 0;
  const cards = ORI_G.map(g => {
    const ids = Object.keys(ORI).filter(id => ORI[id][0] === g.id), vis = ids.filter(show);
    hidden += ids.length - vis.length;
    if (!vis.length) return '';
    return gcard(g.l, `<div class="chips">${vis.map(id =>
      chip(`data-ori="${id}"`, ORI[id][1], oriOn(id), g.id === 'alarm' ? 'sev-r' : '')).join('')}</div>`, { hint: g.one ? '' : 'vários' });
  }).join('');
  const free = `<label class="tile gcard free" style="--d:4;--m:2" for="free-ori"><span class="gc-l">Outra orientação</span>
    <input id="free-ori" data-free="ori" type="text" autocomplete="off" placeholder="Texto livre, entra no fim da lista" value="${esc(S.oriFree)}"></label>`;
  const card = qcard(STEP.ori[0], stepEyebrow('ori'), STEP.ori[2],
    '<p class="qc-note">Linguagem simples, para o paciente levar para casa. Saem impressas junto com a receita.</p>');
  return `<div class="bento secgrid">${card}${cards}${free}${contTile(nextLabel('ori'))}</div>
    ${accel([hidden || S.more ? ['more', S.more ? 'Menos opções' : `Mais opções (${hidden})`] : null, ['orireset', 'Voltar ao padrão']])}`;
}

/* ---------- texto final ---------- */
const PARTS = ['cond', 'rx', 'ori'];
function outVal(tab) {
  if (S.edit[tab] != null) return S.edit[tab];
  if (tab === 'tudo') return PARTS.map(outVal).filter(Boolean).join('\n\n');
  return S.texts[tab] || '';
}
function endView() {
  const parts = PARTS.filter(k => S.texts[k]);
  const tabs = TABS.filter(([k]) => k === 'tudo' || parts.includes(k));
  if (!tabs.some(([k]) => k === S.tab)) S.tab = 'tudo';
  const tabL = (TABS.find(([k]) => k === S.tab) || TABS[0])[1].toLowerCase();
  const empty = !outVal('tudo');
  const canPrint = parts.includes('rx') || parts.includes('ori');
  const D = PREF.doc;
  const printTile = canPrint ? `<div class="tile ptile a-p">
      <div class="gc-head"><span class="gc-l">Imprimir para o paciente</span><span class="hint">abre numa aba nova</span></div>
      <label class="fld"><span>Nome do paciente <em>opcional, não fica salvo</em></span><input id="pat" data-pat="1" type="text" autocomplete="off" value="${esc(S.pat)}"></label>
      <details class="doc"${D.nome ? '' : ' open'}><summary>Cabeçalho e assinatura <em>${D.nome ? esc(D.nome) : 'preencha uma vez'}</em></summary>
        <label class="fld"><span>Serviço / hospital</span><input data-doc="serv" type="text" autocomplete="off" value="${esc(D.serv)}"></label>
        <label class="fld"><span>Endereço e telefone do serviço</span><input data-doc="end" type="text" autocomplete="off" value="${esc(D.end)}"></label>
        <div class="fld2"><label class="fld"><span>Médico(a)</span><input data-doc="nome" type="text" autocomplete="off" value="${esc(D.nome)}"></label>
        <label class="fld crm"><span>CRM / UF</span><input data-doc="crm" type="text" autocomplete="off" value="${esc(D.crm)}"></label></div>
      </details>
      <button class="btn go" data-act="print">${parts.includes('rx') ? 'Imprimir receita' + (parts.includes('ori') ? ' e orientações' : '') : 'Imprimir orientações'}</button>
      ${S.edit.rx != null || S.edit.ori != null ? '<p class="hint">A impressão usa o texto que você editou.</p>' : ''}
    </div>` : '';
  const warn = S.subs.length ? `<div class="tile warnbox a-m"><p class="eyebrow">Receita ajustada pelas restrições</p>
    <ul>${S.subs.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : '';
  return `<div class="bento endgrid">
    <div class="tile out a-o"><div class="out-head"><div><p class="eyebrow">${esc(S.q.l)}</p><h1>Pronto para colar</h1></div>
      <span class="badge ${S.copied === true ? 'ok' : S.copied === false ? 'warn' : ''}" id="cbadge">${S.copied === true ? '✓ Copiado' : S.copied === false ? 'Copie manualmente' : ''}</span></div>
      ${tabs.length > 2 ? segCtl('tab', tabs, S.tab, 'Qual texto mostrar') : ''}
      ${empty ? '<p class="hint">Nada marcado ainda. Volte numa etapa pela barra de cima.</p>' : ''}
      <textarea id="out" spellcheck="false" aria-label="Texto pronto" ${empty ? 'hidden' : ''}>${esc(outVal(S.tab))}</textarea>
      <p class="hint">Dá para editar aqui antes de copiar. Para mudar uma etapa, toque nela na barra: você ajusta e volta para cá.</p></div>
    <button class="tile primary a-c" data-act="copy" data-primary><span class="t-eyebrow">Área de transferência</span><span class="t-label">Copiar ${esc(tabL)}</span>${kb('Enter')}</button>
    ${printTile}
    ${S.q.hd.some(h => h.cid) ? `<div class="tile prefs a-s"><div class="pref"><span class="pref-l">CID na HD</span>${segCtl('cid', [['1', 'Mostrar'], ['0', 'Ocultar']], PREF.cid ? '1' : '0', 'CID na hipótese diagnóstica')}</div></div>` : ''}
    <button class="tile opt a-n" data-act="newq"><span class="t-label">Novo atendimento</span><span class="t-sub">Volta para a escolha do quadro</span></button>
    ${warn}
  </div>`;
}
