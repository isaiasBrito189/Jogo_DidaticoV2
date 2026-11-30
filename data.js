'use strict';
/* ====== DADOS DO JOGO — edite aqui leis, perguntas e pontuação ====== */
const NEEDED = 3; // assinaturas mínimas para o plenário aceitar a lei

/* Níveis: pts = pontos por acerto de primeira (acerto na 2ª tentativa vale 1 ponto a menos, mínimo 1) */
const LEVELS = {
  F: { label: 'FÁCIL',      pts: 2, cls: 'f', color: '#44c28a' },
  M: { label: 'MÉDIO',      pts: 3, cls: 'm', color: '#f2b632' },
  D: { label: 'DIFÍCIL',    pts: 4, cls: 'd', color: '#d8404a' },
  I: { label: 'IMPOSSÍVEL', pts: 7, cls: 'i', color: '#9b5de5' }
};
const TIME_BONUS = 1;   // ponto extra para o grupo mais rápido (entre os que aprovaram a lei)
const HIT_PENALTY = [0.5, 1]; // 1º atropelamento: -0,5; a partir do 2º: -1
const ARREST_PENALTY = 2;     // preso por insistir com quem recusou

/* Pergunta inicial do plenário (igual para todas as leis) */
const PLENARY_Q = {
  lv: 'F',
  text: 'Qual poder da República é responsável por criar as leis?',
  opts: ['Poder Executivo', 'Poder Legislativo', 'Poder Judiciário'], ok: 1,
  right: 'Isso! O Legislativo (Câmara e Senado) debate e vota as leis.',
  wrong: 'Não é bem isso. Quem executa as leis (Executivo) e quem julga (Judiciário) têm outras funções. Pense em quem representa o povo no Congresso.'
};

/* Cidadãos (a ordem define o nível, igual em todas as leis: 2 Fáceis, 2 Médios, 2 Difíceis e 1 Impossível) */
const CITIZENS = [
  { name: 'CARLA',   x: 110, y: 88,  shirt: '#d65a9b', hair: '#5a2d12', long: 1 }, // Fácil
  { name: 'LUCAS',   x: 330, y: 90,  shirt: '#2fb37a', hair: '#b4651c' },           // Fácil
  { name: 'JOÃO',    x: 200, y: 285, shirt: '#2f6fd1', hair: '#1a1a22' },           // Médio
  { name: 'MARTA',   x: 360, y: 285, shirt: '#e0a02f', hair: '#3a2415', long: 1 }, // Médio
  { name: 'ROBERTO', x: 560, y: 282, shirt: '#8791a6', hair: '#eee' },              // Difícil
  { name: 'BIA',     x: 540, y: 90,  shirt: '#8b5fd0', hair: '#14182a', long: 1 }, // Difícil
  { name: 'LÚCIO',   x: 440, y: 90,  shirt: '#3a3a4a', hair: '#ddd', glasses: 1 }     // Impossível (professor de Direito)
];

/* Leis que o grupo pode escolher. Cada uma traz 6 perguntas (uma por cidadão, na ordem acima). */
const LAWS = [
  {
    id: 'mobilidade', icon: '🚌', name: 'Lei da Mobilidade Urbana',
    desc: 'Mais ônibus, ciclovias e menos trânsito.',
    problem: 'o trânsito da cidade está um caos e o povo cobra ônibus melhores e mais ciclovias.',
    qs: [
      { lv: 'F', ask: 'Meus alunos perdem aula porque o ônibus atrasa. Essa lei de transporte seria votada por quem?',
        opts: ['O Congresso Nacional', 'O Supremo Tribunal Federal e seus ministros', 'Somente a prefeitura do meu bairro'], ok: 0,
        hint: 'Pense em onde ficam os deputados e senadores.', why: 'O Congresso Nacional (Câmara + Senado) vota as leis federais.' },
      { lv: 'F', ask: 'Estudo à noite e volto a pé porque falta ônibus. Afinal, o que é um "projeto de lei"?',
        opts: ['Uma proposta ainda não votada', 'Uma lei que já vale em todo o país', 'Uma decisão tomada por um juiz'], ok: 0,
        hint: 'Ainda não é lei: é uma proposta.', why: 'Projeto de lei é a proposta que ainda será discutida e votada.' },
      { lv: 'M', ask: 'Pego dois ônibus por dia para trabalhar. Se eu assinar sua lei, ela já vale amanhã?',
        opts: ['Sim, a assinatura já basta para valer amanhã', 'Não, antes passa por votação e sanção', 'Só vale se o prefeito da cidade aprovar'], ok: 1,
        hint: 'Um projeto passa por votação nas duas casas antes da sanção.', why: 'O projeto é votado nas duas casas e depois sancionado pelo Presidente.' },
      { lv: 'M', ask: 'Minha loja vende pouco porque não há ponto de ônibus perto. Gente comum, como eu, pode propor lei?',
        opts: ['Não, só deputados podem propor leis', 'Só por plebiscito convocado pelo presidente', 'Pode, pela iniciativa popular'], ok: 2,
        hint: 'A Constituição prevê a iniciativa popular, que usa assinaturas de eleitores.', why: 'A iniciativa popular permite ao povo propor leis com assinaturas.' },
      { lv: 'D', ask: 'Já vi lei boa de trânsito ser barrada. Se o Presidente vetar a lei de transporte, acabou?',
        opts: ['Sim, o veto do Presidente é definitivo', 'Não, o Congresso pode derrubar o veto', 'Só o STF tem poder para derrubar o veto'], ok: 1,
        hint: 'O veto não é a palavra final; o Congresso volta a votar.', why: 'O Congresso pode derrubar o veto por maioria absoluta (257 deputados e 41 senadores).' },
      { lv: 'D', ask: 'Sou entregadora de moto. Se o Presidente editar uma medida provisória sobre trânsito, ela vale na hora?',
        opts: ['Vale logo, mas o Congresso tem de votá-la', 'Só vale depois de o Congresso aprová-la', 'Vale para sempre sem passar pelo Congresso'], ok: 0,
        hint: 'A medida provisória tem força de lei imediata, mas com prazo para o Congresso votar.', why: 'A MP vale desde a edição, mas perde a eficácia se o Congresso não a votar em 60 dias (prorrogáveis por mais 60).' },
      { lv: 'I', ask: 'Sou professor de Direito e estudo a mobilidade das cidades. Imagine: a Câmara aprova o projeto e o Senado muda o texto com uma emenda. Para onde o projeto vai agora e quem decide sobre a mudança?',
        opts: ['Volta à Câmara, que aceita ou rejeita a emenda do Senado', 'Segue direto para o Presidente, já com o texto do Senado', 'O Senado decide sozinho, porque foi a última Casa a votar'], ok: 0,
        hint: 'Se uma Casa altera o texto, quem começou o processo precisa conferir a alteração.', why: 'Se a Casa revisora altera o projeto, ele volta à Casa iniciadora, que aceita ou rejeita as emendas; só depois vai à sanção.' }
    ]
  },
  {
    id: 'educacao', icon: '🍎', name: 'Lei da Merenda e do Material Escolar',
    desc: 'Merenda e material gratuitos nas escolas públicas.',
    problem: 'faltam merenda e material escolar nas escolas públicas e o povo quer uma solução.',
    qs: [
      { lv: 'F', ask: 'Sou professora e vejo alunos sem merenda. Quem nos representa em Brasília na hora de votar a lei?',
        opts: ['Os deputados federais e senadores', 'Os ministros do Supremo Tribunal Federal', 'Os governadores e os prefeitos'], ok: 0,
        hint: 'São eleitos pelo voto para compor o Congresso.', why: 'Deputados e senadores são eleitos pelo povo para representá-lo.' },
      { lv: 'F', ask: 'Estudo em escola pública e nunca recebi o material completo. Depois da lei aprovada, quem a coloca em prática?',
        opts: ['O Poder Executivo', 'O Poder Legislativo', 'Os alunos e as famílias'], ok: 0,
        hint: 'Quem executa e administra os serviços públicos?', why: 'O Executivo executa as leis e administra os serviços públicos.' },
      { lv: 'M', ask: 'Meu filho vive sem caderno e sem lápis na escola. Quantos anos dura o mandato de deputado federal e o de senador?',
        opts: ['Deputado 4 anos e senador 8 anos', 'Deputado 8 anos e senador 4 anos', 'Os dois ficam 6 anos no cargo'], ok: 0,
        hint: 'O mandato do senador é o dobro do de deputado.', why: 'Deputado federal: 4 anos. Senador: 8 anos.' },
      { lv: 'M', ask: 'Vendo lanche na porta da escola e vejo a fome dos meninos. Antes de ir ao plenário votar a lei da merenda, o projeto passa por onde?',
        opts: ['Vai direto para o Presidente sancionar', 'Passa pelas comissões, como a de Educação', 'Passa por um plebiscito nacional obrigatório'], ok: 1,
        hint: 'Comissões especializadas dão parecer antes da votação.', why: 'As comissões analisam o projeto e dão parecer antes do plenário.' },
      { lv: 'D', ask: 'Fui merendeiro por 30 anos. Cidadão pode propor lei, mas quantas assinaturas a iniciativa popular exige?',
        opts: ['Cerca de 1% do eleitorado nacional', '10 assinaturas de amigos e vizinhos', 'Metade de todo o eleitorado do país'], ok: 0,
        hint: 'É um número alto, mas pequeno perto de todo o eleitorado.', why: '1% do eleitorado, em 5 estados ou mais, com no mínimo 0,3% em cada um.' },
      { lv: 'D', ask: 'Querem escrever o direito à merenda na Constituição. Para mudar a Constituição, bastaria maioria simples?',
        opts: ['Não, exige 3/5 dos votos em cada casa', 'Sim, basta mais da metade dos presentes', 'Sim, basta o Presidente assinar a emenda'], ok: 0,
        hint: 'Mudar a Constituição é bem mais difícil que aprovar uma lei comum.', why: 'Emenda constitucional: 3/5 dos membros de cada casa, em dois turnos.' },
      { lv: 'I', ask: 'Sou professor de Direito e estudo a educação. Dilema: o Presidente veta só UM artigo da lei da educação, por achá-lo inconstitucional. O que acontece com o resto da lei e com o artigo vetado?',
        opts: ['O resto vira lei; o artigo vetado volta ao Congresso, que pode derrubá-lo', 'Toda a lei é arquivada, porque um veto parcial invalida o projeto inteiro', 'O resto só entra em vigor depois que o STF analisar o artigo vetado'], ok: 0,
        hint: 'O veto parcial atinge só o trecho vetado; o restante segue o caminho normal.', why: 'No veto parcial, a parte não vetada é sancionada; o trecho vetado volta ao Congresso, que pode derrubar o veto em sessão conjunta.' }
    ]
  },
  {
    id: 'ambiente', icon: '♻️', name: 'Lei da Coleta Seletiva e Reciclagem',
    desc: 'Menos lixo nas ruas e nos rios.',
    problem: 'o lixo toma conta das ruas e dos rios e o povo cobra reciclagem de verdade.',
    qs: [
      { lv: 'F', ask: 'Quero ensinar meus alunos a reciclar. Antes, o que é um "projeto de lei"?',
        opts: ['Uma proposta ainda não votada', 'Uma lei que já está em vigor no país', 'Uma sentença assinada por um juiz'], ok: 0,
        hint: 'Ainda não é lei: é uma proposta.', why: 'Projeto de lei é a proposta que ainda será discutida e votada.' },
      { lv: 'F', ask: 'O lixo entope o rio perto da minha escola. Quem aprova as leis ambientais do país?',
        opts: ['O Congresso Nacional', 'O Poder Judiciário', 'As empresas de coleta de lixo'], ok: 0,
        hint: 'Pense em quem faz as leis: deputados e senadores.', why: 'O Congresso Nacional aprova as leis federais, inclusive as ambientais.' },
      { lv: 'M', ask: 'Trabalho na coleta de lixo. Afinal, quantos deputados federais e senadores existem no Congresso?',
        opts: ['513 deputados e 81 senadores', '100 deputados e 10 senadores no total', '300 deputados e 30 senadores no total'], ok: 0,
        hint: 'São mais de 500 deputados; cada estado e o DF elegem 3 senadores.', why: 'A Câmara tem 513 deputados e o Senado tem 81 senadores.' },
      { lv: 'M', ask: 'Vendo material reciclado na feira. Se alguém achar que a lei da reciclagem fere a Constituição, quem decide?',
        opts: ['O Supremo Tribunal Federal', 'O Poder Executivo, por meio do Presidente', 'A própria Câmara dos Deputados, em votação'], ok: 0,
        hint: 'Quem guarda a Constituição é o STF.', why: 'O STF, do Poder Judiciário, é o guardião da Constituição.' },
      { lv: 'D', ask: 'Esperei muito por essa lei da reciclagem. Se o Presidente não sancionar nem vetar o projeto em 15 dias úteis, o que acontece?',
        opts: ['É considerada sancionada (sanção tácita)', 'O projeto é arquivado automaticamente', 'Volta à estaca zero na Câmara dos Deputados'], ok: 0,
        hint: 'O silêncio do Presidente tem efeito: pense em "sanção".', why: 'Passados 15 dias úteis sem resposta, ocorre a sanção tácita.' },
      { lv: 'D', ask: 'Sou motoboy e vejo muito entulho nas ruas. Se o Presidente vetar a lei da reciclagem, o Congresso ainda tem a palavra final?',
        opts: ['Sim, pode derrubar o veto', 'Não, o veto é sempre definitivo', 'Só o STF pode derrubar o veto'], ok: 0,
        hint: 'O veto pode ser derrubado em nova votação.', why: 'O Congresso pode derrubar o veto por maioria absoluta de deputados e senadores.' },
      { lv: 'I', ask: 'Sou professor de Direito e estudo o meio ambiente. O Presidente edita um decreto que vai além do que a lei ambiental permite. Que instrumento o Congresso usa para sustar o decreto e ele precisa de sanção?',
        opts: ['Decreto legislativo, que dispensa a sanção do Presidente', 'Lei ordinária, que só vale se o Presidente a sancionar', 'Resolução do Senado, que depende da sanção do Presidente'], ok: 0,
        hint: 'É um instrumento só do Congresso, usado quando o Executivo passa dos limites da lei.', why: 'O Congresso pode sustar atos do Executivo que exorbitem do poder de regulamentar por meio de decreto legislativo, que não passa pela sanção.' }
    ]
  },
  {
    id: 'saude', icon: '🏥', name: 'Lei do Atendimento Rápido nos Postos de Saúde',
    desc: 'Menos fila e mais médicos nos postos.',
    problem: 'as filas nos postos de saúde são enormes e o povo exige atendimento mais rápido.',
    qs: [
      { lv: 'F', ask: 'Perdi horas na fila do posto com minha mãe. Depois de aprovada, quem administra os postos de saúde?',
        opts: ['O Poder Executivo', 'O Poder Legislativo, que votou a lei', 'Os próprios eleitores, por conta própria'], ok: 0,
        hint: 'Quem executa e administra é o Executivo.', why: 'O Executivo executa as leis e administra os serviços públicos.' },
      { lv: 'F', ask: 'Minha avó espera meses por uma consulta. Quem vota a lei do atendimento rápido em Brasília?',
        opts: ['Deputados e senadores', 'Os ministros e o Presidente', 'Os juízes de todos os tribunais'], ok: 0,
        hint: 'Pense nos representantes do povo no Congresso.', why: 'Deputados e senadores votam as leis federais.' },
      { lv: 'M', ask: 'Fico horas na fila... Se eu assinar, o posto atende rápido já amanhã?',
        opts: ['Sim, o posto atende rápido amanhã mesmo', 'Não, antes passa por votação e sanção', 'Só se o prefeito aprovar a lei'], ok: 1,
        hint: 'Um projeto passa por votação nas duas casas antes da sanção.', why: 'Votação nas duas casas e sanção do Presidente vêm antes de valer.' },
      { lv: 'M', ask: 'Vendo remédios na farmácia da esquina e só ouço falar em Câmara e Senado. Qual a diferença entre eles?',
        opts: ['Câmara: povo. Senado: estados e DF', 'Câmara: estados. Senado: o povo todo', 'São iguais, sem nenhuma diferença'], ok: 0,
        hint: 'Cada estado elege o mesmo número de senadores, 3.', why: 'Câmara: povo (proporcional à população). Senado: estados e DF (3 cada).' },
      { lv: 'D', ask: 'Na pandemia ouvi falar em medida provisória. Se o Presidente editar uma sobre saúde, ela vale na hora?',
        opts: ['Vale logo, mas o Congresso tem de votá-la', 'Só vale depois de o Congresso aprová-la', 'Vale para sempre sem passar pelo Congresso'], ok: 0,
        hint: 'A medida provisória tem força de lei imediata, mas com prazo para o Congresso votar.', why: 'A MP vale desde a edição, mas perde a eficácia se o Congresso não a votar em 60 dias (prorrogáveis por mais 60).' },
      { lv: 'D', ask: 'Posso juntar assinaturas dos moradores do bairro para propor essa lei de saúde. Quantas a iniciativa popular exige?',
        opts: ['Cerca de 1% do eleitorado nacional', '10 assinaturas de amigos e vizinhos', 'Metade de todo o eleitorado do país'], ok: 0,
        hint: 'É um número alto, mas pequeno perto de todo o eleitorado.', why: '1% do eleitorado, em 5 estados ou mais, com no mínimo 0,3% em cada um.' },
      { lv: 'I', ask: 'Sou professor de Direito e estudo a saúde pública. Conta de cabeça: 400 deputados estão presentes. Quantos votos "sim", no mínimo, aprovam uma lei ordinária e uma lei complementar na Câmara?',
        opts: ['201 para a ordinária e 257 para a complementar', '257 para a ordinária e 308 para a complementar', '201 para as duas, pois só contam os deputados presentes'], ok: 0,
        hint: 'Uma conta usa só os presentes; a outra usa o total de 513 deputados.', why: 'Ordinária: maioria simples dos presentes (mais da metade de 400 = 201). Complementar: maioria absoluta de todos os 513 deputados = 257.' }
    ]
  }
];


/* Perguntas do desempate (Ministro do STF). A mesma pergunta vai para os dois grupos, um de cada vez. */
const TIEBREAK = [
  { text: 'Quantos ministros compõem o Supremo Tribunal Federal?', opts: ['9 ministros', '11 ministros', '13 ministros'], ok: 1, why: 'O STF tem 11 ministros.' },
  { text: 'Quem nomeia os ministros do Supremo Tribunal Federal?', opts: ['O Presidente da República, após aprovação do Senado', 'O Congresso Nacional, em votação em sessão conjunta', 'Os próprios ministros, por eleição interna do tribunal'], ok: 0, why: 'O Presidente nomeia e o Senado precisa aprovar (maioria absoluta).' },
  { text: 'Quantos deputados federais compõem a Câmara dos Deputados?', opts: ['81 deputados', '594 deputados', '513 deputados'], ok: 2, why: '513 deputados federais (e 81 senadores, somando 594 parlamentares).' },
  { text: 'Qual é a duração do mandato de um senador?', opts: ['4 anos', '6 anos', '8 anos'], ok: 2, why: 'Senadores têm mandato de 8 anos; deputados federais, de 4.' },
  { text: 'Qual é a idade mínima para ser eleito senador?', opts: ['18 anos', '35 anos', '21 anos'], ok: 1, why: '35 anos para senador (21 anos para deputado federal).' },
  { text: 'Quem tem a palavra final sobre uma lei ser ou não compatível com a Constituição?', opts: ['A Câmara dos Deputados', 'A Presidência da República', 'O Supremo Tribunal Federal'], ok: 2, why: 'O STF é o guardião da Constituição e faz o controle de constitucionalidade.' },
  { text: 'Quantos votos de deputados, no mínimo, aprovam uma emenda constitucional (PEC) em cada turno na Câmara?', opts: ['257 votos', '308 votos', '342 votos'], ok: 1, why: 'A PEC exige 3/5 dos deputados (308 de 513) em dois turnos.' },
  { text: 'Qual poder tem a função de sancionar ou vetar um projeto de lei aprovado pelo Congresso?', opts: ['O Poder Judiciário', 'O Poder Legislativo', 'O Poder Executivo'], ok: 2, why: 'Quem sanciona ou veta é o Presidente da República, chefe do Executivo.' },
  { text: 'Quantos senadores cada estado elege?', opts: ['2 senadores', '3 senadores', '4 senadores'], ok: 1, why: 'Cada estado e o Distrito Federal elegem 3 senadores (81 no total).' }
];
