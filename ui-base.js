/* Condutas e Receitas — peças de interface, barra e tela inicial */

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kb = k => `<kbd>${k}</kbd>`;
const STEP = { pac: ['PAC', 'Paciente', 'Alergias e restrições'], cond: ['CD', 'Conduta', 'Conduta'], rx: ['Rx', 'Receita', 'Receita para casa'], ori: ['OR', 'Orientações', 'Orientações ao paciente'] };
const CAT_GLYPH = { ps: 'PS', procto: 'PR', pele: 'PM', po: 'PO', int: 'INT', livre: 'Rx' };

/* Distribui larguras para que cada linha do bento feche certinho (4 colunas / 2 no painel estreito). */
function spans(n) {
  const out = Array.from({ length: n }, () => ({ d: 1, m: 1 }));
  if (n === 1) out[0].d = 4;
  else if (n === 2) out.forEach(o => { o.d = 2; });
  else {
    const r = n % 4;
    if (r === 1) out[n - 1].d = 4;
    else if (r === 2) { out[n - 1].d = 2; out[n - 2].d = 2; }
    else if (r === 3) out[n - 3].d = 2;
  }
  if (n % 2 === 1) out[n - 1].m = 2;
  return out;
}

function qcard(glyph, eyebrow, title, extra) {
  return `<div class="qcard"><span class="glyph">${esc(glyph)}</span><div class="qc-main"><p class="qc-eyebrow">${esc(eyebrow)}</p>
    <h1 class="qc-title">${esc(title)}</h1></div>${extra ? `<div class="qc-extra">${extra}</div>` : ''}</div>`;
}
function primaryTile(attrs, eyebrow, label, sub, isPrimary = true) {
  return `<button class="tile primary" ${isPrimary ? 'data-primary' : ''} ${attrs}><span class="t-eyebrow">${eyebrow}</span>
    <span class="t-label">${esc(label)}</span>${sub ? `<span class="t-sub">${esc(sub)}</span>` : ''}${isPrimary ? kb('Enter') : ''}</button>`;
}
function optTiles(items) {
  const sp = spans(items.length);
  return items.map((it, i) => {
    const st = `--d:${sp[i].d};--m:${sp[i].m}`;
    const hk = i < 9 && !it.nohk ? i + 1 : null;
    return `<button class="tile opt${it.on ? ' on' : ''}${it.cls ? ' ' + it.cls : ''}${it.sev ? ' sev-' + it.sev : ''}" style="${st}" ${hk ? `data-hk="${hk}"` : ''} ${it.attrs}${it.k ? ` data-k="${esc(it.k)}"` : ''}>
      <span class="t-label">${esc(it.label)}</span>${it.sub ? `<span class="t-sub">${esc(it.sub)}</span>` : ''}${hk ? kb(hk) : ''}</button>`;
  }).join('');
}
function contTile(label, enabled = true, isPrimary = true, act = 'next') {
  return `<button class="tile cont${isPrimary ? ' go' : ''}" style="--d:4;--m:2" data-act="${act}" data-enter ${isPrimary ? 'data-primary' : ''} ${enabled ? '' : 'disabled'}>
    <span class="t-label">${esc(label)}</span><span class="arrow" aria-hidden="true">→</span></button>`;
}
function accel(list) {
  const items = list.filter(Boolean);
  return items.length ? `<nav class="accel" aria-label="Atalhos">${items.map(([a, l, k, cls]) =>
    `<button class="acc${cls ? ' ' + cls : ''}" data-act="${a}">${esc(l)}${k ? kb(k) : ''}</button>`).join('')}</nav>` : '';
}
function segCtl(name, items, cur, label) {
  return `<div class="seg" role="group" aria-label="${esc(label)}">${items.map(([v, l]) =>
    `<button class="seg-b" data-${name}="${v}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join('')}</div>`;
}
const chip = (attrs, label, on, cls = '') =>
  `<button class="chip${on ? ' on' : ''}${cls ? ' ' + cls : ''}" ${attrs} aria-pressed="${!!on}">${esc(label)}</button>`;
function gcard(title, body, opts = {}) {
  return `<div class="tile gcard${opts.cls ? ' ' + opts.cls : ''}" style="--d:${opts.d || 4};--m:2"><div class="gc-head"><span class="gc-l">${esc(title)}</span>${opts.hint ? `<span class="hint">${esc(opts.hint)}</span>` : ''}</div>${body}</div>`;
}
const stepEyebrow = k => `Etapa ${S.steps.indexOf(k) + 1} de ${S.steps.length} · ${S.q.l}`;
function nextLabel(k) {
  const i = S.steps.indexOf(k);
  if (S.returnToEnd) return 'Voltar ao texto final';
  return i < S.steps.length - 1 ? 'Próximo: ' + STEP[S.steps[i + 1]][1] : 'Concluir e ver o texto';
}

/* ---------- barra superior ---------- */
function renderBar() {
  const bar = $('#bar'), t = S.scr.t;
  if (t === 'start') { bar.hidden = true; return; }
  bar.hidden = false;
  const cur = t === 'cat' ? 'rx' : t;
  bar.innerHTML = `<button class="bar-b" data-act="back" aria-label="Voltar">←</button>
    <div class="prog">${S.steps.map(k =>
      `<button class="pill${k === cur ? ' cur' : S.seen[k] ? ' done' : ''}" data-step="${k}">${esc(STEP[k][1])}</button>`).join('')}</div>
    <button class="bar-b fin" data-act="finish">${t === 'end' ? 'Início' : 'Finalizar'}</button>`;
}

/* ---------- início ---------- */
function startView() {
  const secs = Q_CATS.map(([cid, title, hint]) => {
    const qs = QUADROS.filter(q => q.cat === cid);
    if (!qs.length) return '';
    const tiles = qs.map(q => `<button class="tile opt preset${q.type === 'int' ? ' int' : ''}" data-quadro="${q.id}" data-k="${esc(norm(q.l + ' ' + q.d + ' ' + q.hd.map(h => h.t).join(' ')))}">
      <span class="t-label">${esc(q.l)}</span><span class="t-sub">${esc(q.d)}</span></button>`).join('');
    return `<section class="qsec" data-sec="${cid}"><div class="sec-l"><p class="eyebrow">${esc(title)}</p>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}</div>
      <div class="bento presets">${tiles}</div></section>`;
  }).join('');
  return `<div class="hero"><p class="eyebrow">Condutas e Receitas · Plantão de cirurgia</p><h1>Escolha o quadro e confira a conduta e a receita.</h1>
    <p class="lede">Tudo já vem preenchido com o padrão do quadro. Toque para ajustar e, no final, o texto vai copiado.</p></div>
    <label class="search" for="qsearch"><span class="sr">Buscar quadro</span><input id="qsearch" data-search="quadro" type="search" autocomplete="off" placeholder="Buscar quadro (ex.: abscesso, hérnia)"></label>
    ${secs}<p class="hint none" id="qnone" hidden>Nenhum quadro encontrado. Tente outra palavra ou use a Receita livre.</p>`;
}
