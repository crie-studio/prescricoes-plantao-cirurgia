/* Condutas e Receitas — escolhe o quadro, ajusta os remédios (alergias, similares, SUS) e gera o texto da receita */

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const listPt = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);

const Q = {};
QUADROS.forEach(q => {
  q.rx = q.rx.map(r => (typeof r === 'string' ? { m: r } : Object.assign({ m: r[0] }, r[1])));
  Q[q.id] = q;
});
const CLS = {}; CLASSES.forEach((c, i) => { c.i = i; c.m.forEach(m => { CLS[m] = c; }); });
const ALG = {}; ALLERGIES.forEach(([id, l]) => { ALG[id] = l; });
const S = { q: null, sel: [], allergy: [], ori: false, sus: false, more: false, edit: null, copied: null };

function loadPrefs() {
  try { S.ori = localStorage.getItem('cr-ori') === '1'; S.sus = localStorage.getItem('cr-sus') === '1'; } catch (e) { /* ok */ }
}
function savePref(k, v) { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) { /* ok */ } }

/* ---------- remédios, alergias e SUS ---------- */
const apOf = (m, id) => MEDS[m].ap.find(a => a.id === id) || MEDS[m].ap[0];
function medP(it) {
  const P = Object.assign({}, MEDS[it.m], apOf(it.m, it.ap)); delete P.ap;
  return P;
}
const apTags = (m, a) => (MEDS[m].tags || []).concat(a.tags || []);
const apBlock = (m, a) => S.allergy.find(x => apTags(m, a).includes(x)) || null;
const medBlock = m => (MEDS[m].ap.every(a => apBlock(m, a)) ? apBlock(m, MEDS[m].ap[0]) : null);
const susOf = m => (MEDS[m].ap.some(a => a.sus === true) ? true : MEDS[m].ap.some(a => a.sus === 'esp') ? 'esp' : false);
const isSel = m => S.sel.some(it => it.m === m);
const specFor = m => (S.q && S.q.rx.find(r => r.m === m)) || { m };
function pickAp(m, want) {
  const ok = MEDS[m].ap.filter(a => !apBlock(m, a));
  if (!ok.length) return MEDS[m].ap[0].id;
  if (S.sus) { const s = ok.find(a => a.sus === true); if (s) return s.id; }
  return (ok.find(a => a.id === want) || ok[0]).id;
}
function makeItem(m) {
  const sp = specFor(m), it = { m, ap: pickAp(m, sp.ap) }, P = medP(it);
  it.fr = sp.fr || P.fr || 0;
  it.dias = sp.dias !== undefined ? sp.dias : P.dias || 0;
  it.prn = sp.prn !== undefined ? sp.prn : !!P.prn;
  return it;
}
function sortSel() { S.sel.sort((a, b) => CLS[a.m].i - CLS[b.m].i || CLS[a.m].m.indexOf(a.m) - CLS[b.m].m.indexOf(b.m)); }
function setAp(it, id) { it.ap = id; const P = medP(it); if (apOf(it.m, id).fr) it.fr = P.fr; if (!P.prn) it.prn = false; }

function toggleMed(m) {
  const b = medBlock(m);
  if (b) { toast(`${MEDS[m].n}: paciente com alergia a ${ALG[b].toLowerCase()}`); return; }
  if (isSel(m)) S.sel = S.sel.filter(it => it.m !== m);
  else {
    const c = CLS[m];
    if (c.one) S.sel = S.sel.filter(it => CLS[it.m] !== c);
    S.sel.push(makeItem(m));
  }
  sortSel();
}
/* Marca/desmarca alergia: troca a apresentação, troca pelo similar ou tira, e avisa o que mudou. */
function toggleAllergy(a) {
  const on = !S.allergy.includes(a);
  S.allergy = on ? S.allergy.concat(a) : S.allergy.filter(x => x !== a);
  if (!on) return toast(`Alergia a ${ALG[a].toLowerCase()} desmarcada`);
  const msgs = [], keep = [];
  S.sel.forEach(it => {
    const M = MEDS[it.m];
    if (!apBlock(it.m, apOf(it.m, it.ap))) return keep.push(it);
    const ok = M.ap.find(x => !apBlock(it.m, x));
    if (ok) { setAp(it, ok.id); keep.push(it); msgs.push(`${M.n}: ${ok.l}`); return; }
    const c = CLS[it.m], sp = specFor(it.m);
    let alts = (sp.alt || M.alt || []).filter(x => !medBlock(x));
    if (!alts.length && c.one) alts = c.m.filter(x => x !== it.m && !medBlock(x)).slice(0, 1);
    alts = alts.filter(x => !isSel(x) && !keep.some(k => k.m === x));
    alts.forEach(x => keep.push(makeItem(x)));
    msgs.push(alts.length ? `${M.n} → ${listPt(alts.map(x => MEDS[x].n.toLowerCase()))}` : `${M.n} saiu`);
  });
  S.sel = keep; sortSel();
  toast(msgs.length ? msgs.join(' · ') : `Alergia a ${ALG[a].toLowerCase()} marcada`);
}
function applySus() {
  S.sel.forEach(it => {
    const want = S.sus ? (MEDS[it.m].ap.find(a => a.sus === true && !apBlock(it.m, a)) || {}).id : pickAp(it.m, specFor(it.m).ap);
    if (want && want !== it.ap) setAp(it, want);
  });
}

/* ---------- texto da receita ---------- */
const freqText = h => (h === 24 ? '1 vez ao dia' : `de ${h}/${h} horas`);
function posText(it) {
  const P = medP(it);
  if (P.pos) return P.pos;
  const u = P.u[typeof P.q === 'number' && P.q <= 1 ? 0 : 1], vt = P.vt || 'via oral';
  let s = `${P.verb || 'Tomar'} ${P.q} ${u}${/^via /.test(vt) ? ', ' : ' '}${vt}, ${freqText(it.fr)}`;
  if (P.when) s += ', ' + P.when;
  if (it.prn && P.prn) s += ', ' + P.prn;
  if (it.dias) s += `, por ${it.prn ? 'até ' : ''}${it.dias} dias`;
  return s + '.' + (P.note ? ' ' + P.note : '');
}
function qtyText(it) {
  const P = medP(it);
  if (P.qty !== undefined) return P.qty;
  const pk = P.pk || 'caixa';
  if (pk === 'caixa' && it.dias && it.fr && typeof P.q === 'number') {
    const n = Math.ceil(P.q * (24 / it.fr) * it.dias);
    return `${n} ${P.u[n > 1 ? 1 : 0]}`;
  }
  return '1 ' + pk;
}
function rxLine(n, it) {
  const name = `${n}. ${medP(it).nm}`, q = qtyText(it);
  return q ? `${name} ${'-'.repeat(Math.max(3, 48 - name.length - q.length))} ${q}` : name;
}
const VIAS = [['oral', 'USO ORAL'], ['topico', 'USO TÓPICO'], ['externo', 'USO EXTERNO']];
function rxBlock(items) {
  let n = 0;
  return VIAS.map(([v, l]) => {
    const its = items.filter(it => (medP(it).via || 'oral') === v);
    return its.length ? l + '\n' + its.map(it => rxLine(++n, it) + '\n   ' + posText(it)).join('\n\n') : '';
  }).filter(Boolean).join('\n\n');
}
function rxText() {
  const simple = S.sel.filter(it => !medP(it).ctrl), ctrl = S.sel.filter(it => medP(it).ctrl), p = [];
  if (simple.length) p.push(rxBlock(simple));
  if (ctrl.length) p.push('RECEITA DE CONTROLE ESPECIAL (2 vias)\n\n' + rxBlock(ctrl));
  return p.join('\n\n');
}
function oriText() {
  const q = S.q, p = [];
  const L = Object.keys(ORI).filter(k => q.ori.includes(k)).map(k => '- ' + ORI[k]);
  const A = Object.keys(ALARM).filter(k => q.ori.includes(k)).map(k => ALARM[k]);
  if (L.length) p.push('ORIENTAÇÕES\n' + L.join('\n'));
  if (A.length) p.push('PROCURE O PRONTO-SOCORRO SE TIVER:\n' + A.map((a, i) => `- ${a}${i < A.length - 1 ? ';' : '.'}`).join('\n'));
  return p.join('\n\n');
}
const genText = () => [rxText(), S.ori ? oriText() : ''].filter(Boolean).join('\n\n');
const outText = () => (S.edit != null ? S.edit : genText());

/* ---------- telas ---------- */
const susTag = v => (v === 'esp' ? '<span class="sus esp">SUS só dor crônica</span>'
  : `<span class="sus ${v ? 'yes' : 'no'}">${v ? 'SUS' : 'fora do SUS'}</span>`);
function startView() {
  const secs = CATS.map(([cid, title]) => {
    const tiles = QUADROS.filter(q => q.cat === cid).map(q => {
      const k = norm([q.l, q.d, ...q.rx.map(r => MEDS[r.m].n + ' ' + (MEDS[r.m].k || ''))].join(' '));
      return `<button class="tile" data-q="${q.id}" data-k="${esc(k)}"><span class="t-label">${esc(q.l)}</span><span class="t-sub">${esc(q.d)}</span></button>`;
    }).join('');
    return `<section class="qsec"><h2 class="eyebrow">${esc(title)}</h2><div class="grid">${tiles}</div></section>`;
  }).join('');
  return `<header class="hero"><p class="eyebrow">Condutas e Receitas</p><h1>Escolha o quadro ou a queixa.</h1>
    <p class="lede">Depois ajuste alergias e remédios. O texto da receita sai pronto e já copiado.</p></header>
    <label class="search" for="qsearch"><span class="sr">Buscar</span>
      <input id="qsearch" type="search" autocomplete="off" placeholder="Buscar (ex.: abscesso, hérnia, tramadol)"></label>
    ${secs}<p class="hint none" id="qnone" hidden>Nada encontrado com essa busca.</p>`;
}
function classBlock(c) {
  const chips = c.m.map(m => {
    const on = isSel(m), b = medBlock(m);
    return `<button class="chip${on ? ' on' : ''}${b ? ' blocked' : ''}" data-m="${m}" aria-pressed="${on}">
      <span>${esc(MEDS[m].n)}</span>${b ? '<span class="sus al">alergia</span>' : MEDS[m].nomed ? '' : susTag(susOf(m))}</button>`;
  }).join('');
  const aps = S.sel.filter(it => CLS[it.m] === c && MEDS[it.m].ap.length > 1).map(it =>
    `<div class="aps"><span class="aps-l">${esc(MEDS[it.m].n)}</span>${MEDS[it.m].ap.map(a => {
      const b = apBlock(it.m, a), on = it.ap === a.id;
      return `<button class="ap${on ? ' on' : ''}" data-m="${it.m}" data-ap="${a.id}" ${b ? 'disabled' : ''} aria-pressed="${on}">${esc(a.l)}${a.sus === true ? ' <span class="sus yes">SUS</span>' : ''}</button>`;
    }).join('')}</div>`).join('');
  return `<div class="cls"><p class="cls-l">${esc(c.l)}<span>${c.one ? 'um por vez: tocar em outro troca' : 'pode marcar mais de um'}</span></p>
    <div class="chips">${chips}</div>${aps}</div>`;
}
function resultView() {
  const q = S.q, cat = (CATS.find(c => c[0] === q.cat) || [])[1] || '';
  const base = new Set(CORE.concat(q.rx.map(r => CLS[r.m].id), S.sel.map(it => CLS[it.m].id)));
  const vis = CLASSES.filter(c => S.more || base.has(c.id)), hidden = CLASSES.length - vis.length;
  const n = S.sel.length;
  return `<div class="res">
    <div class="res-head"><button class="back" data-act="back" aria-label="Voltar para a lista" title="Voltar (Esc)">←</button>
      <div class="res-t"><p class="eyebrow">${esc(cat)}</p><h1>${esc(q.l)}</h1></div></div>

    <section class="box"><h2 class="box-l">Alergias</h2>
      <div class="chips">${ALLERGIES.map(([id, l]) => {
        const on = S.allergy.includes(id);
        return `<button class="chip alg${on ? ' on' : ''}" data-alg="${id}" aria-pressed="${on}">${esc(l)}</button>`;
      }).join('')}</div></section>

    <section class="box"><div class="box-h"><h2 class="box-l">Remédios</h2>
      <button class="chip pref${S.sus ? ' on' : ''}" data-act="sus" aria-pressed="${S.sus}">Preferir versão do SUS</button></div>
      <p class="legend">${susTag(true)} está na lista nacional do SUS (RENAME 2024); a farmácia de cada município pode não ter. ${susTag(false)} o paciente compra.</p>
      ${vis.map(classBlock).join('')}
      ${hidden || S.more ? `<button class="more" data-act="more">${S.more ? 'Mostrar menos classes' : `Mostrar outras classes (${hidden})`}</button>` : ''}
    </section>

    <section class="box out-box"><div class="box-h"><h2 class="box-l">Texto da receita</h2>
      <div class="seg" role="group" aria-label="O que entra no texto">
        <button class="seg-b" data-ori="0" aria-pressed="${!S.ori}">Só remédios</button>
        <button class="seg-b" data-ori="1" aria-pressed="${S.ori}">Com orientações</button></div></div>
      <textarea id="out" spellcheck="false" aria-label="Texto da receita">${esc(outText())}</textarea>
      <p class="hint">Dá para editar o texto antes de copiar. Doses para adultos: confira antes de assinar.</p></section>

    <div class="dock"><span class="dock-s" id="cbadge">${S.copied === false ? 'Copie manualmente' : S.copied ? `✓ Copiado · ${n} ${n === 1 ? 'item' : 'itens'}` : `${n} ${n === 1 ? 'item' : 'itens'}`}</span>
      <button class="copy" data-act="copy">Copiar receita</button></div>
  </div>`;
}
function render(opts = {}) {
  const y = window.scrollY;
  $('#app').innerHTML = S.q ? resultView() : startView();
  window.scrollTo(0, opts.top ? 0 : y);
  if (opts.focus) { const f = $('#qsearch'); if (f) f.focus({ preventScroll: true }); }
}
/* Mudou a escolha: refaz o texto e copia de novo (sem aviso a cada toque). */
function refresh() { S.edit = null; render(); copy(true); }

/* ---------- ações ---------- */
function open(qid) {
  S.q = Q[qid]; S.allergy = []; S.more = false; S.edit = null; S.copied = null;
  S.sel = S.q.rx.map(r => makeItem(r.m)); sortSel();
  render({ top: true }); copy();
}
function back() { S.q = null; render({ top: true, focus: true }); }
function copy(silent) {
  const ta = $('#out'), text = ta ? ta.value : outText();
  const done = ok => {
    S.copied = ok;
    const b = $('#cbadge'), n = S.sel.length;
    if (b) b.textContent = ok ? `✓ Copiado · ${n} ${n === 1 ? 'item' : 'itens'}` : 'Copie manualmente';
    if (!silent) toast(ok ? 'Receita copiada: é só colar' : 'Não deu para copiar sozinho. O texto está selecionado: use Ctrl+C.');
  };
  const fallback = () => {
    let ok = false;
    if (ta && !silent) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } }
    done(ok);
  };
  if (!text) { S.copied = null; return; }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
}
function filter(term) {
  const words = norm(term).split(/\s+/).filter(Boolean);
  const tiles = $$('#app [data-q]');
  tiles.forEach(b => { b.hidden = !words.every(w => b.dataset.k.includes(w)); });
  $$('#app .qsec').forEach(s => { s.hidden = !s.querySelector('[data-q]:not([hidden])'); });
  $('#qnone').hidden = tiles.some(b => !b.hidden);
}

document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t || t.disabled || !t.closest('#app')) return;
  const d = t.dataset;
  if (d.q) return open(d.q);
  if (d.act === 'back') return back();
  if (d.act === 'copy') return copy();
  if (d.act === 'more') { S.more = !S.more; return render(); }
  if (d.act === 'sus') { S.sus = !S.sus; savePref('cr-sus', S.sus); applySus(); return refresh(); }
  if (d.alg) { toggleAllergy(d.alg); return refresh(); }
  if (d.ap) { const it = S.sel.find(x => x.m === d.m); if (it) setAp(it, d.ap); return refresh(); }
  if (d.m) { toggleMed(d.m); return refresh(); }
  if (d.ori !== undefined) { S.ori = d.ori === '1'; savePref('cr-ori', S.ori); return refresh(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'qsearch') filter(e.target.value);
  else if (e.target.id === 'out') S.edit = e.target.value;
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter' && e.target.id === 'qsearch') {
    const first = $('#app [data-q]:not([hidden])');
    if (first) { e.preventDefault(); first.click(); }
    return;
  }
  if (e.key === 'Escape' && S.q) { e.preventDefault(); back(); }
});

loadPrefs();
render({ top: true, focus: window.matchMedia && matchMedia('(pointer: fine)').matches });
