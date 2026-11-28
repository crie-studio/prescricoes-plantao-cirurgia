/* Condutas e Receitas — receitas prontas por quadro ou queixa
   rx: remédios que já vêm marcados ('id' do data-meds.js ou ['id', {ap, fr, dias, prn, alt}]; alt = similar na alergia)
   ori: orientações e sinais de alarme que entram quando "Com orientações" está ligado */

const CATS = [
  ['queixa', 'Queixas'],
  ['ps', 'Alta do pronto-socorro'],
  ['procto', 'Proctologia'],
  ['pele', 'Pele e partes moles'],
  ['po', 'Alta pós-operatória']
];

/* orientações ao paciente, na ordem em que saem no texto */
const ORI = {
  hipog: 'Evite alimentos gordurosos: frituras, carnes gordas, embutidos, leite integral, queijos amarelos e doces com creme.',
  leve: 'Faça uma alimentação leve, em pequenas porções, e beba bastante líquido.',
  pres: 'Nos primeiros dias, faça uma alimentação leve e com poucas fibras; depois da melhora, volte aos poucos a comer frutas, verduras e cereais integrais.',
  fibras: 'Coma alimentos ricos em fibras (frutas, verduras, legumes, aveia e pães integrais) e beba pelo menos 2 litros de água por dia.',
  livre: 'Pode comer normalmente, conforme a aceitação.',
  habito: 'Vá ao banheiro sempre que sentir vontade, sem adiar, de preferência depois das refeições.',
  rep: 'Faça repouso relativo nos próximos dias.',
  esf: 'Evite esforço físico e carregar peso até a consulta com o cirurgião.',
  esf30: 'Não carregue peso acima de 5 kg e evite esforço físico por 30 dias.',
  camin: 'Caminhe dentro de casa várias vezes ao dia, desde o primeiro dia.',
  dirig: 'Não dirija enquanto sentir dor ou estiver usando remédio que dá sono.',
  resp: 'Respire fundo e tussa a cada 1 hora enquanto estiver acordado, mesmo com dor; abrace um travesseiro contra o peito para tossir.',
  seco24: 'Mantenha o curativo seco nas primeiras 24 horas.',
  ferida: 'Lave a ferida com água corrente e sabão neutro durante o banho e seque bem com uma toalha limpa.',
  curat: 'Troque o curativo 1 vez ao dia ou sempre que molhar ou sujar.',
  banhopo: 'Pode tomar banho normalmente: lave os cortes com água e sabão neutro e seque bem. Se estiverem secos, não precisam de curativo.',
  gaze: 'Use uma gaze ou um absorvente na região para absorver a secreção e troque sempre que sujar.',
  gelo: 'Faça compressas frias (gelo envolto em um pano) por 15 minutos, 3 a 4 vezes ao dia, nos primeiros 2 dias.',
  elevar: 'Mantenha o braço ou a perna afetada elevada sempre que possível.',
  papel: 'Evite papel higiênico: lave a região com água e sabão neutro após evacuar.',
  forca: 'Não faça força para evacuar e não fique muito tempo sentado no vaso sanitário.',
  bolhas: 'Não estoure as bolhas e não passe pasta de dente, manteiga, pó de café ou outros produtos caseiros.',
  calcado: 'Use calçado aberto ou folgado até cicatrizar.',
  molho: 'A partir de amanhã, deixe o pé de molho em água morna com sabão neutro por 15 minutos, 2 vezes ao dia.',
  unha: 'Corte as unhas retas, sem arredondar os cantos.',
  vacina: 'Compareça à unidade de saúde nas datas marcadas para completar a vacina antirrábica.',
  animal: 'Se foi cão ou gato, observe o animal por 10 dias: se ele adoecer, sumir ou morrer, avise a unidade de saúde.',
  antib: 'Tome o antibiótico nos horários certos até o fim, mesmo que melhore antes.',
  roxo: 'Um pouco de inchaço e manchas roxas perto do corte são comuns e melhoram em alguns dias.',
  pontos: 'Retire os pontos na unidade de saúde: em 5 dias na face, 7 a 10 dias no couro cabeludo e no tronco, 10 a 14 dias nos braços, nas mãos e nas pernas.',
  sol: 'Proteja a cicatriz do sol por 6 meses, com roupa ou protetor solar.'
};

/* sinais de alarme: "Procure o pronto-socorro se tiver…" */
const ALARM = {
  febre: 'febre (temperatura acima de 37,8 °C) ou calafrios',
  dor: 'dor forte ou que não melhora com os remédios',
  vom: 'vômitos que não param',
  ict: 'pele ou olhos amarelados, urina escura ou fezes claras',
  dist: 'barriga inchada, sem eliminar gases ou fezes',
  sang: 'sangramento que não para com compressão',
  sanganal: 'sangramento pelo ânus em grande quantidade',
  secr: 'vermelhidão, calor, inchaço ou pus na ferida',
  verm: 'vermelhidão ou inchaço que aumenta ou se espalha',
  bolha: 'bolhas, manchas roxas ou escuras na pele',
  ar: 'falta de ar ou tosse com sangue',
  tont: 'tontura, desmaio, palidez ou suor frio',
  urina: 'dificuldade para urinar',
  hemat: 'sangue na urina',
  hern: 'caroço da hérnia endurecido, muito dolorido, arroxeado ou que não volta para dentro'
};

const QUADROS = [
/* ---------- queixas ---------- */
{ id: 'dor', cat: 'queixa', l: 'Dor', d: 'Analgesia simples', rx: ['dip'], ori: ['dor', 'febre'] },
{ id: 'dorinf', cat: 'queixa', l: 'Dor com inflamação', d: 'Dipirona e anti-inflamatório', rx: ['dip', 'ibu'], ori: ['dor', 'febre'] },
{ id: 'dorforte', cat: 'queixa', l: 'Dor forte', d: 'Com tramadol (controle especial)', rx: ['dip', 'ibu', 'tram'], ori: ['dirig', 'dor', 'febre'] },
{ id: 'nausea', cat: 'queixa', l: 'Náuseas e vômitos', d: 'Antiemético se necessário', rx: ['ondan'], ori: ['leve', 'vom', 'dor'] },

/* ---------- alta do PS ---------- */
{ id: 'colica', cat: 'ps', l: 'Cólica biliar', d: 'Colelitíase sintomática', rx: ['dip', 'escop', 'ondan'], ori: ['hipog', 'febre', 'dor', 'vom', 'ict'] },
{ id: 'dorabd', cat: 'ps', l: 'Dor abdominal inespecífica', d: 'Sem sinais de abdome agudo', rx: ['dip', 'escop'], ori: ['leve', 'febre', 'dor', 'vom', 'dist'] },
{ id: 'divert', cat: 'ps', l: 'Diverticulite não complicada', d: 'Antibiótico e analgesia', rx: [['amoxclav', { alt: ['cipro', 'metro'] }], 'dip'], ori: ['pres', 'antib', 'febre', 'dor', 'vom', 'dist', 'sanganal'] },
{ id: 'hernia', cat: 'ps', l: 'Hérnia não complicada', d: 'Redutível, aguardando cirurgia', rx: ['dip'], ori: ['esf', 'hern', 'dor', 'vom', 'dist'] },
{ id: 'constip', cat: 'ps', l: 'Constipação / fecaloma', d: 'Laxativo', rx: ['lactu'], ori: ['fibras', 'habito', 'dist', 'vom', 'dor', 'sanganal'] },
{ id: 'contusao', cat: 'ps', l: 'Trauma leve (contusão)', d: 'Exames sem lesões', rx: ['dip'], ori: ['rep', 'gelo', 'dor', 'tont', 'vom', 'dist', 'hemat'] },
{ id: 'costela', cat: 'ps', l: 'Fratura de costela', d: 'Analgesia em horário fixo', rx: [['dip', { prn: false, dias: 7 }], 'ibu', 'tram'], ori: ['rep', 'dirig', 'resp', 'ar', 'dor', 'febre'] },

/* ---------- proctologia ---------- */
{ id: 'hemor', cat: 'procto', l: 'Crise hemorroidária', d: 'Inclui trombose hemorroidária', rx: ['dios', 'psyl', 'dip', 'polic', 'banho'], ori: ['fibras', 'papel', 'forca', 'sanganal', 'dor', 'febre'] },
{ id: 'fissura', cat: 'procto', l: 'Fissura anal aguda', d: 'Tratamento clínico', rx: ['psyl', 'dip', 'dilt', 'lido', 'banho'], ori: ['fibras', 'papel', 'forca', 'sanganal', 'dor', 'febre'] },
{ id: 'absperi', cat: 'procto', l: 'Abscesso perianal drenado', d: 'Após drenagem', rx: ['dip', 'ibu', 'banho'], ori: ['gaze', 'papel', 'fibras', 'febre', 'dor', 'verm', 'urina'] },

/* ---------- pele e partes moles ---------- */
{ id: 'abscesso', cat: 'pele', l: 'Abscesso cutâneo drenado', d: 'Inclui cisto pilonidal', rx: ['dip', 'ibu'], ori: ['ferida', 'curat', 'febre', 'verm', 'dor'] },
{ id: 'celulite', cat: 'pele', l: 'Celulite / erisipela', d: 'Antibiótico oral', rx: ['cefal', 'dip'], ori: ['rep', 'elevar', 'antib', 'febre', 'verm', 'bolha', 'dor'] },
{ id: 'ferimento', cat: 'pele', l: 'Ferimento suturado', d: 'Corto-contuso, sutura no PS', rx: ['dip'], ori: ['seco24', 'ferida', 'curat', 'pontos', 'sol', 'febre', 'secr', 'sang'] },
{ id: 'mordedura', cat: 'pele', l: 'Mordedura de animal', d: 'Antibiótico profilático', rx: [['amoxclav', { dias: 5, alt: ['smx', 'clinda'] }], 'dip'], ori: ['ferida', 'curat', 'antib', 'vacina', 'animal', 'febre', 'secr', 'verm', 'dor'] },
{ id: 'unha', cat: 'pele', l: 'Unha encravada', d: 'Após cantoplastia ou drenagem', rx: ['dip', 'ibu'], ori: ['elevar', 'calcado', 'curat', 'molho', 'unha', 'febre', 'secr', 'dor'] },
{ id: 'queim', cat: 'pele', l: 'Queimadura pequena', d: '1º ou 2º grau superficial', rx: ['sulfa', 'dip'], ori: ['bolhas', 'curat', 'sol', 'febre', 'secr', 'dor'] },

/* ---------- alta pós-operatória ---------- */
{ id: 'pocole', cat: 'po', l: 'Colecistectomia', d: 'Alta pós-operatória', rx: ['dip', 'ibu', 'ondan'], ori: ['hipog', 'esf30', 'camin', 'banhopo', 'febre', 'dor', 'vom', 'ict', 'secr'] },
{ id: 'poapendi', cat: 'po', l: 'Apendicectomia', d: 'Alta pós-operatória', rx: ['dip', 'ibu', 'ondan'], ori: ['leve', 'esf30', 'camin', 'banhopo', 'febre', 'dor', 'vom', 'dist', 'secr'] },
{ id: 'pohernia', cat: 'po', l: 'Hernioplastia', d: 'Inguinal, umbilical ou incisional', rx: ['dip', 'ibu'], ori: ['livre', 'esf30', 'camin', 'banhopo', 'gelo', 'forca', 'roxo', 'febre', 'dor', 'secr', 'urina'] }
];
