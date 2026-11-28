/* Condutas e Receitas — catálogo de remédios (doses para adultos; revise antes de usar)
   n: nome curto · sub: linha de apoio no catálogo · cat: grupo do catálogo
   tags: o que cada restrição bloqueia (dip, aine, pen, sulfa, gest) · atb: antimicrobiano · ctrl: receita de controle especial
   via: oral | topico | externo · fr: intervalo em horas · prn: texto do "se necessário" (prnOff: começa desligado)
   dias: duração padrão · when: complemento depois do intervalo · note: frase extra · alt: substitutos quando bloqueado
   k: palavras extras para a busca (nomes comerciais) · pos: posologia fixa (sem ajuste de intervalo/duração) · qty: quantidade fixa ('' = sem quantidade)
   ap: apresentações; cada uma herda os campos do remédio e pode sobrescrever qualquer um (nm = nome que vai na receita). */

const U = { comp: ['comprimido', 'comprimidos'], caps: ['cápsula', 'cápsulas'], gota: ['gota', 'gotas'], ml: ['mL', 'mL'] };

const MED_CATS = [
  ['dor', 'Analgesia e anti-inflamatórios'],
  ['opi', 'Opioides · controle especial'],
  ['gi', 'Cólica, náusea e estômago'],
  ['atb', 'Antibióticos'],
  ['int', 'Intestino'],
  ['proc', 'Proctologia'],
  ['pele', 'Pele e feridas']
];

const MEDS = {
  dip: { k: 'novalgina', n: 'Dipirona', cat: 'dor', sub: 'Analgésico e antitérmico', tags: ['dip'], fr: 6, prn: 'se dor ou febre', alt: ['para'], ap: [
    { id: '1g', l: '1 g', nm: 'Dipirona 1 g', u: U.comp, q: 1 },
    { id: '500', l: '500 mg', nm: 'Dipirona 500 mg', u: U.comp, q: 1 },
    { id: 'gts', l: 'Gotas', nm: 'Dipirona 500 mg/mL solução oral (gotas)', u: U.gota, q: 40, pk: 'frasco' }] },
  para: { k: 'tylenol', n: 'Paracetamol', cat: 'dor', sub: 'Analgésico e antitérmico', fr: 6, prn: 'se dor ou febre', ap: [
    { id: '750', l: '750 mg', nm: 'Paracetamol 750 mg', u: U.comp, q: 1 },
    { id: '500', l: '500 mg', nm: 'Paracetamol 500 mg', u: U.comp, q: 2 }] },
  ibu: { k: 'advil alivium', n: 'Ibuprofeno', cat: 'dor', sub: 'Anti-inflamatório', tags: ['aine', 'gest'], fr: 8, dias: 5, when: 'após as refeições', ap: [
    { id: '600', l: '600 mg', nm: 'Ibuprofeno 600 mg', u: U.comp, q: 1 },
    { id: '400', l: '400 mg', nm: 'Ibuprofeno 400 mg', u: U.comp, q: 1 }] },
  ceto: { k: 'profenid', n: 'Cetoprofeno', cat: 'dor', sub: 'Anti-inflamatório', tags: ['aine', 'gest'], fr: 12, dias: 5, when: 'após as refeições', ap: [
    { id: '100', l: '100 mg', nm: 'Cetoprofeno 100 mg', u: U.comp, q: 1 }] },
  nime: { k: 'nisulid', n: 'Nimesulida', cat: 'dor', sub: 'Anti-inflamatório', tags: ['aine', 'gest'], fr: 12, dias: 5, when: 'após as refeições', ap: [
    { id: '100', l: '100 mg', nm: 'Nimesulida 100 mg', u: U.comp, q: 1 }] },

  tram: { k: 'tramal', n: 'Tramadol', cat: 'opi', sub: 'Dor forte', ctrl: true, fr: 8, dias: 5, prn: 'se dor forte', ap: [
    { id: '50', l: '50 mg', nm: 'Cloridrato de tramadol 50 mg', u: U.caps, q: 1 }] },
  cod: { k: 'tylex', n: 'Paracetamol + codeína', cat: 'opi', sub: 'Dor forte · já contém paracetamol', ctrl: true, fr: 6, dias: 5, prn: 'se dor forte',
    note: 'Já contém paracetamol: não tome junto com outro remédio que tenha paracetamol.', ap: [
    { id: '30', l: '500 + 30 mg', nm: 'Paracetamol 500 mg + fosfato de codeína 30 mg', u: U.comp, q: 1 }] },

  escop: { k: 'buscopan hioscina', n: 'Escopolamina', cat: 'gi', sub: 'Antiespasmódico', fr: 8, prn: 'se cólica', ap: [
    { id: '10', l: '10 mg', nm: 'Butilbrometo de escopolamina 10 mg', u: U.comp, q: 1 },
    { id: 'dip', l: '+ dipirona', nm: 'Butilbrometo de escopolamina 10 mg + dipirona 250 mg', u: U.comp, q: 1, fr: 6, prn: 'se dor ou cólica', tags: ['dip'] }] },
  ondan: { k: 'vonau zofran', n: 'Ondansetrona', cat: 'gi', sub: 'Antiemético', fr: 8, prn: 'se náusea ou vômito', verb: 'Dissolver', vt: 'sobre a língua', ap: [
    { id: '8', l: '8 mg', nm: 'Ondansetrona 8 mg comprimido orodispersível', u: U.comp, q: 1 },
    { id: '4', l: '4 mg', nm: 'Ondansetrona 4 mg comprimido orodispersível', u: U.comp, q: 1 }] },
  metoc: { k: 'plasil', n: 'Metoclopramida', cat: 'gi', sub: 'Antiemético', fr: 8, prn: 'se náusea ou vômito', ap: [
    { id: '10', l: '10 mg', nm: 'Cloridrato de metoclopramida 10 mg', u: U.comp, q: 1 }] },
  ome: { k: 'losec', n: 'Omeprazol', cat: 'gi', sub: 'Protetor gástrico', fr: 24, dias: 7, when: 'em jejum, 30 minutos antes do café da manhã', ap: [
    { id: '20', l: '20 mg', nm: 'Omeprazol 20 mg', u: U.caps, q: 1 },
    { id: '40', l: '40 mg', nm: 'Omeprazol 40 mg', u: U.caps, q: 1 }] },
  simet: { k: 'luftal dimeticona', n: 'Simeticona', cat: 'gi', sub: 'Gases', fr: 8, prn: 'se gases ou estufamento', ap: [
    { id: '40', l: '40 mg', nm: 'Simeticona 40 mg', u: U.comp, q: 1 }] },

  amoxclav: { k: 'clavulin penicilina', n: 'Amoxicilina + clavulanato', cat: 'atb', atb: true, tags: ['pen'], fr: 12, dias: 7, alt: ['clinda'], ap: [
    { id: '875', l: '875/125 mg', nm: 'Amoxicilina 875 mg + clavulanato de potássio 125 mg', u: U.comp, q: 1 },
    { id: '500', l: '500/125 mg', nm: 'Amoxicilina 500 mg + clavulanato de potássio 125 mg', u: U.comp, q: 1, fr: 8 }] },
  cefal: { k: 'keflex', n: 'Cefalexina', cat: 'atb', sub: 'Pele e partes moles', atb: true, tags: ['pen'], fr: 6, dias: 7, alt: ['clinda'], ap: [
    { id: '500', l: '500 mg', nm: 'Cefalexina 500 mg', u: U.caps, q: 1 }] },
  clinda: { k: 'dalacin', n: 'Clindamicina', cat: 'atb', sub: 'Opção na alergia a penicilina', atb: true, fr: 6, dias: 7, ap: [
    { id: '300', l: '300 mg', nm: 'Cloridrato de clindamicina 300 mg', u: U.caps, q: 1 }] },
  cipro: { k: 'cipro quinolona', n: 'Ciprofloxacino', cat: 'atb', atb: true, tags: ['gest'], fr: 12, dias: 7, ap: [
    { id: '500', l: '500 mg', nm: 'Cloridrato de ciprofloxacino 500 mg', u: U.comp, q: 1 }] },
  metro: { k: 'flagyl', n: 'Metronidazol', cat: 'atb', atb: true, fr: 8, dias: 7, note: 'Não tome bebida alcoólica durante o tratamento e até 2 dias depois.', ap: [
    { id: '400', l: '400 mg', nm: 'Metronidazol 400 mg', u: U.comp, q: 1 }] },
  smx: { k: 'bactrim', n: 'Sulfametoxazol + trimetoprima', cat: 'atb', sub: 'Cobre MRSA comunitário', atb: true, tags: ['sulfa', 'gest'], fr: 12, dias: 7, alt: ['clinda'], ap: [
    { id: '800', l: '800/160 mg', nm: 'Sulfametoxazol 800 mg + trimetoprima 160 mg', u: U.comp, q: 1 }] },

  lactu: { k: 'lactulona laxante', n: 'Lactulose', cat: 'int', sub: 'Laxativo', fr: 12, note: 'Ajuste a dose para manter as fezes pastosas.', ap: [
    { id: 'x', l: 'Xarope', nm: 'Lactulose 667 mg/mL xarope', u: U.ml, q: 15, pk: 'frasco' }] },
  macro: { k: 'muvinlax peg laxante', n: 'Macrogol 3350', cat: 'int', sub: 'Laxativo', ap: [
    { id: 's', l: 'Sachê', nm: 'Macrogol 3350 + eletrólitos, pó para solução oral (sachê)', qty: '1 caixa',
      pos: 'Dissolver 1 sachê em 125 mL de água e tomar 1 a 2 vezes ao dia, até as fezes ficarem pastosas.' }] },
  psyl: { k: 'metamucil fibra', n: 'Psyllium', cat: 'int', sub: 'Fibra', ap: [
    { id: 's', l: 'Sachê', nm: 'Psyllium (Plantago ovata) pó, sachê', qty: '1 caixa',
      pos: 'Dissolver 1 sachê em 1 copo (200 mL) de água e tomar em seguida, 1 a 2 vezes ao dia. Beba bastante água ao longo do dia.' }] },

  banho: { k: 'assento', n: 'Banho de assento', cat: 'proc', sub: 'Água morna, sem remédio', via: 'externo', ap: [
    { id: 'a', l: 'Água morna', nm: 'Banho de assento com água morna', qty: '',
      pos: 'Sentar em uma bacia com água morna (que não queime) por 10 a 15 minutos, 3 a 4 vezes ao dia e após cada evacuação.' }] },
  dios: { k: 'daflon hemorroida', n: 'Diosmina + hesperidina', cat: 'proc', sub: 'Crise hemorroidária', ap: [
    { id: '500', l: '450/50 mg', nm: 'Diosmina 450 mg + hesperidina 50 mg', qty: '36 comprimidos',
      pos: 'Na crise: tomar 2 comprimidos, via oral, de 8/8 horas por 4 dias e, depois, 2 comprimidos de 12/12 horas por 3 dias.' },
    { id: '1000', l: '900/100 mg', nm: 'Diosmina 900 mg + hesperidina 100 mg', qty: '18 comprimidos',
      pos: 'Na crise: tomar 1 comprimido, via oral, de 8/8 horas por 4 dias e, depois, 1 comprimido de 12/12 horas por 3 dias.' }] },
  polic: { k: 'proctyl hemorroida', n: 'Policresuleno + cinchocaína', cat: 'proc', sub: 'Pomada anal', via: 'topico', ap: [
    { id: 'p', l: 'Pomada', nm: 'Policresuleno 50 mg/g + cloridrato de cinchocaína 10 mg/g pomada', qty: '1 tubo',
      pos: 'Aplicar na região anal 2 a 3 vezes ao dia e após cada evacuação, por até 10 dias.' }] },
  lido: { k: 'xylocaina anestesico', n: 'Lidocaína gel', cat: 'proc', sub: 'Anestésico local', via: 'topico', ap: [
    { id: 'g', l: '2% gel', nm: 'Cloridrato de lidocaína 2% gel', qty: '1 tubo',
      pos: 'Aplicar uma pequena quantidade na região anal antes e depois de evacuar, até 4 vezes ao dia.' }] },
  dilt: { k: 'fissura', n: 'Diltiazem pomada', cat: 'proc', sub: 'Fissura anal · manipulado', via: 'topico', ap: [
    { id: 'p', l: '2% · 30 g', nm: 'Diltiazem 2% pomada (manipular 30 g)', qty: '1 pote',
      pos: 'Aplicar uma pequena quantidade (do tamanho de uma ervilha) na borda do ânus, 2 vezes ao dia, por 6 a 8 semanas.' }] },

  sulfa: { k: 'dermazine queimadura', n: 'Sulfadiazina de prata', cat: 'pele', sub: 'Queimaduras', tags: ['sulfa'], via: 'topico', ap: [
    { id: 'c', l: '1% creme', nm: 'Sulfadiazina de prata 1% creme', qty: '1 tubo',
      pos: 'Lavar a queimadura com água e sabão neutro, aplicar uma camada fina do creme e cobrir com gaze, 1 vez ao dia.' }] },
  neob: { k: 'nebacetin', n: 'Neomicina + bacitracina', cat: 'pele', sub: 'Pomada antibiótica', via: 'topico', ap: [
    { id: 'p', l: 'Pomada', nm: 'Sulfato de neomicina 5 mg/g + bacitracina zíncica 250 UI/g pomada', qty: '1 tubo',
      pos: 'Aplicar uma camada fina sobre os pontos, 2 vezes ao dia, após a limpeza, por 7 dias.' }] }
};

/* Restrições do paciente: cada uma bloqueia os remédios com a tag de mesmo id */
const RESTR = [
  { id: 'dip', l: 'Alergia a dipirona', sub: 'Troca por paracetamol', w: 'alergia a dipirona' },
  { id: 'aine', l: 'Sem anti-inflamatório', sub: 'Alergia, DRC, úlcera ou anticoagulado', w: 'sem anti-inflamatório' },
  { id: 'pen', l: 'Alergia a penicilina', sub: 'Evita também a cefalexina', w: 'alergia a penicilina' },
  { id: 'sulfa', l: 'Alergia a sulfa', sub: 'Sulfametoxazol e sulfadiazina', w: 'alergia a sulfa' },
  { id: 'gest', l: 'Gestante', sub: 'Evita anti-inflamatório, quinolona e sulfa', w: 'gestante' }
];
