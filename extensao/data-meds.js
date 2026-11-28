/* Condutas e Receitas — remédios (doses para adultos; revise antes de usar)
   n: nome curto · k: nomes comerciais (só para a busca) · ctrl: receita de controle especial
   tags: alergias que bloqueiam o remédio (dip, aine, pen, sulfa) · alt: similar sugerido quando bloqueado
   via: oral | topico | externo · fr: intervalo em horas · prn: texto do "se necessário" · dias: duração padrão
   when: complemento depois do intervalo · note: frase extra · pos: posologia fixa · qty: quantidade fixa ('' = sem quantidade)
   ap: apresentações; cada uma herda os campos do remédio e pode sobrescrever qualquer um (nm = nome que vai na receita)
   sus: true = está na RENAME 2024 (componente básico; a farmácia de cada município pode não ter) · 'esp' = só no componente especializado
   (conferido na RENAME 2024, 1ª edição, Portaria GM/MS nº 6.324/2024) */

const U = { comp: ['comprimido', 'comprimidos'], caps: ['cápsula', 'cápsulas'], gota: ['gota', 'gotas'], ml: ['mL', 'mL'] };

const MEDS = {
  dip: { k: 'novalgina', n: 'Dipirona', tags: ['dip'], fr: 6, prn: 'se dor ou febre', alt: ['para'], ap: [
    { id: '1g', l: '1 g', nm: 'Dipirona 1 g', u: U.comp, q: 1 },
    { id: '500', l: '500 mg', nm: 'Dipirona 500 mg', u: U.comp, q: 2, sus: true },
    { id: 'gts', l: 'Gotas', nm: 'Dipirona 500 mg/mL solução oral (gotas)', u: U.gota, q: 40, pk: 'frasco', sus: true }] },
  para: { k: 'tylenol', n: 'Paracetamol', fr: 6, prn: 'se dor ou febre', ap: [
    { id: '750', l: '750 mg', nm: 'Paracetamol 750 mg', u: U.comp, q: 1 },
    { id: '500', l: '500 mg', nm: 'Paracetamol 500 mg', u: U.comp, q: 2, sus: true }] },
  ibu: { k: 'advil alivium', n: 'Ibuprofeno', tags: ['aine'], fr: 8, dias: 5, when: 'após as refeições', ap: [
    { id: '600', l: '600 mg', nm: 'Ibuprofeno 600 mg', u: U.comp, q: 1, sus: true },
    { id: '300', l: '300 mg', nm: 'Ibuprofeno 300 mg', u: U.comp, q: 2, sus: true }] },
  ceto: { k: 'profenid', n: 'Cetoprofeno', tags: ['aine'], fr: 12, dias: 5, when: 'após as refeições', ap: [
    { id: '100', l: '100 mg', nm: 'Cetoprofeno 100 mg', u: U.comp, q: 1 }] },
  nime: { k: 'nisulid', n: 'Nimesulida', tags: ['aine'], fr: 12, dias: 5, when: 'após as refeições', ap: [
    { id: '100', l: '100 mg', nm: 'Nimesulida 100 mg', u: U.comp, q: 1 }] },

  tram: { k: 'tramal', n: 'Tramadol', ctrl: true, fr: 8, dias: 5, prn: 'se dor forte', ap: [
    { id: '50', l: '50 mg', nm: 'Cloridrato de tramadol 50 mg', u: U.caps, q: 1 }] },
  codeina: { k: 'codein', n: 'Codeína', ctrl: true, fr: 6, dias: 5, prn: 'se dor forte', ap: [
    { id: '30', l: '30 mg', nm: 'Fosfato de codeína 30 mg', u: U.comp, q: 1, sus: 'esp' }] },
  cod: { k: 'tylex', n: 'Paracetamol + codeína', ctrl: true, fr: 6, dias: 5, prn: 'se dor forte',
    note: 'Já contém paracetamol: não tome junto com outro remédio que tenha paracetamol.', ap: [
    { id: '30', l: '500 + 30 mg', nm: 'Paracetamol 500 mg + fosfato de codeína 30 mg', u: U.comp, q: 1 }] },

  escop: { k: 'buscopan hioscina', n: 'Escopolamina', fr: 8, prn: 'se cólica', ap: [
    { id: '10', l: '10 mg', nm: 'Butilbrometo de escopolamina 10 mg', u: U.comp, q: 1 },
    { id: 'dip', l: '+ dipirona', nm: 'Butilbrometo de escopolamina 10 mg + dipirona 250 mg', u: U.comp, q: 1, fr: 6, prn: 'se dor ou cólica', tags: ['dip'] }] },
  simet: { k: 'luftal dimeticona', n: 'Simeticona', fr: 8, prn: 'se gases ou estufamento', ap: [
    { id: '40', l: '40 mg', nm: 'Simeticona 40 mg', u: U.comp, q: 1 }] },
  ome: { k: 'losec', n: 'Omeprazol', fr: 24, dias: 7, when: 'em jejum, 30 minutos antes do café da manhã', ap: [
    { id: '20', l: '20 mg', nm: 'Omeprazol 20 mg', u: U.caps, q: 1, sus: true },
    { id: '40', l: '40 mg', nm: 'Omeprazol 40 mg', u: U.caps, q: 1 }] },
  ondan: { k: 'vonau zofran', n: 'Ondansetrona', fr: 8, prn: 'se náusea ou vômito', ap: [
    { id: '8odt', l: '8 mg sublingual', nm: 'Ondansetrona 8 mg comprimido orodispersível', u: U.comp, q: 1, verb: 'Dissolver', vt: 'sobre a língua', sus: true },
    { id: '8', l: '8 mg comprimido', nm: 'Cloridrato de ondansetrona 8 mg', u: U.comp, q: 1, sus: true },
    { id: '4', l: '4 mg comprimido', nm: 'Cloridrato de ondansetrona 4 mg', u: U.comp, q: 1, sus: true }] },
  metoc: { k: 'plasil', n: 'Metoclopramida', fr: 8, prn: 'se náusea ou vômito', ap: [
    { id: '10', l: '10 mg', nm: 'Cloridrato de metoclopramida 10 mg', u: U.comp, q: 1, sus: true }] },

  amoxclav: { k: 'clavulin penicilina', n: 'Amoxicilina + clavulanato', atb: true, tags: ['pen'], fr: 12, dias: 7, alt: ['clinda'], ap: [
    { id: '875', l: '875/125 mg', nm: 'Amoxicilina 875 mg + clavulanato de potássio 125 mg', u: U.comp, q: 1 },
    { id: '500', l: '500/125 mg', nm: 'Amoxicilina 500 mg + clavulanato de potássio 125 mg', u: U.comp, q: 1, fr: 8, sus: true }] },
  amox: { k: 'amoxil penicilina', n: 'Amoxicilina', atb: true, tags: ['pen'], fr: 8, dias: 7, alt: ['clinda'], ap: [
    { id: '500', l: '500 mg', nm: 'Amoxicilina 500 mg', u: U.caps, q: 1, sus: true }] },
  cefal: { k: 'keflex', n: 'Cefalexina', atb: true, tags: ['pen'], fr: 6, dias: 7, alt: ['clinda'], ap: [
    { id: '500', l: '500 mg', nm: 'Cefalexina 500 mg', u: U.caps, q: 1, sus: true }] },
  clinda: { k: 'dalacin', n: 'Clindamicina', atb: true, fr: 6, dias: 7, ap: [
    { id: '300', l: '300 mg', nm: 'Cloridrato de clindamicina 300 mg', u: U.caps, q: 1, sus: true }] },
  cipro: { k: 'cipro quinolona', n: 'Ciprofloxacino', atb: true, fr: 12, dias: 7, ap: [
    { id: '500', l: '500 mg', nm: 'Cloridrato de ciprofloxacino 500 mg', u: U.comp, q: 1, sus: true }] },
  metro: { k: 'flagyl', n: 'Metronidazol', atb: true, fr: 8, dias: 7, note: 'Não tome bebida alcoólica durante o tratamento e até 2 dias depois.', ap: [
    { id: '400', l: '400 mg', nm: 'Metronidazol 400 mg', u: U.comp, q: 1, sus: true }] },
  smx: { k: 'bactrim', n: 'Sulfametoxazol + trimetoprima', atb: true, tags: ['sulfa'], fr: 12, dias: 7, alt: ['clinda'], ap: [
    { id: '800', l: '800/160 mg', nm: 'Sulfametoxazol 800 mg + trimetoprima 160 mg', u: U.comp, q: 1 },
    { id: '400', l: '400/80 mg', nm: 'Sulfametoxazol 400 mg + trimetoprima 80 mg', u: U.comp, q: 2, sus: true }] },

  lactu: { k: 'lactulona laxante', n: 'Lactulose', fr: 12, note: 'Ajuste a dose para manter as fezes pastosas.', ap: [
    { id: 'x', l: 'Xarope', nm: 'Lactulose 667 mg/mL xarope', u: U.ml, q: 15, pk: 'frasco', sus: true }] },
  macro: { k: 'muvinlax peg laxante', n: 'Macrogol 3350', ap: [
    { id: 's', l: 'Sachê', nm: 'Macrogol 3350 + eletrólitos, pó para solução oral (sachê)', qty: '1 caixa',
      pos: 'Dissolver 1 sachê em 125 mL de água e tomar 1 a 2 vezes ao dia, até as fezes ficarem pastosas.' }] },
  psyl: { k: 'metamucil fibra', n: 'Psyllium', ap: [
    { id: 's', l: 'Sachê', nm: 'Psyllium (Plantago ovata) pó, sachê', qty: '1 caixa', sus: true,
      pos: 'Dissolver 1 sachê em 1 copo (200 mL) de água e tomar em seguida, 1 a 2 vezes ao dia. Beba bastante água ao longo do dia.' }] },

  oleo: { k: 'nujol laxante', n: 'Óleo mineral', ap: [
    { id: 'o', l: 'Frasco', nm: 'Óleo mineral', qty: '1 frasco', sus: true,
      pos: 'Tomar 1 colher de sopa (15 mL) à noite, longe das refeições. Não usar deitado nem em quem engasga com facilidade.' }] },

  banho: { k: 'assento', n: 'Banho de assento', via: 'externo', nomed: true, ap: [
    { id: 'a', l: 'Água morna', nm: 'Banho de assento com água morna', qty: '',
      pos: 'Sentar em uma bacia com água morna (que não queime) por 10 a 15 minutos, 3 a 4 vezes ao dia e após cada evacuação.' }] },
  dios: { k: 'daflon hemorroida', n: 'Diosmina + hesperidina', ap: [
    { id: '500', l: '450/50 mg', nm: 'Diosmina 450 mg + hesperidina 50 mg', qty: '36 comprimidos',
      pos: 'Na crise: tomar 2 comprimidos, via oral, de 8/8 horas por 4 dias e, depois, 2 comprimidos de 12/12 horas por 3 dias.' },
    { id: '1000', l: '900/100 mg', nm: 'Diosmina 900 mg + hesperidina 100 mg', qty: '18 comprimidos',
      pos: 'Na crise: tomar 1 comprimido, via oral, de 8/8 horas por 4 dias e, depois, 1 comprimido de 12/12 horas por 3 dias.' }] },
  polic: { k: 'proctyl hemorroida', n: 'Policresuleno + cinchocaína', via: 'topico', ap: [
    { id: 'p', l: 'Pomada', nm: 'Policresuleno 50 mg/g + cloridrato de cinchocaína 10 mg/g pomada', qty: '1 tubo',
      pos: 'Aplicar na região anal 2 a 3 vezes ao dia e após cada evacuação, por até 10 dias.' }] },
  lido: { k: 'xylocaina anestesico', n: 'Lidocaína gel', via: 'topico', ap: [
    { id: 'g', l: '2% gel', nm: 'Cloridrato de lidocaína 2% gel', qty: '1 tubo', sus: true,
      pos: 'Aplicar uma pequena quantidade na região anal antes e depois de evacuar, até 4 vezes ao dia.' }] },
  dilt: { k: 'fissura manipulado', n: 'Diltiazem pomada', via: 'topico', ap: [
    { id: 'p', l: '2% manipulado', nm: 'Diltiazem 2% pomada (manipular 30 g)', qty: '1 pote',
      pos: 'Aplicar uma pequena quantidade (do tamanho de uma ervilha) na borda do ânus, 2 vezes ao dia, por 6 a 8 semanas.' }] },

  sulfa: { k: 'dermazine queimadura', n: 'Sulfadiazina de prata', tags: ['sulfa'], via: 'topico', ap: [
    { id: 'c', l: '1% creme', nm: 'Sulfadiazina de prata 1% creme', qty: '1 tubo', sus: true,
      pos: 'Lavar a queimadura com água e sabão neutro, aplicar uma camada fina do creme e cobrir com gaze, 1 vez ao dia.' }] },
  neob: { k: 'nebacetin', n: 'Neomicina + bacitracina', via: 'topico', ap: [
    { id: 'p', l: 'Pomada', nm: 'Sulfato de neomicina 5 mg/g + bacitracina zíncica 250 UI/g pomada', qty: '1 tubo',
      pos: 'Aplicar uma camada fina sobre os pontos, 2 vezes ao dia, após a limpeza, por 7 dias.' }] }
};

/* Classes que aparecem para escolher. one: só um por vez (tocar em outro troca pelo similar). */
const CLASSES = [
  { id: 'dor', l: 'Analgésico', one: true, m: ['dip', 'para'] },
  { id: 'aine', l: 'Anti-inflamatório (AINE)', one: true, m: ['ibu', 'ceto', 'nime'] },
  { id: 'opi', l: 'Opioide · controle especial', one: true, m: ['tram', 'codeina', 'cod'] },
  { id: 'atb', l: 'Antibiótico', m: ['amoxclav', 'amox', 'cefal', 'clinda', 'cipro', 'metro', 'smx'] },
  { id: 'gi', l: 'Cólica, gases e estômago', m: ['escop', 'simet', 'ome'] },
  { id: 'emes', l: 'Antiemético', one: true, m: ['ondan', 'metoc'] },
  { id: 'int', l: 'Laxativo e fibra', m: ['lactu', 'psyl', 'oleo', 'macro'] },
  { id: 'proc', l: 'Proctologia', m: ['banho', 'dios', 'polic', 'lido', 'dilt'] },
  { id: 'pele', l: 'Pele e feridas', m: ['sulfa', 'neob'] }
];
const CORE = ['dor', 'aine', 'opi', 'atb']; /* sempre visíveis */

const ALLERGIES = [['dip', 'Dipirona'], ['aine', 'Anti-inflamatório'], ['pen', 'Penicilina'], ['sulfa', 'Sulfa']];
