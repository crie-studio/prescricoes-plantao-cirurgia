/* Condutas e Receitas — opções de conduta, orientações e quadros prontos
   Opção de conduta no quadro: 'id' ou '*id' (do CO; * = já marcada) ou [id, rótulo do botão, texto, 1 = já marcada]
   Textos sem gênero ("Alta hospitalar…", "Orientados sinais de alarme…") para servir a qualquer paciente. */

/* ---------- conduta: opções reutilizáveis  id: [rótulo, texto] ---------- */
const CO = {
  analg: ['Analgesia EV', 'Analgesia endovenosa no PS, com melhora da dor.'],
  analgesp: ['Analgesia + antiespasmódico EV', 'Analgesia e antiespasmódico endovenosos no PS, com melhora da dor.'],
  antiem: ['Antiemético EV', 'Antiemético endovenoso no PS.'],
  hv: ['Hidratação venosa', 'Hidratação venosa no PS.'],
  labnl: ['Laboratório normal', 'Exames laboratoriais sem alterações significativas.'],
  reav: ['Reavaliado: melhora', 'Reavaliação após medicação: melhora clínica, abdome sem sinais de irritação peritoneal.'],
  dieta: ['Aceitou dieta VO', 'Boa aceitação de dieta oral no PS.'],
  vat: ['Antitetânica', 'Profilaxia antitetânica conforme situação vacinal.'],
  cult: ['Cultura da secreção', 'Material enviado para cultura.'],
  atbev: ['1ª dose de ATB EV', 'Primeira dose de antibiótico endovenoso no PS.'],
  pobem: ['Sem intercorrências', 'Pós-operatório sem intercorrências: afebril, dor controlada com analgesia oral, aceitando dieta, deambulando e com diurese espontânea.'],
  fook: ['Feridas limpas e secas', 'Feridas operatórias limpas e secas, sem sinais de infecção.'],
  dreno: ['Dreno retirado', 'Dreno retirado sem intercorrências.'],
  /* internação */
  zero: ['Dieta zero', 'Dieta zero.'],
  hvi: ['Hidratação venosa', 'Hidratação venosa e correção de distúrbios hidroeletrolíticos.'],
  analgi: ['Analgesia + antiemético', 'Analgesia e antiemético endovenosos.'],
  sng: ['SNG aberta', 'Sondagem nasogástrica aberta em frasco, com controle de débito.'],
  svd: ['Sonda vesical', 'Sondagem vesical de demora para controle de diurese.'],
  labpre: ['Exames pré-operatórios', 'Solicitados hemograma, coagulograma, eletrólitos, função renal, PCR e tipagem sanguínea.'],
  bhcg: ['β-hCG', 'Solicitado β-hCG.'],
  tcle: ['TCLE', 'Termo de consentimento explicado e assinado.'],
  anest: ['Avaliação anestésica', 'Solicitada avaliação pré-anestésica.'],
  cefpro: ['Profilaxia com cefazolina', 'Antibioticoprofilaxia com cefazolina 2 g EV na indução anestésica.'],
  ctr: ['Ceftriaxona', 'Antibioticoterapia: ceftriaxona 2 g EV 1x/dia.'],
  ctrmetro: ['Ceftriaxona + metronidazol', 'Antibioticoterapia: ceftriaxona 2 g EV 1x/dia + metronidazol 500 mg EV de 8/8 h.'],
  ciprometro: ['Cipro + metronidazol (alergia)', 'Antibioticoterapia (alergia a betalactâmicos): ciprofloxacino 400 mg EV de 12/12 h + metronidazol 500 mg EV de 8/8 h.'],
  tev: ['Profilaxia de TEV', 'Profilaxia de tromboembolismo venoso com enoxaparina 40 mg SC 1x/dia, se não houver contraindicação.']
};

/* ---------- desfecho (uma opção) ---------- */
const DES = {
  alta: ['Alta com receita', 'Alta hospitalar com receita e orientações por escrito.'],
  altaobs: ['Alta após observação', 'Alta após período de observação no PS, com receita e orientações por escrito.'],
  obs: ['Observação no PS', 'Permanece em observação no PS para reavaliação.'],
  int: ['Internação', 'Internação hospitalar aos cuidados da cirurgia geral.'],
  cc: ['Cirurgia de urgência', 'Indicado tratamento cirúrgico de urgência.'],
  transf: ['Transferência', 'Solicitada transferência para serviço de referência.']
};

/* ---------- encaminhamento e retorno  id: [rótulo, texto, a = alta | i = internação] ---------- */
const ENC = {
  ambcg: ['Ambulatório de cirurgia geral', 'Encaminhamento ao ambulatório de cirurgia geral para programação de cirurgia eletiva.', 'a'],
  ambcp: ['Coloproctologia', 'Encaminhamento ao ambulatório de coloproctologia.', 'a'],
  ambcpf: ['Coloproctologia (fístula)', 'Encaminhamento ao ambulatório de coloproctologia para seguimento (risco de fístula anal).', 'a'],
  ubs: ['UBS', 'Seguimento na unidade básica de saúde.', 'a'],
  ubscur: ['UBS: curativos', 'Curativos na unidade básica de saúde.', 'a'],
  ubspt: ['UBS: retirar pontos', 'Curativos e retirada de pontos na unidade básica de saúde.', 'a'],
  raiva: ['UBS: antirrábica', 'Seguimento do esquema de profilaxia antirrábica na unidade de saúde.', 'a'],
  ret48: ['Reavaliar em 48 h', 'Retorno ao PS em 48 horas para reavaliação.', 'a'],
  retpo: ['Revisão PO em 7–10 dias', 'Retorno ao ambulatório de cirurgia em 7 a 10 dias para revisão pós-operatória.', 'a'],
  anat: ['Anatomopatológico', 'Peça enviada para exame anatomopatológico: levar o resultado à consulta de retorno.', 'a'],
  colono: ['Colonoscopia em 6–8 semanas', 'Colonoscopia ambulatorial em 6 a 8 semanas, após a resolução do quadro.', 'a'],
  alarme: ['Sinais de alarme', 'Orientados sinais de alarme e retorno imediato ao PS, se necessário.', 'a'],
  fam: ['Família orientada', 'Quadro e conduta explicados ao paciente e aos familiares.', 'i']
};
const ATEST = [1, 2, 3, 5, 7, 10, 15, 30];

/* ---------- orientações ao paciente  id: [grupo, rótulo, texto] ---------- */
const ORI_G = [
  { id: 'dieta', l: 'Alimentação', one: true },
  { id: 'ativ', l: 'Atividade' },
  { id: 'cuid', l: 'Cuidados' },
  { id: 'pontos', l: 'Pontos', one: true },
  { id: 'alarm', l: 'Volte ao PS se tiver' }
];
const ORI = {
  leve: ['dieta', 'Leve', 'Faça uma alimentação leve, em pequenas porções, e beba bastante líquido.'],
  hipog: ['dieta', 'Pobre em gordura', 'Evite alimentos gordurosos: frituras, carnes gordas, embutidos, leite integral, queijos amarelos e doces com creme.'],
  fibras: ['dieta', 'Rica em fibras', 'Coma alimentos ricos em fibras (frutas, verduras, legumes, aveia e pães integrais) e beba pelo menos 2 litros de água por dia.'],
  pres: ['dieta', 'Pouco resíduo', 'Nos primeiros dias, faça uma alimentação leve e com poucas fibras; depois da melhora, volte aos poucos a comer frutas, verduras e cereais integrais.'],
  livre: ['dieta', 'Livre', 'Pode comer normalmente, conforme a aceitação.'],

  rep: ['ativ', 'Repouso relativo', 'Faça repouso relativo nos próximos dias.'],
  esf: ['ativ', 'Sem esforço até a cirurgia', 'Evite esforço físico e carregar peso até a consulta com o cirurgião.'],
  esf30: ['ativ', 'Sem esforço por 30 dias', 'Não carregue peso acima de 5 kg e evite esforço físico por 30 dias.'],
  camin: ['ativ', 'Caminhar em casa', 'Caminhe dentro de casa várias vezes ao dia, desde o primeiro dia.'],
  dirig: ['ativ', 'Não dirigir', 'Não dirija enquanto sentir dor ou estiver usando remédio que dá sono.'],

  seco24: ['cuid', 'Curativo seco 24 h', 'Mantenha o curativo seco nas primeiras 24 horas.'],
  ferida: ['cuid', 'Lavar a ferida', 'Lave a ferida com água corrente e sabão neutro durante o banho e seque bem com uma toalha limpa.'],
  curat: ['cuid', 'Trocar curativo', 'Troque o curativo 1 vez ao dia ou sempre que molhar ou sujar.'],
  banhopo: ['cuid', 'Banho liberado (PO)', 'Pode tomar banho normalmente: lave os cortes com água e sabão neutro e seque bem. Se estiverem secos, não precisam de curativo.'],
  gaze: ['cuid', 'Gaze na região anal', 'Use uma gaze ou um absorvente na região para absorver a secreção e troque sempre que sujar.'],
  gelo: ['cuid', 'Gelo local', 'Faça compressas frias (gelo envolto em um pano) por 15 minutos, 3 a 4 vezes ao dia, nos primeiros 2 dias.'],
  morna: ['cuid', 'Compressa morna', 'Faça compressas mornas no local por 15 minutos, 3 a 4 vezes ao dia.'],
  elevar: ['cuid', 'Membro elevado', 'Mantenha o braço ou a perna afetada elevada sempre que possível.'],
  bassento: ['cuid', 'Banho de assento', 'Faça banho de assento com água morna por 10 a 15 minutos, 3 a 4 vezes ao dia e após evacuar.'],
  papel: ['cuid', 'Evitar papel higiênico', 'Evite papel higiênico: lave a região com água e sabão neutro após evacuar.'],
  forca: ['cuid', 'Não fazer força', 'Não faça força para evacuar e não fique muito tempo sentado no vaso sanitário.'],
  habito: ['cuid', 'Hábito intestinal', 'Vá ao banheiro sempre que sentir vontade, sem adiar, de preferência depois das refeições.'],
  resp: ['cuid', 'Respirar fundo e tossir', 'Respire fundo e tussa a cada 1 hora enquanto estiver acordado, mesmo com dor; abrace um travesseiro contra o peito para tossir.'],
  bolhas: ['cuid', 'Não estourar bolhas', 'Não estoure as bolhas e não passe pasta de dente, manteiga, pó de café ou outros produtos caseiros.'],
  sol: ['cuid', 'Proteger do sol', 'Proteja a área do sol por 6 meses, com roupa ou protetor solar.'],
  calcado: ['cuid', 'Calçado aberto', 'Use calçado aberto ou folgado até cicatrizar.'],
  molho: ['cuid', 'Pé de molho', 'A partir de amanhã, deixe o pé de molho em água morna com sabão neutro por 15 minutos, 2 vezes ao dia.'],
  unha: ['cuid', 'Cortar unhas retas', 'Corte as unhas retas, sem arredondar os cantos.'],
  hidrat: ['cuid', 'Hidratar a pele', 'Mantenha a pele hidratada e trate frieira ou micose entre os dedos, se houver.'],
  vacina: ['cuid', 'Vacina antirrábica', 'Compareça à unidade de saúde nas datas marcadas para completar a vacina antirrábica.'],
  animal: ['cuid', 'Observar o animal', 'Se foi cão ou gato, observe o animal por 10 dias: se ele adoecer, sumir ou morrer, avise a unidade de saúde.'],
  antib: ['cuid', 'Antibiótico até o fim', 'Tome o antibiótico nos horários certos até o fim, mesmo que melhore antes.'],
  alcool: ['cuid', 'Sem bebida alcoólica', 'Não tome bebida alcoólica durante o tratamento.'],
  roxo: ['cuid', 'Inchaço e roxo esperados', 'Um pouco de inchaço e manchas roxas perto do corte são comuns e melhoram em alguns dias.'],

  pabs: ['pontos', 'Absorvíveis', 'Os pontos são absorvíveis e não precisam ser retirados.'],
  p5: ['pontos', '5 dias', 'Retire os pontos em 5 dias, na unidade de saúde.'],
  p7: ['pontos', '7 dias', 'Retire os pontos em 7 dias, na unidade de saúde.'],
  p10: ['pontos', '10 dias', 'Retire os pontos em 10 dias, na unidade de saúde.'],
  p14: ['pontos', '14 dias', 'Retire os pontos em 14 dias, na unidade de saúde.'],

  febre: ['alarm', 'Febre', 'febre (temperatura acima de 37,8 °C) ou calafrios'],
  dor: ['alarm', 'Dor que não melhora', 'dor forte ou que não melhora com os remédios'],
  vom: ['alarm', 'Vômitos', 'vômitos que não param'],
  ict: ['alarm', 'Icterícia', 'pele ou olhos amarelados, urina escura ou fezes claras'],
  dist: ['alarm', 'Barriga inchada', 'barriga inchada, sem eliminar gases ou fezes'],
  sang: ['alarm', 'Sangramento', 'sangramento que não para com compressão'],
  sanganal: ['alarm', 'Sangramento anal', 'sangramento pelo ânus em grande quantidade'],
  secr: ['alarm', 'Infecção da ferida', 'vermelhidão, calor, inchaço ou pus na ferida'],
  verm: ['alarm', 'Vermelhidão aumentando', 'vermelhidão ou inchaço que aumenta ou se espalha'],
  bolha: ['alarm', 'Bolhas / manchas roxas', 'bolhas, manchas roxas ou escuras na pele'],
  ar: ['alarm', 'Falta de ar', 'falta de ar ou tosse com sangue'],
  tont: ['alarm', 'Tontura / desmaio', 'tontura, desmaio, palidez ou suor frio'],
  urina: ['alarm', 'Dificuldade para urinar', 'dificuldade para urinar'],
  hemat: ['alarm', 'Sangue na urina', 'sangue na urina'],
  hern: ['alarm', 'Hérnia endurecida', 'caroço da hérnia endurecido, muito dolorido, arroxeado ou que não volta para dentro'],
  dorm: ['alarm', 'Dormência / dedos frios', 'dormência, formigamento ou dedos frios ou arroxeados']
};

/* ---------- quadros ----------
   cat: grupo na tela inicial · type: alta (padrão) | int (só conduta) | livre (só receita)
   hd: [texto, CID, rótulo do botão, pontos padrão] · cg: grupos da conduta (one: escolha única)
   des: desfecho padrão · enc: encaminhamentos marcados · rx: receita padrão ('id' ou ['id', {ap, fr, dias, prn, alt}])
   sug: sugestões rápidas na receita · ori: orientações marcadas · orx: outras orientações que aparecem sem "Mais opções" */
const Q_CATS = [
  ['ps', 'Alta do pronto-socorro'],
  ['procto', 'Proctologia'],
  ['pele', 'Pele e partes moles'],
  ['po', 'Alta pós-operatória'],
  ['int', 'Internação e cirurgia', 'Só a conduta, sem receita'],
  ['livre', 'Do zero']
];

const QUADROS = [
/* ---------- alta do PS ---------- */
{ id: 'colica', cat: 'ps', l: 'Cólica biliar', d: 'Colelitíase sintomática, sem colecistite',
  hd: [['Cólica biliar (colelitíase sintomática)', 'K80.2']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['*analgesp', '*antiem', 'hv',
    ['lab', 'Laboratório normal', 'Exames laboratoriais sem leucocitose, com bilirrubinas, enzimas hepáticas e amilase/lipase normais.', 1],
    ['usg', 'USG: colelitíase sem colecistite', 'USG de abdome: colelitíase, sem sinais de colecistite aguda e sem dilatação das vias biliares.', 1],
    ['reav', 'Melhora, Murphy negativo', 'Reavaliação: melhora completa da dor, afebril, sinal de Murphy negativo.', 1], 'dieta'] }],
  des: 'alta', enc: ['ambcg', 'alarme'],
  rx: ['dip', 'escop', 'ondan'], sug: ['para', 'metoc', 'tram'],
  ori: ['hipog', 'febre', 'dor', 'vom', 'ict'], orx: ['rep'] },

{ id: 'dorabd', cat: 'ps', l: 'Dor abdominal inespecífica', d: 'Sem sinais de abdome agudo',
  hd: [['Dor abdominal a esclarecer, sem sinais de abdome agudo', 'R10.4']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['*analgesp', 'antiem', 'hv', '*labnl',
    ['eas', 'Urina normal', 'Exame de urina sem alterações.'],
    ['bhcg', 'β-hCG negativo', 'β-hCG negativo.'],
    ['usg', 'USG sem alterações', 'USG de abdome sem alterações agudas.'],
    ['tc', 'TC sem alterações', 'TC de abdome sem alterações agudas.'],
    '*reav', 'dieta'] }],
  des: 'alta', enc: ['ubs', 'alarme'],
  rx: ['dip', 'escop'], sug: ['ondan', 'simet', 'ome'],
  ori: ['leve', 'febre', 'dor', 'vom', 'dist'], orx: ['rep'] },

{ id: 'divert', cat: 'ps', l: 'Diverticulite não complicada', d: 'Tratamento ambulatorial',
  hd: [['Diverticulite aguda não complicada', 'K57.3']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['*analg', 'antiem', 'hv',
    ['lab', 'Leucocitose discreta / PCR alta', 'Leucocitose discreta e PCR elevada.', 1],
    ['tc', 'TC: sem abscesso ou perfuração', 'TC de abdome: diverticulite aguda não complicada, sem abscesso, perfuração ou pneumoperitônio.', 1],
    'atbev',
    ['reav', 'Estável, tolerando VO', 'Paciente estável, afebril, tolerando dieta oral, com dor controlada e sem sinais de peritonite.', 1]] }],
  des: 'alta', enc: ['ret48', 'colono', 'alarme'],
  rx: [['amoxclav', { alt: ['cipro', 'metro'] }], 'dip'], sug: ['escop', 'ondan', 'tram'],
  ori: ['pres', 'antib', 'febre', 'dor', 'vom', 'dist', 'sanganal'], orx: ['rep', 'alcool'] },

{ id: 'hernia', cat: 'ps', l: 'Hérnia não complicada', d: 'Redutível, para cirurgia eletiva',
  hd: [['Hérnia inguinal redutível', 'K40.9', 'Inguinal'], ['Hérnia umbilical redutível', 'K42.9', 'Umbilical'],
    ['Hérnia incisional redutível', 'K43.9', 'Incisional'], ['Hérnia epigástrica redutível', 'K43.9', 'Epigástrica']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['analg',
    ['red', 'Redutível, sem encarceramento', 'Hérnia redutível ao exame, sem sinais de encarceramento ou estrangulamento.', 1],
    ['redm', 'Redução manual no PS', 'Redução manual da hérnia no PS, sem intercorrências, com melhora da dor.'],
    ['usg', 'USG de parede', 'USG de parede abdominal confirmando a hérnia, sem sinais de sofrimento de alça.']] }],
  des: 'alta', enc: ['ambcg', 'alarme'],
  rx: ['dip'], sug: ['para', 'ibu'],
  ori: ['esf', 'hern', 'dor', 'vom', 'dist'] },

{ id: 'constip', cat: 'ps', l: 'Constipação / fecaloma', d: 'Esvaziamento no PS e laxativo',
  hd: [['Constipação intestinal', 'K59.0', 'Constipação'], ['Fecaloma', 'K56.4', 'Fecaloma']],
  cg: [{ id: 'at', l: 'No atendimento', o: [
    ['rx', 'RX: fezes, sem obstrução', 'Radiografia de abdome com grande quantidade de fezes no cólon, sem sinais de obstrução ou pneumoperitônio.', 1],
    ['enema', 'Lavagem intestinal', 'Lavagem intestinal (enema) no PS, com boa eliminação de fezes.', 1],
    ['desimp', 'Esvaziamento digital', 'Esvaziamento digital do fecaloma, sem intercorrências.'],
    ['reav', 'Melhora, abdome flácido', 'Reavaliação: melhora do desconforto, abdome flácido, sem sinais de peritonite.', 1]] }],
  des: 'alta', enc: ['ubs', 'alarme'],
  rx: ['lactu'], sug: ['macro', 'psyl', 'simet'],
  ori: ['fibras', 'habito', 'dist', 'vom', 'dor', 'sanganal'] },

{ id: 'contusao', cat: 'ps', l: 'Trauma leve (contusão)', d: 'Exames sem lesões, alta após observação',
  hd: [['Contusão da parede abdominal', 'S30.1', 'Abdome'], ['Contusão do tórax', 'S20.2', 'Tórax']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['*analg',
    ['fast', 'FAST negativo', 'FAST negativo.', 1],
    ['lab', 'Hb estável', 'Hemoglobina estável e exames laboratoriais sem alterações.', 1],
    ['eas', 'Sem hematúria', 'Exame de urina sem hematúria.'],
    ['rxt', 'RX de tórax normal', 'Radiografia de tórax sem fraturas, pneumotórax ou hemotórax.'],
    ['tc', 'TC sem lesões', 'TC sem lesões traumáticas intracavitárias.'],
    ['obs', 'Observação sem alterações', 'Observação clínica no PS com reavaliações seriadas, sem alterações.', 1]] }],
  des: 'altaobs', enc: ['ubs', 'alarme'],
  rx: ['dip'], sug: ['para', 'tram'],
  ori: ['rep', 'gelo', 'dor', 'tont', 'vom', 'dist', 'hemat'], orx: ['ar'] },

{ id: 'costela', cat: 'ps', l: 'Fratura de costela', d: 'Sem pneumotórax ou hemotórax',
  hd: [['Fratura de costela', 'S22.3', 'Única'], ['Fraturas múltiplas de costelas', 'S22.4', 'Múltiplas']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['*analg',
    ['rxt', 'RX: sem pneumo/hemotórax', 'Radiografia de tórax: fratura de arco costal, sem pneumotórax ou hemotórax.', 1],
    ['tc', 'TC de tórax', 'TC de tórax sem pneumotórax, hemotórax ou contusão pulmonar significativa.'],
    ['sat', 'SpO₂ normal em ar ambiente', 'Saturação adequada em ar ambiente, sem desconforto respiratório.', 1]] }],
  des: 'alta', enc: ['ubs', 'alarme'],
  rx: [['dip', { prn: false, dias: 7 }], 'ibu', 'tram'], sug: ['para', 'ome', 'cod'],
  ori: ['rep', 'dirig', 'resp', 'ar', 'dor', 'febre'] },

/* ---------- proctologia ---------- */
{ id: 'hemor', cat: 'procto', l: 'Crise hemorroidária', d: 'Inclui trombose hemorroidária',
  hd: [['Doença hemorroidária em crise', 'I84.9', 'Crise'], ['Trombose hemorroidária externa', 'I84.3', 'Trombose externa']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['analg',
    ['exame', 'Exame proctológico', 'Exame proctológico: mamilos hemorroidários edemaciados, sem sinais de necrose ou abscesso.', 1],
    ['tromb', 'Trombectomia', 'Trombectomia sob anestesia local, sem intercorrências.']] }],
  des: 'alta', enc: ['ambcp', 'alarme'],
  rx: ['banho', 'dios', 'polic', 'psyl', 'dip'], sug: ['ibu', 'lido', 'lactu'],
  ori: ['fibras', 'papel', 'forca', 'sanganal', 'dor', 'febre'], orx: ['urina'] },

{ id: 'fissura', cat: 'procto', l: 'Fissura anal aguda', d: 'Tratamento clínico',
  hd: [['Fissura anal aguda', 'K60.0']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['analg',
    ['exame', 'Exame proctológico', 'Exame proctológico: fissura anal em linha média posterior, sem sinais de abscesso ou fístula.', 1]] }],
  des: 'alta', enc: ['ambcp', 'alarme'],
  rx: ['banho', 'dilt', 'lido', 'psyl', 'dip'], sug: ['lactu', 'ibu'],
  ori: ['fibras', 'papel', 'forca', 'sanganal', 'dor', 'febre'] },

{ id: 'absperi', cat: 'procto', l: 'Abscesso perianal drenado', d: 'Drenagem no PS',
  hd: [['Abscesso perianal', 'K61.0']],
  cg: [{ id: 'at', l: 'No atendimento', o: ['analg',
    ['dren', 'Drenagem (anestesia local)', 'Drenagem do abscesso sob anestesia local, com saída de secreção purulenta; lavagem da cavidade com SF 0,9% e curativo.', 1],
    ['drencc', 'Drenagem no centro cirúrgico', 'Drenagem do abscesso no centro cirúrgico, sob anestesia, sem intercorrências.'],
    'cult'] }],
  des: 'alta', enc: ['ambcpf', 'alarme'],
  rx: ['banho', 'dip', 'ibu'], sug: ['amoxclav', 'lactu', 'psyl', 'tram'],
  ori: ['gaze', 'papel', 'fibras', 'febre', 'dor', 'verm', 'urina'] },

/* ---------- pele e partes moles ---------- */
{ id: 'abscesso', cat: 'pele', l: 'Abscesso cutâneo drenado', d: 'Inclui cisto pilonidal',
  hd: [['Abscesso cutâneo de tronco', 'L02.2', 'Tronco'], ['Abscesso cutâneo de membro', 'L02.4', 'Membro / axila'],
    ['Abscesso cutâneo de nádega', 'L02.3', 'Glúteo'], ['Abscesso cutâneo cervical', 'L02.1', 'Pescoço'],
    ['Abscesso cutâneo de face', 'L02.0', 'Face'], ['Cisto pilonidal abscedado', 'L05.0', 'Pilonidal']],
  cg: [{ id: 'at', l: 'No atendimento', o: [
    ['dren', 'Drenagem (anestesia local)', 'Drenagem do abscesso sob anestesia local, com saída de secreção purulenta; lavagem da cavidade com SF 0,9% e curativo.', 1],
    ['mecha', 'Gaze na cavidade', 'Mantida gaze (mecha) na cavidade para drenagem.'],
    'cult', 'analg'] }],
  des: 'alta', enc: ['ubscur', 'alarme'],
  rx: ['dip', 'ibu'], sug: ['cefal', 'smx', 'clinda'],
  ori: ['ferida', 'curat', 'febre', 'verm', 'dor'], orx: ['morna', 'elevar'] },

{ id: 'celulite', cat: 'pele', l: 'Celulite / erisipela', d: 'Sem abscesso, antibiótico oral',
  hd: [['Erisipela', 'A46', 'Erisipela'], ['Celulite de membro', 'L03.1', 'Celulite de membro'],
    ['Celulite de face', 'L03.2', 'Celulite de face'], ['Celulite de tronco', 'L03.3', 'Celulite de tronco']],
  cg: [{ id: 'at', l: 'No atendimento', o: [
    ['dem', 'Área demarcada', 'Área de hiperemia demarcada com caneta para acompanhar a evolução.', 1],
    ['lab', 'Sem sinais de sepse', 'Exames laboratoriais sem sinais de sepse.'],
    ['usg', 'USG sem coleção', 'USG de partes moles sem coleções.'],
    'atbev', 'analg'] }],
  des: 'alta', enc: ['ret48', 'alarme'],
  rx: ['cefal', 'dip'], sug: ['clinda', 'smx', 'ibu'],
  ori: ['rep', 'elevar', 'antib', 'febre', 'verm', 'bolha', 'dor'], orx: ['hidrat'] },

{ id: 'ferimento', cat: 'pele', l: 'Ferimento suturado', d: 'Corto-contuso, sutura no PS',
  hd: [['Ferimento corto-contuso em couro cabeludo', '', 'Couro cabeludo', 'p7'], ['Ferimento corto-contuso em face', '', 'Face', 'p5'],
    ['Ferimento corto-contuso em membro superior', '', 'Membro superior', 'p10'], ['Ferimento corto-contuso em mão', '', 'Mão / dedo', 'p10'],
    ['Ferimento corto-contuso em membro inferior', '', 'Membro inferior', 'p14'], ['Ferimento corto-contuso em tronco', '', 'Tronco', 'p10']],
  cg: [{ id: 'at', l: 'No atendimento', o: [
    ['lav', 'Limpeza e antissepsia', 'Limpeza exaustiva com SF 0,9% e antissepsia.', 1],
    ['sut', 'Sutura (nylon)', 'Sutura com fio de nylon sob anestesia local com lidocaína, sem intercorrências.', 1],
    ['desb', 'Desbridamento', 'Desbridamento de tecido desvitalizado.'],
    ['rx', 'RX sem fratura / corpo estranho', 'Radiografia sem fraturas ou corpos estranhos.'],
    '*vat'] }],
  des: 'alta', enc: ['ubspt', 'alarme'],
  rx: ['dip'], sug: ['para', 'cefal', 'neob'],
  ori: ['seco24', 'ferida', 'curat', 'sol', 'febre', 'secr', 'sang'], orx: ['pabs', 'p5', 'p7', 'p10', 'p14', 'elevar', 'dorm'] },

{ id: 'mordedura', cat: 'pele', l: 'Mordedura de animal', d: 'Profilaxias e antibiótico',
  hd: [['Ferimento por mordedura de cão', '', 'Cão'], ['Ferimento por mordedura de gato', '', 'Gato'], ['Ferimento por mordedura humana', '', 'Humana']],
  cg: [{ id: 'at', l: 'No atendimento', o: [
    ['lav', 'Lavagem exaustiva', 'Lavagem exaustiva do ferimento com água, sabão e SF 0,9%.', 1],
    ['aberto', 'Ferida mantida aberta', 'Ferimento mantido aberto, sem sutura.'],
    ['aprox', 'Aproximação com pontos', 'Aproximação das bordas com pontos simples espaçados.'],
    '*vat',
    ['raiva', 'Antirrábica + notificação', 'Avaliada a indicação de profilaxia antirrábica conforme protocolo do Ministério da Saúde; caso notificado (SINAN).', 1]] }],
  des: 'alta', enc: ['raiva', 'alarme'],
  rx: [['amoxclav', { dias: 5, alt: ['smx', 'clinda'] }], 'dip'], sug: ['ibu', 'para'],
  ori: ['ferida', 'curat', 'antib', 'vacina', 'animal', 'febre', 'secr', 'verm', 'dor'], orx: ['elevar'] },

{ id: 'unha', cat: 'pele', l: 'Unha encravada', d: 'Cantoplastia ou drenagem de paroníquia',
  hd: [['Onicocriptose (unha encravada)', 'L60.0', 'Unha encravada'], ['Paroníquia', 'L03.0', 'Paroníquia']],
  cg: [{ id: 'at', l: 'No atendimento', o: [
    ['cant', 'Cantoplastia', 'Cantoplastia (exérese da borda ungueal encravada) sob bloqueio anestésico digital, sem intercorrências.', 1],
    ['dren', 'Drenagem de paroníquia', 'Drenagem de paroníquia sob bloqueio anestésico digital.'],
    ['fenol', 'Matricectomia com fenol', 'Cauterização da matriz ungueal com fenol.'],
    'vat'] }],
  des: 'alta', enc: ['ubscur', 'alarme'],
  rx: ['dip', 'ibu'], sug: ['cefal', 'para'],
  ori: ['elevar', 'calcado', 'curat', 'molho', 'unha', 'febre', 'secr', 'dor'] },

{ id: 'queim', cat: 'pele', l: 'Queimadura pequena', d: '1º ou 2º grau superficial, menos de 10%',
  hd: [['Queimadura de 2º grau superficial', 'T30.2', '2º grau superficial'], ['Queimadura de 1º grau', 'T30.1', '1º grau']],
  cg: [{ id: 'at', l: 'No atendimento', o: [
    ['scq', 'SCQ < 10%, sem áreas especiais', 'Superfície corporal queimada menor que 10%, sem acometimento de face, mãos, pés, períneo ou articulações.', 1],
    ['limp', 'Limpeza com SF', 'Limpeza da área queimada com SF 0,9%.', 1],
    ['bolhas', 'Desbridamento de bolhas rotas', 'Desbridamento de bolhas rotas.'],
    ['cur', 'Curativo com sulfadiazina', 'Curativo com sulfadiazina de prata 1% e gaze.', 1],
    '*vat', 'analg'] }],
  des: 'alta', enc: ['ubscur', 'ret48', 'alarme'],
  rx: ['sulfa', 'dip'], sug: ['ibu', 'para'],
  ori: ['bolhas', 'curat', 'sol', 'febre', 'secr', 'dor'], orx: ['hidrat', 'elevar'] },

/* ---------- alta pós-operatória ---------- */
{ id: 'pocole', cat: 'po', l: 'Colecistectomia', d: 'Alta pós-operatória',
  hd: [['Pós-operatório de colecistectomia videolaparoscópica', '', 'Videolaparoscópica'], ['Pós-operatório de colecistectomia aberta', '', 'Aberta']],
  cg: [{ id: 'at', l: 'Evolução', o: ['*pobem', '*fook', 'dreno'] }],
  des: 'alta', enc: ['retpo', 'anat', 'alarme'],
  rx: ['dip', 'ibu', 'ondan'], sug: ['tram', 'ome', 'simet', 'para'],
  ori: ['hipog', 'esf30', 'camin', 'banhopo', 'febre', 'dor', 'vom', 'ict', 'secr'], orx: ['dirig', 'roxo', 'pabs', 'p10'] },

{ id: 'poapendi', cat: 'po', l: 'Apendicectomia', d: 'Alta pós-operatória',
  hd: [['Pós-operatório de apendicectomia videolaparoscópica', '', 'Videolaparoscópica'], ['Pós-operatório de apendicectomia aberta', '', 'Aberta']],
  cg: [{ id: 'at', l: 'Evolução', o: ['*pobem', '*fook', 'dreno',
    ['compl', 'Apendicite complicada', 'Apendicite complicada: completar antibioticoterapia por via oral.']] }],
  des: 'alta', enc: ['retpo', 'anat', 'alarme'],
  rx: ['dip', 'ibu', 'ondan'], sug: ['amoxclav', 'tram', 'ome', 'para'],
  ori: ['leve', 'esf30', 'camin', 'banhopo', 'febre', 'dor', 'vom', 'dist', 'secr'], orx: ['antib', 'roxo', 'pabs', 'p10'] },

{ id: 'pohernia', cat: 'po', l: 'Hernioplastia', d: 'Inguinal, umbilical ou incisional',
  hd: [['Pós-operatório de hernioplastia inguinal', '', 'Inguinal'], ['Pós-operatório de hernioplastia umbilical', '', 'Umbilical'],
    ['Pós-operatório de hernioplastia incisional', '', 'Incisional']],
  cg: [{ id: 'at', l: 'Evolução', o: ['*pobem', '*fook'] }],
  des: 'alta', enc: ['retpo', 'alarme'],
  rx: ['dip', 'ibu'], sug: ['tram', 'lactu', 'ome', 'para'],
  ori: ['livre', 'esf30', 'camin', 'banhopo', 'gelo', 'forca', 'roxo', 'febre', 'dor', 'secr', 'urina'], orx: ['pabs', 'p10'] },

/* ---------- internação e cirurgia (só conduta) ---------- */
{ id: 'apendicite', cat: 'int', type: 'int', l: 'Apendicite aguda', d: 'Internação e apendicectomia',
  hd: [['Apendicite aguda', 'K35.9']],
  cg: [
    { id: 'med', l: 'Medidas iniciais', o: ['*zero', '*hvi', '*analgi', '*ctrmetro', 'ciprometro', 'tev'] },
    { id: 'ex', l: 'Exames', o: ['*labpre', 'bhcg',
      ['usg', 'USG compatível', 'USG de abdome compatível com apendicite aguda.'],
      ['tc', 'TC compatível', 'TC de abdome compatível com apendicite aguda, sem abscesso ou perfuração.']] },
    { id: 'pl', l: 'Plano', o: [
      ['vlp', 'Apendicectomia VLP', 'Programada apendicectomia videolaparoscópica.', 1],
      ['ab', 'Apendicectomia aberta', 'Programada apendicectomia aberta.'],
      '*tcle', '*anest'] }],
  des: 'cc', enc: ['fam'] },

{ id: 'colecistite', cat: 'int', type: 'int', l: 'Colecistite aguda', d: 'Internação e colecistectomia',
  hd: [['Colecistite aguda litiásica', 'K81.0']],
  cg: [
    { id: 'grau', l: 'Gravidade (Tóquio)', one: true, o: [
      ['tg1', 'Grau I (leve)', 'Colecistite aguda grau I (leve) pelos critérios de Tóquio.', 1],
      ['tg2', 'Grau II (moderada)', 'Colecistite aguda grau II (moderada) pelos critérios de Tóquio.'],
      ['tg3', 'Grau III (grave)', 'Colecistite aguda grau III (grave) pelos critérios de Tóquio.']] },
    { id: 'med', l: 'Medidas iniciais', o: ['*zero', '*hvi', '*analgi', '*ctr', 'ctrmetro', 'ciprometro', 'tev'] },
    { id: 'ex', l: 'Exames', o: [
      ['lab', 'Laboratório completo', 'Solicitados hemograma, PCR, bilirrubinas, enzimas hepáticas, amilase/lipase, função renal, eletrólitos e coagulograma.', 1],
      ['usg', 'USG compatível', 'USG de abdome: vesícula distendida, parede espessada, cálculos e sinal de Murphy ultrassonográfico positivo.', 1],
      ['crm', 'Colangiorressonância', 'Solicitada colangiorressonância (suspeita de coledocolitíase).']] },
    { id: 'pl', l: 'Plano', o: [
      ['vlp', 'Colecistectomia VLP precoce', 'Programada colecistectomia videolaparoscópica precoce, nesta internação.', 1],
      ['colost', 'Colecistostomia', 'Indicada colecistostomia percutânea (alto risco cirúrgico).'],
      '*tcle', '*anest'] }],
  des: 'int', enc: ['fam'] },

{ id: 'obstrucao', cat: 'int', type: 'int', l: 'Obstrução intestinal', d: 'Tratamento inicial e reavaliação',
  hd: [['Obstrução intestinal por bridas', 'K56.5', 'Bridas'], ['Obstrução intestinal a esclarecer', 'K56.6', 'A esclarecer']],
  cg: [
    { id: 'med', l: 'Medidas iniciais', o: ['*zero', '*sng', '*hvi', '*analgi', 'svd', 'tev'] },
    { id: 'ex', l: 'Exames', o: [
      ['lab', 'Laboratório + lactato', 'Solicitados hemograma, PCR, função renal, eletrólitos, gasometria e lactato.', 1],
      ['rx', 'Rotina de abdome agudo', 'Rotina de abdome agudo com distensão de alças de delgado e níveis hidroaéreos.'],
      ['tc', 'TC com ponto de transição', 'TC de abdome com distensão de delgado e ponto de transição, sem sinais de sofrimento de alça.', 1]] },
    { id: 'pl', l: 'Plano', o: [
      ['conserv', 'Tratamento conservador', 'Tratamento conservador inicial, com reavaliações clínicas seriadas (abdome, débito da SNG e lactato).', 1],
      ['gastro', 'Contraste hidrossolúvel', 'Teste com contraste hidrossolúvel: 100 mL de contraste iodado pela SNG e radiografia de abdome em 8 a 24 horas.'],
      ['cir', 'Cirurgia de urgência', 'Indicada laparotomia exploradora / laparoscopia de urgência.'],
      'tcle', 'anest'] }],
  des: 'int', enc: ['fam'] },

{ id: 'encarc', cat: 'int', type: 'int', l: 'Hérnia encarcerada', d: 'Cirurgia de urgência',
  hd: [['Hérnia inguinal encarcerada', 'K40.3', 'Inguinal'], ['Hérnia umbilical encarcerada', 'K42.0', 'Umbilical'], ['Hérnia incisional encarcerada', 'K43.0', 'Incisional']],
  cg: [
    { id: 'med', l: 'Medidas iniciais', o: ['*zero', '*hvi', '*analgi', 'sng'] },
    { id: 'ex', l: 'Achados e exames', o: [
      ['tent', 'Redução sem sucesso', 'Tentativa de redução manual sem sucesso.', 1],
      ['sem', 'Sem estrangulamento', 'Sem sinais clínicos de estrangulamento.'],
      ['estr', 'Sinais de estrangulamento', 'Sinais de estrangulamento: dor intensa, hiperemia local e/ou lactato elevado.'],
      '*labpre'] },
    { id: 'pl', l: 'Plano', o: [
      ['cir', 'Hernioplastia de urgência', 'Indicada herniorrafia/hernioplastia de urgência.', 1],
      '*cefpro', '*tcle', '*anest'] }],
  des: 'cc', enc: ['fam'] },

{ id: 'pancreatite', cat: 'int', type: 'int', l: 'Pancreatite aguda', d: 'Internação e suporte',
  hd: [['Pancreatite aguda biliar', '', 'Biliar'], ['Pancreatite aguda alcoólica', '', 'Alcoólica'], ['Pancreatite aguda a esclarecer', '', 'A esclarecer']],
  cg: [
    { id: 'med', l: 'Medidas iniciais', o: [
      ['dieta', 'Dieta oral precoce', 'Dieta oral leve assim que tolerada (sem dor intensa ou vômitos).', 1], 'zero',
      ['rl', 'Ringer lactato', 'Hidratação venosa com Ringer lactato, guiada por diurese e parâmetros clínicos.', 1],
      '*analgi',
      ['satb', 'Sem antibiótico', 'Sem indicação de antibioticoterapia no momento.', 1], 'tev'] },
    { id: 'ex', l: 'Exames', o: [
      ['lab', 'Laboratório completo', 'Solicitados amilase, lipase, hemograma, PCR, função renal, eletrólitos, cálcio, triglicerídeos, enzimas hepáticas, bilirrubinas, gasometria e lactato.', 1],
      ['usg', 'USG de abdome', 'USG de abdome para pesquisa de colelitíase.', 1],
      ['grav', 'Gravidade (Atlanta / BISAP)', 'Avaliação de gravidade pelos critérios de Atlanta revisados e pelo escore BISAP.', 1],
      ['tc', 'TC só após 72 h', 'TC de abdome com contraste reservada para após 72 horas, se houver piora ou dúvida diagnóstica.']] },
    { id: 'pl', l: 'Plano', o: [
      ['cole', 'Colecistectomia na internação', 'Programada colecistectomia na mesma internação após a melhora (pancreatite biliar leve).'],
      ['uti', 'Vaga de UTI', 'Solicitada vaga de UTI (pancreatite grave).']] }],
  des: 'int', enc: ['fam'] },

{ id: 'perfur', cat: 'int', type: 'int', l: 'Abdome agudo perfurativo', d: 'Cirurgia de urgência',
  hd: [['Abdome agudo perfurativo', '']],
  cg: [
    { id: 'med', l: 'Medidas iniciais', o: ['*zero', '*sng', '*hvi', '*analgi', '*ctrmetro', 'ciprometro',
      ['ipp', 'Omeprazol EV', 'Omeprazol 40 mg EV de 12/12 h.', 1], 'svd'] },
    { id: 'ex', l: 'Exames', o: ['*labpre',
      ['rx', 'RX com pneumoperitônio', 'Radiografia de tórax em ortostase com pneumoperitônio.'],
      ['tc', 'TC com pneumoperitônio', 'TC de abdome com pneumoperitônio.', 1]] },
    { id: 'pl', l: 'Plano', o: [
      ['cir', 'Laparotomia / laparoscopia', 'Indicada laparotomia exploradora / laparoscopia de urgência.', 1],
      '*tcle', '*anest', ['uti', 'Vaga de UTI', 'Solicitada vaga de UTI para o pós-operatório.']] }],
  des: 'cc', enc: ['fam'] },

/* ---------- do zero ---------- */
{ id: 'livre', cat: 'livre', type: 'livre', l: 'Receita livre', d: 'Escolha os remédios no catálogo',
  hd: [], cg: [], rx: [], sug: ['dip', 'para', 'ibu', 'escop', 'ondan', 'cefal', 'amoxclav'],
  ori: ['febre', 'dor'] }
];
