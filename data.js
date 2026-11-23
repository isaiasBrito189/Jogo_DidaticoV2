'use strict';
/* ====== DADOS DO JOGO — edite aqui leis, perguntas e pontuação ====== */
const NEEDED = 3; // assinaturas mínimas para o plenário aceitar a lei

/* Níveis: pts = pontos por acerto de primeira (acerto na 2ª tentativa vale 1 ponto a menos, mínimo 1) */
const LEVELS = {
  F: { label: 'FÁCIL',   pts: 1, cls: 'f', color: '#44c28a' },
  M: { label: 'MÉDIO',   pts: 2, cls: 'm', color: '#f2b632' },
  D: { label: 'DIFÍCIL', pts: 3, cls: 'd', color: '#d8404a' }
};

/* Pergunta inicial do plenário (igual para todas as leis) */
const PLENARY_Q = {
  lv: 'F',
  text: 'Qual poder da República é responsável por criar as leis?',
  opts: ['Poder Executivo', 'Poder Legislativo', 'Poder Judiciário'], ok: 1,
  right: 'Isso! O Legislativo (Câmara e Senado) debate e vota as leis.',
  wrong: 'Não é bem isso. Quem executa as leis (Executivo) e quem julga (Judiciário) têm outras funções. Pense em quem representa o povo no Congresso.'
};

/* Cidadãos (a ordem define o nível, igual em todas as leis: 2 Fáceis, 2 Médios e 2 Difíceis) */
const CITIZENS = [
  { name: 'CARLA',   x: 110, y: 88,  shirt: '#d65a9b', hair: '#5a2d12', long: 1 }, // Fácil
  { name: 'LUCAS',   x: 330, y: 90,  shirt: '#2fb37a', hair: '#b4651c' },           // Fácil
  { name: 'JOÃO',    x: 200, y: 285, shirt: '#2f6fd1', hair: '#1a1a22' },           // Médio
  { name: 'MARTA',   x: 360, y: 285, shirt: '#e0a02f', hair: '#3a2415', long: 1 }, // Médio
  { name: 'ROBERTO', x: 560, y: 282, shirt: '#8791a6', hair: '#eee' },              // Difícil
  { name: 'BIA',     x: 540, y: 90,  shirt: '#8b5fd0', hair: '#14182a', long: 1 }  // Difícil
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
        hint: 'A medida provisória tem força de lei imediata, mas com prazo para o Congresso votar.', why: 'A MP vale desde a edição, mas perde a eficácia se o Congresso não a votar em 60 dias (prorrogáveis por mais 60).' }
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
        hint: 'Mudar a Constituição é bem mais difícil que aprovar uma lei comum.', why: 'Emenda constitucional: 3/5 dos membros de cada casa, em dois turnos.' }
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
        hint: 'O veto pode ser derrubado em nova votação.', why: 'O Congresso pode derrubar o veto por maioria absoluta de deputados e senadores.' }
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
        hint: 'É um número alto, mas pequeno perto de todo o eleitorado.', why: '1% do eleitorado, em 5 estados ou mais, com no mínimo 0,3% em cada um.' }
    ]
  }
];
