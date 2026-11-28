/* Condutas e Receitas — navegação, eventos, cópia e impressão */

Object.assign(S, { scr: { t: 'start' }, hist: [], anim: null, seen: {}, tab: 'tudo', texts: {}, edit: {}, copied: null, pat: '', returnToEnd: false });
const PREF = { cid: true, doc: { serv: '', end: '', nome: '', crm: '' } };
const fineMouse = () => window.matchMedia && matchMedia('(pointer: fine)').matches;

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem('cr-prefs') || '{}');
    if (typeof p.cid === 'boolean') PREF.cid = p.cid;
    if (p.doc) Object.keys(PREF.doc).forEach(k => { if (typeof p.doc[k] === 'string') PREF.doc[k] = p.doc[k]; });
  } catch (e) { /* sem armazenamento: segue com o padrão */ }
  S.cid = PREF.cid;
}
function savePrefs() { try { localStorage.setItem('cr-prefs', JSON.stringify(PREF)); } catch (e) { /* ok */ } }

/* ---------- telas ---------- */
const VIEWS = { start: () => startView(), pac: () => pacView(), cond: () => condView(), rx: () => rxView(), cat: () => catView(), ori: () => oriView(), end: () => endView() };
function render() {
  renderBar();
  const t = S.scr.t, anim = S.anim; S.anim = null;
  $('#app').innerHTML = `<div class="screen${anim ? ' enter ' + anim : ''}">${VIEWS[t]()}</div>`;
  const pill = $('#bar .pill.cur');
  if (pill && pill.scrollIntoView) pill.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (anim) {
    window.scrollTo(0, 0);
    if (fineMouse() && (t === 'start' || t === 'cat')) { const f = $('#app input[type="search"]'); if (f) f.focus({ preventScroll: true }); }
  }
}
function goTo(scr) { S.hist.push(S.scr); S.scr = scr; S.anim = 'fwd'; render(); }
function back() {
  if (!S.hist.length) return;
  S.scr = S.hist.pop();
  S.anim = 'back'; render();
}
const curStep = () => (S.scr.t === 'cat' ? 'rx' : S.scr.t);
function openQuadro(qid) {
  startQuadro(qid);
  S.seen = {}; S.pat = ''; S.returnToEnd = false; S.hist = []; S.scr = { t: 'start' };
  goTo({ t: S.steps[0] });
}
function nextStep() {
  const k = curStep(), i = S.steps.indexOf(k);
  S.seen[k] = true;
  if (S.returnToEnd || i < 0 || i >= S.steps.length - 1) return goEnd();
  goTo({ t: S.steps[i + 1] });
}
function goEnd() {
  if (S.steps.includes(curStep())) S.seen[curStep()] = true;
  S.returnToEnd = false; S.texts = genTexts(); S.edit = {}; S.tab = 'tudo'; S.copied = null;
  goTo({ t: 'end' });
  copyText(outVal('tudo'));
}
function jumpStep(k) {
  S.returnToEnd = S.scr.t === 'end' || S.returnToEnd;
  goTo({ t: k });
}
function newAtendimento() {
  S.q = null; S.rx = []; S.pat = ''; S.hist = []; S.scr = { t: 'start' }; S.anim = 'back'; render();
}

/* ---------- receita ---------- */
function toggleMed(m) {
  const i = S.rx.findIndex(it => it.m === m);
  if (i >= 0) { S.rx.splice(i, 1); S.rxOpen = -1; toast(`${MEDS[m].n} saiu da receita`); return; }
  S.rx.push(newItem(m)); sortRx(); S.rxOpen = -1;
  const b = medBlock(m);
  toast(b ? `Atenção: ${MEDS[m].n} conflita com “${RL[b].l}”` : `${MEDS[m].n} incluído na receita`);
}
function rebuildRx(msg) { buildRx(); if (msg) toast(msg); }

/* ---------- copiar, imprimir e avisos ---------- */
function copyText(text) {
  if (!text) { toast('Nada para copiar ainda'); return; }
  const done = ok => {
    S.copied = ok;
    const b = $('#cbadge');
    if (b) { b.textContent = ok ? '✓ Copiado' : 'Copie manualmente'; b.className = 'badge ' + (ok ? 'ok' : 'warn'); }
    toast(ok ? 'Texto copiado: é só colar no prontuário' : 'Não deu para copiar sozinho. O texto está selecionado: use Ctrl+C.');
  };
  const fallback = () => {
    const ta = $('#out'); let ok = false;
    if (ta) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } }
    done(ok);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
function printData() {
  const item = (it, n) => ({ n, nm: medP(it).nm, q: qtyText(it), pos: posText(it) });
  const groups = items => rxGroups(items).map(g => ({ l: g.l, its: g.its.map(({ it, n }) => item(it, n)) }));
  const ori = hasStep('ori') ? oriParts() : { lines: [], alarm: [] };
  return {
    pat: S.pat.trim(), date: new Date().toLocaleDateString('pt-BR'), doc: Object.assign({}, PREF.doc),
    simple: groups(rxSimple()), ctrl: groups(rxCtrl()), atb: rxHasAtb(),
    rxEdit: S.edit.rx != null ? S.edit.rx : null,
    ori, oriEdit: S.edit.ori != null ? S.edit.ori : null
  };
}
function doPrint() {
  try { localStorage.setItem('cr-print', JSON.stringify(printData())); } catch (e) { toast('Não deu para preparar a impressão neste navegador.'); return; }
  const ext = window.chrome && chrome.tabs && chrome.tabs.create && chrome.runtime && chrome.runtime.getURL;
  if (ext) chrome.tabs.create({ url: chrome.runtime.getURL('imprimir.html') });
  else if (!window.open('imprimir.html', '_blank')) toast('O navegador bloqueou a aba de impressão. Libere pop-ups para esta página.');
}
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- ações ---------- */
function act(a) {
  switch (a) {
    case 'back': return back();
    case 'finish': return S.scr.t === 'end' ? newAtendimento() : goEnd();
    case 'next': return nextStep();
    case 'norestr':
      if (S.restr.length) { S.restr = []; rebuildRx(S.seen.rx ? 'Receita refeita sem restrições' : ''); }
      return nextStep();
    case 'condreset': { const hd = S.hd; initCond(); S.hd = hd; toast('Conduta de volta ao padrão'); return render(); }
    case 'cat': return goTo({ t: 'cat' });
    case 'rxreset': rebuildRx('Receita de volta ao padrão do quadro'); return render();
    case 'rxclear': S.rx = []; S.subs = []; S.rxOpen = -1; return render();
    case 'more': S.more = !S.more; return render();
    case 'orireset': initOri(); toast('Orientações de volta ao padrão'); return render();
    case 'copy': { const ta = $('#out'); return copyText(ta ? ta.value : outVal(S.tab)); }
    case 'print': return doPrint();
    case 'newq': return newAtendimento();
  }
}
function stepClick(d) {
  const t = S.scr.t;
  if (d.restr) {
    S.restr = S.restr.includes(d.restr) ? S.restr.filter(x => x !== d.restr) : S.restr.concat(d.restr);
    rebuildRx(S.seen.rx ? 'Receita refeita com as restrições' : '');
    return render();
  }
  if (d.hd !== undefined) { pickHd(+d.hd); return render(); }
  if (d.cg) {
    const g = S.q.cg.find(x => x.id === d.cg);
    if (g.one) S.cond[g.id] = S.cond[g.id] === d.o ? null : d.o;
    else { const a = S.cond[g.id] || []; S.cond[g.id] = a.includes(d.o) ? a.filter(x => x !== d.o) : a.concat(d.o); }
    return render();
  }
  if (d.des) { S.des = S.des === d.des ? null : d.des; return render(); }
  if (d.atest) { S.atest = S.atest === +d.atest ? null : +d.atest; return render(); }
  if (d.enc) { S.enc = S.enc.includes(d.enc) ? S.enc.filter(x => x !== d.enc) : S.enc.concat(d.enc); return render(); }
  if (d.addm) { toggleMed(d.addm); return render(); }
  if (d.rxdel !== undefined) { const it = S.rx.splice(+d.rxdel, 1)[0]; S.rxOpen = -1; toast(`${MEDS[it.m].n} saiu da receita`); return render(); }
  if (d.rxopen !== undefined) { S.rxOpen = S.rxOpen === +d.rxopen ? -1 : +d.rxopen; return render(); }
  if (d.i !== undefined) {
    const it = S.rx[+d.i];
    if (!it) return;
    if (d.rxap) { it.ap = d.rxap; const P = medP(it); if (P.fr) it.fr = P.fr; if (!P.prn) it.prn = false; }
    else if (d.rxfr) it.fr = +d.rxfr;
    else if (d.rxd !== undefined) it.dias = +d.rxd;
    else if (d.rxprn) it.prn = !it.prn;
    return render();
  }
  if (d.ori) { setOri(d.ori, !oriOn(d.ori)); return render(); }
  if (d.tab && t === 'end') { S.tab = d.tab; return render(); }
  if (d.cid !== undefined && t === 'end') {
    PREF.cid = S.cid = d.cid === '1'; savePrefs();
    S.texts.cond = condText(); delete S.edit.cond; delete S.edit.tudo;
    render(); return copyText(outVal(S.tab));
  }
}

/* ---------- busca ---------- */
function filterTiles(kind, term) {
  const words = norm(term).split(/\s+/).filter(Boolean);
  const match = el => words.every(w => (el.dataset.k || '').includes(w));
  const tiles = $$(kind === 'quadro' ? '#app [data-quadro]' : '#app .msec [data-addm]');
  tiles.forEach(b => { b.hidden = !match(b); });
  $$(kind === 'quadro' ? '#app .qsec' : '#app .msec').forEach(s => { s.hidden = !s.querySelector('[data-k]:not([hidden])'); });
  const none = $(kind === 'quadro' ? '#qnone' : '#mnone');
  if (none) none.hidden = tiles.some(b => !b.hidden);
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t || t.disabled || !t.closest('#app, #bar')) return;
  const d = t.dataset;
  if (d.act) return act(d.act);
  if (d.quadro) return openQuadro(d.quadro);
  if (d.step) return d.step === S.scr.t ? undefined : jumpStep(d.step);
  stepClick(d);
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'out') { S.edit[S.tab] = t.value; return; }
  if (d.search) return filterTiles(d.search, t.value);
  if (d.free === 'cond') S.condFree = t.value;
  else if (d.free === 'ori') S.oriFree = t.value;
  else if (d.pat) S.pat = t.value;
  else if (d.doc) { PREF.doc[d.doc] = t.value; savePrefs(); }
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT', td = e.target.dataset || {};
  if (e.key === 'Enter') {
    if (tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT' || tag === 'SUMMARY') return;
    if (td.search) { /* Enter na busca abre o primeiro resultado */
      const first = $(td.search === 'quadro' ? '#app [data-quadro]:not([hidden])' : '#app .msec [data-addm]:not([hidden])');
      if (first) { e.preventDefault(); first.click(); }
      return;
    }
    if (td.pat || td.doc) return;
    const b = $(typing ? '#app [data-enter]:not([disabled])' : '#app [data-primary]:not([disabled])');
    if (b) { e.preventDefault(); b.click(); }
    return;
  }
  if (typing) return;
  if (e.key === 'Escape' || e.key === 'Backspace') { if (S.scr.t !== 'start') { e.preventDefault(); back(); } return; }
  const sel = /^[1-9]$/.test(e.key) ? `[data-hk="${e.key}"]` : ({ f: '[data-act="finish"]', p: '[data-act="print"]' })[e.key.toLowerCase()];
  const b = sel && $('#app ' + sel + ', #bar ' + sel);
  if (b && !b.disabled) { e.preventDefault(); b.click(); }
});

loadPrefs();
render();
