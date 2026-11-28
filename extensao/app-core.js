/* Condutas e Receitas — estado, restrições e composição dos textos */

const Q = {}; QUADROS.forEach(q => { Q[q.id] = q; });
const RL = {}; RESTR.forEach(r => { RL[r.id] = r; });

(function normalize() {
  const fromCO = x => {
    if (typeof x !== 'string') return { id: x[0], l: x[1], t: x[2], d: !!x[3] };
    const d = x[0] === '*', id = d ? x.slice(1) : x;
    return { id, l: CO[id][0], t: CO[id][1], d };
  };
  QUADROS.forEach(q => {
    q.type = q.type || 'alta';
    q.cg = (q.cg || []).map(g => ({ id: g.id, l: g.l, one: !!g.one, o: g.o.map(fromCO) }));
    q.hd = (q.hd || []).map(h => ({ t: h[0], cid: h[1] || '', l: h[2] || h[0], pt: h[3] || null }));
    q.rx = (q.rx || []).map(r => (typeof r === 'string' ? { m: r } : Object.assign({ m: r[0] }, r[1])));
    q.sug = q.sug || []; q.ori = q.ori || []; q.orx = q.orx || []; q.enc = q.enc || [];
  });
})();

const S = {
  q: null, steps: [], restr: [], hd: 0, cid: true,
  cond: {}, des: null, enc: [], atest: null, condFree: '',
  rx: [], subs: [], rxOpen: -1,
  ori: {}, oriFree: '', more: false
};

/* ---------- utilidades ---------- */
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const lower1 = s => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function listPt(arr) {
  arr = arr.filter(Boolean);
  if (arr.length < 2) return arr.join('');
  return arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
}
const sentence = s => { s = cap(String(s).trim()); return s && !/[.!?]$/.test(s) ? s + '.' : s; };
const stepsFor = q => (q.type === 'int' ? ['cond'] : q.type === 'livre' ? ['pac', 'rx', 'ori'] : ['pac', 'cond', 'rx', 'ori']);
const hasStep = k => S.steps.includes(k);

/* ---------- remédios ---------- */
function apOf(m, apId) { const M = MEDS[m]; return M.ap.find(a => a.id === apId) || M.ap[0]; }
function medP(it) {
  const M = MEDS[it.m], a = apOf(it.m, it.ap);
  const P = Object.assign({}, M, a);
  P.tags = (M.tags || []).concat(a.tags || []);
  delete P.ap;
  return P;
}
function newItem(m, over) {
  over = over || {};
  const a = apOf(m, over.ap), P = Object.assign({}, MEDS[m], a);
  const it = { m, ap: a.id, fr: P.fr || 0, dias: P.dias || 0, prn: !!P.prn && !P.prnOff };
  ['fr', 'dias', 'prn'].forEach(k => { if (over[k] !== undefined) it[k] = over[k]; });
  return it;
}
const blockBy = tags => S.restr.find(r => (tags || []).includes(r)) || null;
const itemBlock = it => blockBy(medP(it).tags);
const medBlock = m => blockBy((MEDS[m].tags || []).concat(MEDS[m].ap[0].tags || []));
const inRx = m => S.rx.some(it => it.m === m);

/* Monta a receita do quadro aplicando as restrições: troca a apresentação, usa o substituto ou retira (com aviso). */
function buildRx() {
  const out = [], subs = [];
  const has = m => out.some(x => x.m === m);
  S.q.rx.forEach(spec => {
    const M = MEDS[spec.m];
    let it = newItem(spec.m, spec);
    const r = itemBlock(it);
    if (!r) { if (!has(it.m)) out.push(it); return; }
    const w = RL[r].w;
    const okAp = M.ap.find(a => !blockBy((M.tags || []).concat(a.tags || [])));
    if (okAp) {
      it = newItem(spec.m, Object.assign({}, spec, { ap: okAp.id }));
      if (!has(it.m)) out.push(it);
      subs.push(`${M.n}: apresentação trocada para ${okAp.l} (${w}).`);
      return;
    }
    const alts = spec.alt || M.alt || [];
    const ok = alts.filter(a => !medBlock(a));
    ok.forEach(a => { if (!has(a)) out.push(newItem(a)); });
    if (ok.length) subs.push(`${M.n} → ${listPt(ok.map(a => lower1(MEDS[a].n)))} (${w})${ok.length < alts.length ? ': revise a cobertura.' : '.'}`);
    else subs.push(`Saiu da receita: ${M.n} (${w}). Escolha outra opção, se precisar.`);
  });
  S.rx = out; S.subs = subs; S.rxOpen = -1; sortRx();
}
const VIA_ORDER = ['oral', 'topico', 'externo'];
const sortRx = () => S.rx.sort((a, b) => VIA_ORDER.indexOf(viaOf(a)) - VIA_ORDER.indexOf(viaOf(b)));

const freqText = h => (h === 24 ? '1 vez ao dia' : `de ${h}/${h} horas`);
function posText(it) {
  const P = medP(it);
  if (P.pos) return P.pos;
  const u = P.u[typeof P.q === 'number' && P.q <= 1 ? 0 : 1];
  const vt = P.vt || 'via oral';
  let s = `${P.verb || 'Tomar'} ${P.q} ${u}${/^via /.test(vt) ? ', ' : ' '}${vt}, ${freqText(it.fr)}`;
  if (P.when) s += ', ' + P.when;
  if (it.prn && P.prn) s += ', ' + P.prn;
  if (it.dias) s += `, por ${it.prn ? 'até ' : ''}${it.dias} dias`;
  s += '.';
  if (P.note) s += ' ' + P.note;
  return s;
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
const VIAS = [['oral', 'USO ORAL'], ['topico', 'USO TÓPICO'], ['externo', 'USO EXTERNO']];
const viaOf = it => medP(it).via || 'oral';
function rxLine(n, it) {
  const name = `${n}. ${medP(it).nm}`, q = qtyText(it);
  if (!q) return name;
  return `${name} ${'-'.repeat(Math.max(3, 48 - name.length - q.length))} ${q}`;
}
/* itens agrupados por via, numerados em sequência (usado no texto e na impressão) */
function rxGroups(items) {
  let n = 0;
  return VIAS.map(([v, l]) => ({ v, l, its: items.filter(it => viaOf(it) === v).map(it => ({ it, n: ++n })) })).filter(g => g.its.length);
}
function rxBlock(items) {
  return rxGroups(items).map(g => g.l + '\n' + g.its.map(({ it, n }) => rxLine(n, it) + '\n   ' + posText(it)).join('\n\n')).join('\n\n');
}
const rxSimple = () => S.rx.filter(it => !medP(it).ctrl);
const rxCtrl = () => S.rx.filter(it => medP(it).ctrl);
const rxHasAtb = () => S.rx.some(it => medP(it).atb && !medP(it).ctrl);
function rxText() {
  const p = [];
  if (rxSimple().length) p.push('RECEITA\n\n' + rxBlock(rxSimple()));
  if (rxCtrl().length) p.push('RECEITA DE CONTROLE ESPECIAL (2 vias)\n\n' + rxBlock(rxCtrl()));
  return p.join('\n\n');
}

/* ---------- conduta ---------- */
function initCond() {
  const q = S.q;
  S.cond = {};
  q.cg.forEach(g => {
    const d = g.o.filter(o => o.d).map(o => o.id);
    S.cond[g.id] = g.one ? (d[0] || null) : d;
  });
  S.des = q.des || null; S.enc = q.enc.slice(); S.atest = null; S.condFree = ''; S.hd = 0;
}
const condOn = (g, oid) => (g.one ? S.cond[g.id] === oid : (S.cond[g.id] || []).includes(oid));
function hdText() {
  const h = S.q.hd[S.hd];
  if (!h) return '';
  return `HD: ${h.t}` + (h.cid && S.cid ? ` — CID ${h.cid}` : '');
}
function condLines() {
  const L = [], des = S.des && DES[S.des] ? DES[S.des][1] : '';
  if (des && S.q.type === 'int') L.push(des); /* internação: o desfecho abre a conduta */
  S.q.cg.forEach(g => g.o.forEach(o => { if (condOn(g, o.id)) L.push(o.t); }));
  if (S.condFree.trim()) L.push(sentence(S.condFree));
  if (hasStep('rx') && S.rx.length) {
    const names = [...new Set(S.rx.map(it => lower1(MEDS[it.m].n)))];
    L.push(`Prescrição para casa: ${listPt(names)}.`);
  }
  if (des && S.q.type !== 'int') L.push(des);
  if (S.atest) L.push(`Fornecido atestado médico de ${S.atest} ${S.atest > 1 ? 'dias' : 'dia'}.`);
  Object.keys(ENC).forEach(k => { if (S.enc.includes(k)) L.push(ENC[k][1]); });
  return L;
}
function condText() {
  if (!hasStep('cond')) return '';
  const L = condLines(), hd = hdText();
  return [hd, L.length ? 'Conduta:\n' + L.map(l => '- ' + l).join('\n') : ''].filter(Boolean).join('\n');
}

/* ---------- orientações ---------- */
const oriGroup = gid => ORI_G.find(g => g.id === gid);
function initOri() {
  S.ori = {};
  ORI_G.forEach(g => { S.ori[g.id] = g.one ? null : []; });
  S.q.ori.forEach(id => setOri(id, true));
  const h = S.q.hd[S.hd];
  if (h && h.pt) S.ori.pontos = h.pt;
  S.oriFree = '';
}
function setOri(id, on) {
  const g = oriGroup(ORI[id][0]);
  if (g.one) S.ori[g.id] = on ? id : (S.ori[g.id] === id ? null : S.ori[g.id]);
  else {
    const a = S.ori[g.id].filter(x => x !== id);
    S.ori[g.id] = on ? a.concat(id) : a;
  }
}
const oriOn = id => { const g = ORI[id][0], v = S.ori[g]; return Array.isArray(v) ? v.includes(id) : v === id; };
const oriIds = gid => Object.keys(ORI).filter(id => ORI[id][0] === gid && oriOn(id));
function oriParts() {
  const L = [];
  ['dieta', 'ativ', 'cuid', 'pontos'].forEach(g => oriIds(g).forEach(id => L.push(ORI[id][2])));
  if (S.oriFree.trim()) L.push(sentence(S.oriFree));
  return { lines: L, alarm: oriIds('alarm').map(id => ORI[id][2]) };
}
function oriText() {
  if (!hasStep('ori')) return '';
  const { lines: L, alarm: A } = oriParts();
  const p = [];
  if (L.length) p.push('ORIENTAÇÕES\n' + L.map(l => '- ' + l).join('\n'));
  if (A.length) p.push('PROCURE O PRONTO-SOCORRO IMEDIATAMENTE SE TIVER:\n' + A.map((a, i) => `- ${a}${i < A.length - 1 ? ';' : '.'}`).join('\n'));
  return p.join('\n\n');
}

/* ---------- início de um atendimento ---------- */
function startQuadro(qid) {
  S.q = Q[qid]; S.steps = stepsFor(S.q); S.restr = []; S.more = false;
  initCond(); buildRx(); initOri();
}
function pickHd(i) {
  const old = S.q.hd[S.hd], neu = S.q.hd[i];
  if (old && neu && S.ori.pontos === old.pt) S.ori.pontos = neu.pt;
  S.hd = i;
}
const TABS = [['tudo', 'Tudo'], ['cond', 'Conduta'], ['rx', 'Receita'], ['ori', 'Orientações']];
function genTexts() { return { cond: condText(), rx: rxText(), ori: oriText() }; }
