/* Condutas e Receitas — escolhe o quadro ou a queixa e gera o texto da receita, já copiado */

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const Q = {};
QUADROS.forEach(q => {
  q.rx = q.rx.map(r => (typeof r === 'string' ? { m: r } : Object.assign({ m: r[0] }, r[1])));
  Q[q.id] = q;
});
const S = { q: null, ori: false, edit: null, copied: null };

/* ---------- texto da receita ---------- */
function medP(it) {
  const M = MEDS[it.m], a = M.ap.find(x => x.id === it.ap) || M.ap[0];
  const P = Object.assign({}, M, a); delete P.ap;
  return P;
}
function item(spec) {
  const P = medP(spec);
  return { m: spec.m, ap: spec.ap, fr: spec.fr || P.fr || 0, dias: spec.dias !== undefined ? spec.dias : P.dias || 0,
    prn: spec.prn !== undefined ? spec.prn : !!P.prn && !P.prnOff };
}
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
function rxText(q) {
  const items = q.rx.map(item), simple = items.filter(it => !medP(it).ctrl), ctrl = items.filter(it => medP(it).ctrl);
  const p = [];
  if (simple.length) p.push(rxBlock(simple));
  if (ctrl.length) p.push('RECEITA DE CONTROLE ESPECIAL (2 vias)\n\n' + rxBlock(ctrl));
  return p.join('\n\n');
}
function oriText(q) {
  const L = Object.keys(ORI).filter(k => q.ori.includes(k)).map(k => '- ' + ORI[k]);
  const A = Object.keys(ALARM).filter(k => q.ori.includes(k)).map(k => ALARM[k]);
  const p = [];
  if (L.length) p.push('ORIENTAÇÕES\n' + L.join('\n'));
  if (A.length) p.push('PROCURE O PRONTO-SOCORRO SE TIVER:\n' + A.map((a, i) => `- ${a}${i < A.length - 1 ? ';' : '.'}`).join('\n'));
  return p.join('\n\n');
}
const genText = () => [rxText(S.q), S.ori ? oriText(S.q) : ''].filter(Boolean).join('\n\n');
const outText = () => (S.edit != null ? S.edit : genText());

/* ---------- telas ---------- */
function startView() {
  const secs = CATS.map(([cid, title]) => {
    const tiles = QUADROS.filter(q => q.cat === cid).map(q => {
      const k = norm([q.l, q.d, ...q.rx.map(r => MEDS[r.m].n + ' ' + (MEDS[r.m].k || ''))].join(' '));
      return `<button class="tile" data-q="${q.id}" data-k="${esc(k)}"><span class="t-label">${esc(q.l)}</span><span class="t-sub">${esc(q.d)}</span></button>`;
    }).join('');
    return `<section class="qsec"><h2 class="eyebrow">${esc(title)}</h2><div class="grid">${tiles}</div></section>`;
  }).join('');
  return `<header class="hero"><p class="eyebrow">Condutas e Receitas</p><h1>Escolha o quadro ou a queixa.</h1>
    <p class="lede">O texto da receita sai pronto e já copiado. É só colar.</p></header>
    <label class="search" for="qsearch"><span class="sr">Buscar</span>
      <input id="qsearch" type="search" autocomplete="off" placeholder="Buscar (ex.: abscesso, hérnia, tramadol)"></label>
    ${secs}<p class="hint none" id="qnone" hidden>Nada encontrado com essa busca.</p>`;
}
function resultView() {
  const q = S.q, cat = (CATS.find(c => c[0] === q.cat) || [])[1] || '';
  const badge = S.copied === true ? '✓ Copiado' : S.copied === false ? 'Copie manualmente' : '';
  return `<div class="res">
    <div class="res-head"><button class="back" data-act="back" aria-label="Voltar para a lista" title="Voltar (Esc)">←</button>
      <div class="res-t"><p class="eyebrow">${esc(cat)}</p><h1>${esc(q.l)}</h1></div>
      <span class="badge ${S.copied === true ? 'ok' : S.copied === false ? 'warn' : ''}" id="cbadge">${badge}</span></div>
    <div class="seg" role="group" aria-label="O que entra no texto">
      <button class="seg-b" data-ori="0" aria-pressed="${!S.ori}">Só remédios</button>
      <button class="seg-b" data-ori="1" aria-pressed="${S.ori}">Com orientações</button></div>
    <textarea id="out" spellcheck="false" aria-label="Texto da receita">${esc(outText())}</textarea>
    <button class="copy" data-act="copy">Copiar de novo</button>
    <p class="hint">Dá para editar o texto antes de copiar. Doses para adultos: confira antes de assinar.</p>
  </div>`;
}
function render(focusSearch) {
  $('#app').innerHTML = S.q ? resultView() : startView();
  window.scrollTo(0, 0);
  if (focusSearch) { const f = $('#qsearch'); if (f) f.focus({ preventScroll: true }); }
}

/* ---------- ações ---------- */
function open(qid) { S.q = Q[qid]; S.edit = null; S.copied = null; render(); copy(); }
function back() { S.q = null; render(true); }
function copy() {
  const ta = $('#out'), text = ta ? ta.value : outText();
  const done = ok => {
    S.copied = ok;
    const b = $('#cbadge');
    if (b) { b.textContent = ok ? '✓ Copiado' : 'Copie manualmente'; b.className = 'badge ' + (ok ? 'ok' : 'warn'); }
    toast(ok ? 'Receita copiada: é só colar' : 'Não deu para copiar sozinho. O texto está selecionado: use Ctrl+C.');
  };
  const fallback = () => {
    let ok = false;
    if (ta) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } }
    done(ok);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2400);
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
  if (!t || !t.closest('#app')) return;
  const d = t.dataset;
  if (d.q) return open(d.q);
  if (d.act === 'back') return back();
  if (d.act === 'copy') return copy();
  if (d.ori !== undefined) {
    S.ori = d.ori === '1'; S.edit = null;
    try { localStorage.setItem('cr-ori', S.ori ? '1' : '0'); } catch (x) { /* ok */ }
    render(); copy();
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'qsearch') filter(e.target.value);
  else if (e.target.id === 'out') S.edit = e.target.value;
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target.tagName;
  if (e.key === 'Enter' && e.target.id === 'qsearch') {
    const first = $('#app [data-q]:not([hidden])');
    if (first) { e.preventDefault(); first.click(); }
    return;
  }
  if (e.key === 'Escape' && S.q) { e.preventDefault(); back(); return; }
  if (e.key === 'Enter' && S.q && tag !== 'TEXTAREA' && tag !== 'BUTTON') { e.preventDefault(); copy(); }
});

try { S.ori = localStorage.getItem('cr-ori') === '1'; } catch (e) { /* ok */ }
render(window.matchMedia && matchMedia('(pointer: fine)').matches);
