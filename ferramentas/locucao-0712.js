#!/usr/bin/env node
// Textos de locução para a aba "Avisos na rádio" (programa NA REAL), escritos em 07/12/2026.
// Uso único: node ferramentas/locucao-0712.js  -> grava DADOS.locucao em dados/dados.json.
// Formato: locucao[id] = { t: texto que a Gaby lê, conv?: 1 (convite; sai do ar depois do evento), int?: [{q:'Gaby'|'Padre JotaPê', f:'...'}] (interação opcional) }.
// Regras: recado de paróquia sempre diz a paróquia (e a comunidade, quando for o caso: "Na Paróquia X, a Comunidade Y, no bairro Z");
// só o que a fonte traz; datas com dia da semana e número (o aviso se repete em vários dias,
// então nada de "amanhã" ou "hoje" no texto); sem telefone de pessoa física; sem nome de criança.
const fs = require('fs'), path = require('path');
const ARQ = path.join(__dirname, '..', 'dados', 'dados.json');
const D = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const G = 'Gaby', P = 'Padre JotaPê';

const L = {
  // ---- Papa e Igreja (destaque no meio do programa) ----
  r37: { t: 'O Papa Leão XIV fez um pedido bem simples para este tempo de Advento: montar o presépio e a árvore de Natal, em casa e nas praças. Segundo ele, esses sinais ajudam a preservar a alma das nossas comunidades. Então fica o convite: se o presépio aí da sua casa ainda não saiu da caixa, essa é a semana.',
    int: [{ q: G, f: 'E aí, Padre, o presépio da casa paroquial já está montado?' }, { q: P, f: '(resposta livre)' }] },
  r36: { t: 'No Angelus deste domingo, o segundo do Advento, o Papa falou de João Batista e de preparar o caminho do Senhor. Ele lembrou que preparar o Natal é reconhecer que precisamos de Deus, e que, quando acolhemos Jesus, o mundo muda. O Papa também pediu orações pela paz, pela justiça e pelo amor entre os povos.' },
  r10: { t: 'Na terça-feira, dia 8 de dezembro, a Igreja celebra a Solenidade da Imaculada Conceição. É a festa que lembra que Maria foi preservada do pecado desde o primeiro instante, para ser a Mãe de Jesus. Ela é para nós modelo de fé e de confiança em Deus. Procure a programação da sua paróquia e participe.' },
  r30: { t: 'Também no dia 8 de dezembro, festa da Imaculada Conceição, o Papa Leão XIV faz em Roma a tradicional homenagem a Nossa Senhora. É um gesto que une a Igreja do mundo inteiro em oração a Maria.' },
  r34: { t: 'O Papa recebeu, neste sábado, artistas e organizadores do Concerto com os Pobres, no Vaticano. Ele disse que o encontro com os mais necessitados é uma forma concreta de viver o Natal. E aqui na nossa Diocese não faltam campanhas de Natal nas paróquias, para quem quiser colocar isso em prática.' },
  r13: { t: 'A intenção de oração do Papa para este mês de dezembro é pelas famílias monoparentais, aquelas em que só o pai ou só a mãe cuida dos filhos. O Papa pede que essas famílias encontrem apoio, acolhida e não se sintam sozinhas. Fica o convite para rezarmos por elas durante todo o mês.' },
  r8: { t: 'Neste fim de semana, nos dias 12 e 13 de dezembro, acontece em todas as paróquias a Coleta Nacional da Campanha para a Evangelização. O tema deste ano é "Eu vos anuncio uma grande alegria". O que for doado ajuda a sustentar a missão evangelizadora da Igreja no Brasil. Participe e colabore na sua comunidade.' },
  r9: { t: 'Estamos vivendo o tempo do Advento, quatro semanas de preparação para o Natal. A cada domingo se acende uma vela da coroa do Advento. É tempo de vigília, de esperança e de abrir espaço para Deus na nossa casa e no nosso coração.' },
  r11: { t: 'Já está chegando a Novena de Natal, nove dias para preparar o coração e a casa para o nascimento de Jesus. Muitas paróquias e grupos de família rezam a novena nas casas. Procure a sua comunidade para saber como participar.' },
  r35: { t: 'No dia 4 de dezembro, o decreto Inter mirifica, do Concílio Vaticano II, sobre os meios de comunicação, completou mais um aniversário. Ele foi aprovado em 1963. Um artigo do Vatican News liga esse documento à nova encíclica do Papa Leão XIV sobre a inteligência artificial. Um bom tema para quem trabalha com comunicação nas paróquias.' },
  r14: { t: 'O Papa Leão XIV já anunciou o tema do 60º Dia Mundial da Paz, que a Igreja celebra em 1º de janeiro de 2027. A mensagem completa ainda vai ser publicada. Quando sair, a gente traz aqui no programa.' },
  r15: { t: 'O tema do próximo Dia Mundial das Comunicações Sociais já foi anunciado pelo Papa. Ele propõe "prestar atenção", num tempo em que tudo disputa o nosso clique. A mensagem completa ainda vai sair.' },
  p48: { t: 'Também no Angelus deste domingo, o Papa fez um apelo pela paz. Ele disse que nenhuma razão justifica a violência contra civis na Ucrânia e pediu ajuda urgente para a população de Gaza. Vamos unir a nossa oração à do Papa por todos que sofrem com a guerra.' },
  p47: { t: 'Em visita a uma paróquia de Roma, o Papa pediu que as comunidades caminhem juntas para fazer florescer os desertos da cidade, cuidando de quem mais precisa e está nas periferias.' },
  p46: { t: 'O Vaticano anunciou a primeira viagem internacional do Papa Leão XIV em 2027: ele vai à Croácia e à Eslovênia, de 15 a 17 de maio.' },
  p42: { t: 'Um presépio brasileiro vai estar no Vaticano neste Natal. Ele mostra uma favela do Rio de Janeiro aos pés do Cristo Redentor e foi feito com fibras naturais por uma artesã. A peça faz parte da exposição de cem presépios na Praça de São Pedro, de 8 de dezembro a 8 de janeiro.',
    int: [{ q: G, f: 'Que lindo, Padre, um presépio brasileiro lá no Vaticano!' }, { q: P, f: '(resposta livre)' }] },
  p39: { t: 'A Secretaria-Geral do Sínodo anunciou novas datas para a Assembleia Eclesial: ela vai acontecer de 24 de janeiro a 4 de fevereiro de 2029.' },
  p36: { t: 'A CNBB retomou o estudo sobre os ministérios de leitor e de acólito para leigos e leigas. Por enquanto é estudo: ainda não há nenhuma norma nova para as paróquias.' },
  p35: { t: 'O Papa recebeu em Roma professores católicos do mundo inteiro e pediu "escolas com uma alma", que formem a pessoa por inteiro, e não só para o mercado.' },
  p49: { t: 'A Diocese de Uberlândia lançou, no sábado, dia 5, as novas Diretrizes Diocesanas para a Animação Bíblico-Catequética. A missa de lançamento foi no Santuário Diocesano Nossa Senhora Aparecida. As diretrizes vão orientar a catequese em toda a Diocese.' },
  r29: { t: 'A Quase-Paróquia Imaculada Conceição, no bairro Shopping Park, completou cinco anos. Ela foi criada por Dom Paulo em 4 de dezembro de 2021. Parabéns a toda a comunidade.' },

  // ---- Recados paroquiais (último bloco) ----
  r19: { t: 'Na Paróquia Santa Rosa de Lima, a Comunidade Imaculada Conceição, no bairro Pacaembu, faz o tríduo da padroeira até a terça-feira, dia 8, com missas às 19h, barraquinhas e bingo. O endereço é Rua Wilson Pantaleão de Oliveira, 38.' },
  DgkOcgbpXbo: { t: 'Na Paróquia Santa Rosa de Lima, a Comunidade Imaculada Conceição, no bairro Pacaembu, faz o tríduo da padroeira até a terça-feira, dia 8, com missas às 19h, barraquinhas e bingo. O endereço é Rua Wilson Pantaleão de Oliveira, 38.' },
  DgbOkzyB6kB: { t: 'Na Paróquia Santa Edwiges, no Luizote de Freitas, a festa da Imaculada Conceição é na terça-feira, dia 8, com procissão às 19h e missa às 19h30. E no domingo, dia 13, tem a galinhada da Imaculada, das 10h30 às 14h, no sistema drive-thru.' },
  DgdY4iwn7t8: { t: 'A Paróquia Imaculada Conceição e São Gaspar Bertoni, no bairro Tocantins, está em novena da padroeira, com terço às 19h e missa às 19h30. A festa da Imaculada é na terça-feira, dia 8.' },
  DgZ6sqiyeoc: { t: 'Na Paróquia Nossa Senhora de Guadalupe, no bairro Laranjeiras, a novena segue até a sexta-feira, dia 11, com novena às 19h e missa às 19h30. A grande festa é no sábado, dia 12, com missas às 7h e às 19h30, na Matriz, na Avenida Iraque, 182. E tem venda de rosas na porta da igreja.' },
  DgnxQPjxzVC: { t: 'No Santuário São Judas Tadeu, no bairro Roosevelt, a Solenidade de Nossa Senhora Desatadora dos Nós é nesta segunda-feira, dia 7, às 19h. O Santuário reza toda segunda-feira a missa e o momento devocional a Nossa Senhora Desatadora dos Nós.' },
  'DgY33Y2BpX-': { t: 'No Santuário São Judas Tadeu, no bairro Roosevelt, a Solenidade de Nossa Senhora Desatadora dos Nós é nesta segunda-feira, dia 7, às 19h. O Santuário reza toda segunda-feira a missa e o momento devocional a Nossa Senhora Desatadora dos Nós.' },
  DgoL0THpYNY: { t: 'Na Paróquia São Cristóvão, no bairro Brasil, a novena festiva de Nossa Senhora Desatadora dos Nós segue até a quarta-feira, dia 9, sempre às 19h.' },
  Dgh3zb4kc0L: { t: 'E na segunda-feira, dia 7, durante e depois da novena, o Clube das Mães da Paróquia São Cristóvão, no bairro Brasil, vende artesanato feito pelas próprias integrantes.' },
  Dggt9o4SVOG: { t: 'A Paróquia São Geraldo Magela, no bairro Pampulha, está em novena de Santa Luzia, que vai até o domingo, dia 13, dia da festa. Tem quermesse de quinta-feira, dia 10, a domingo, dia 13. O convite é do pároco, Padre Ezimar.' },
  'DghnYitDA-Q': { t: 'Na Paróquia São Sebastião, no Tibery, nas missas do sábado, dia 12, e do domingo, dia 13, tem bênção das imagens do Menino Jesus. Leve a imagem do presépio da sua casa para ser abençoada.' },
  DgiQdaKhR8J: { t: 'E no domingo, dia 13, a Paróquia São Sebastião, no Tibery, faz a sua galinhada, das 11h às 13h30. Tem galinhada, tutu, macarronada e vinagrete, no marmitex ou para comer lá mesmo. O valor é de 20 reais, e criança a partir de 7 anos paga.' },
  DgduJFUpmbz: { t: 'A Paróquia Nossa Senhora das Dores, no Fundinho, convida para rezar o Rosário das Mil Ave-Marias no sábado, dia 12, às 11h30, na Matriz, na Rua Dom Barreto, 60.' },
  Dgh7EX6BdKx: { t: 'Na Paróquia Nossa Senhora da Abadia, em Tupaciguara, o Padre Ernane celebra os 25 anos de sacerdócio na terça-feira, dia 15, às 19h, na Igreja Matriz. A comunidade está convidada.' },
  r31: { t: 'Na Paróquia Nossa Senhora da Abadia, em Tupaciguara, o Padre Ernane celebra os 25 anos de sacerdócio na terça-feira, dia 15, às 19h, na Igreja Matriz. A comunidade está convidada.' },
  DgiTeNnhJ0P: { t: 'O Padre Ernane, da Paróquia Nossa Senhora da Abadia, em Tupaciguara, publicou uma carta de agradecimento pelo jubileu de prata. Ele agradece à Diocese de Uberlândia e a Dom Paulo. Parabéns, Padre Ernane!' },
  DgpTGZhycvH: { t: 'A Paróquia São Mateus, no Jardim Finotti, celebrou uma missa em ação de graças pelos 25 anos de sacerdócio do Padre Flávio e pelos 33 anos de sacerdócio do Padre Gilberto. Parabéns aos dois padres!' },
  Dgn88g7gBHd: { t: 'A praça do Santuário Diocesano Nossa Senhora Aparecida ganhou uma iluminação de Natal em forma do manto de Nossa Senhora. O Santuário convida todo mundo para ir lá ver de pertinho.',
    int: [{ q: G, f: 'Padre, já passou por lá? Dizem que está lindo à noite.' }, { q: P, f: '(resposta livre)' }] },
  DgijTdbgjx8: { t: 'A Pastoral Social do Santuário Nossa Senhora Aparecida prepara um café da manhã de Natal para as famílias assistidas, no sábado, dia 19, às 8h. Quem quiser ajudar pode doar bolos, pães de queijo, sucos e quitandas, ou ajudar a organizar e servir.' },
  r32: { t: 'A Pastoral Social do Santuário Nossa Senhora Aparecida prepara um café da manhã de Natal para as famílias assistidas, no sábado, dia 19, às 8h. Quem quiser ajudar pode doar bolos, pães de queijo, sucos e quitandas, ou ajudar a organizar e servir.' },
  Dgn5NBKToOc: { t: 'Os catequistas da Paróquia Nossa Senhora de Fátima, no bairro Martins, estiveram na missa de lançamento das novas Diretrizes Diocesanas para a Catequese, no Santuário Diocesano Nossa Senhora Aparecida.' },
  DgmmApvmxUh: { t: 'E a Paróquia Nossa Senhora de Fátima, no bairro Martins, tem 30 novos coroinhas! A paróquia celebrou a investidura das crianças e agradeceu às famílias.',
    int: [{ q: G, f: 'Trinta coroinhas, Padre! Que alegria ver tanta criança servindo no altar.' }, { q: P, f: '(resposta livre)' }] },
  r33: { t: 'A Paróquia São Francisco de Assis, no bairro Tubalina, faz uma campanha de Natal para arrecadar alimentos não perecíveis e panetones para famílias em situação de vulnerabilidade. As doações podem ser levadas à paróquia.' },
  DgiqL_hJwVx: { t: 'A Paróquia São Francisco de Assis, no bairro Tubalina, faz uma campanha de Natal para arrecadar alimentos não perecíveis e panetones para famílias em situação de vulnerabilidade. As doações podem ser levadas à paróquia.' },
  DgiCgnnkapr: { t: 'A Paróquia São Francisco de Assis, no bairro Tubalina, realizou a sua 6ª Assembleia Pastoral Paroquial, um momento de escuta, partilha e discernimento da caminhada da comunidade.' },
  DgmzwwEEaMR: { t: 'A Paróquia São João Batista, no Segismundo Pereira, também realizou a sua Assembleia Pastoral Paroquial, para escutar a comunidade e planejar a caminhada.' },
  DgaKg_ohXRM: { t: 'O grupo de jovens da Paróquia São Francisco de Assis e Santa Clara, no Umuarama, realizou o seu 12º Encontro, com missa e um almoço de partilha.' },
  DgdT33evsFw: { t: 'O Clube de Mães do Centro Sociocultural da Diocese está com o bazar de Natal até a quarta-feira, dia 9, das 14h às 18h, na Praça Doutor Duarte, 44, no Fundinho. Tem panos de prato, bonecas, chinelos e outras peças artesanais.' },
  DgN3wHsydtX: { t: 'O Clube de Mães do Centro Sociocultural da Diocese está com o bazar de Natal até a quarta-feira, dia 9, das 14h às 18h, na Praça Doutor Duarte, 44, no Fundinho. Tem panos de prato, bonecas, chinelos e outras peças artesanais.' },
  Dgh2w3Nx_sX: { t: 'A Revista Relicário, do Museu de Arte Sacra, abriu chamada de artigos para um dossiê sobre diálogo inter-religioso. Pesquisadores podem enviar textos até 31 de janeiro de 2027.' },
  // DgfdSfqRhIA (inscrições sem dizer o evento): sem texto, não dá para ler no ar.
};

// conv: convite para algo com data. Depois da data do evento o aviso não vai mais ao ar.
['r10','r30','r8','r11','r19','DgkOcgbpXbo','DgbOkzyB6kB','DgdY4iwn7t8','DgZ6sqiyeoc','DgnxQPjxzVC','DgoL0THpYNY','Dgh3zb4kc0L','Dggt9o4SVOG','DghnYitDA-Q','DgiQdaKhR8J','DgduJFUpmbz','Dgh7EX6BdKx','r31','DgijTdbgjx8','r32','DgdT33evsFw','DgN3wHsydtX','Dgh2w3Nx_sX','DgY33Y2BpX-','r33','DgiqL_hJwVx','Dgn88g7gBHd'].forEach(id => { L[id].conv = 1; });
// Convite sem data de evento (campanha, iluminação) aparece como "Em andamento" no resumão.

// ---- Temas: notícias parecidas ficam juntas no resumão, sem se misturar ----
// tema: chave em D.temas; tc: texto curto usado quando o tema junta 2 itens ou mais (sempre com a paróquia).
const TEMAS = {
  imaculada: { nome: 'Festa da Imaculada Conceição', abre: 'Na terça-feira, dia 8, é a Solenidade da Imaculada Conceição, e várias comunidades da nossa Diocese preparam a festa. Anota aí:' },
  desatadora: { nome: 'Nossa Senhora Desatadora dos Nós', abre: 'A devoção a Nossa Senhora Desatadora dos Nós também está movimentando as nossas paróquias:' },
  jubileus: { nome: 'Jubileus de sacerdócio', abre: 'E tem padre da nossa Diocese celebrando jubileu de sacerdócio:' },
  natalsolidario: { nome: 'Natal solidário', abre: 'Neste Natal, as paróquias estão mobilizadas para ajudar quem mais precisa:' },
  natalcomunidades: { nome: 'Clima de Natal nas comunidades', abre: 'E o clima de Natal já chegou às nossas comunidades:' },
  assembleias: { nome: 'Assembleias pastorais', abre: 'Algumas paróquias fizeram a sua assembleia pastoral, para escutar a comunidade e planejar a caminhada:' },
  angelus: { nome: 'Angelus do domingo', abre: '' },
  presepio: { nome: 'Presépio', abre: '' }
};
const TEMA = {
  r10: ['imaculada'], r30: ['imaculada'],
  r19: ['imaculada', 'Na Paróquia Santa Rosa de Lima, a Comunidade Imaculada Conceição, no bairro Pacaembu, faz o tríduo até o dia 8, com missas às 19h, barraquinhas e bingo, na Rua Wilson Pantaleão de Oliveira, 38.'],
  DgkOcgbpXbo: ['imaculada', 'Na Paróquia Santa Rosa de Lima, a Comunidade Imaculada Conceição, no bairro Pacaembu, faz o tríduo até o dia 8, com missas às 19h, barraquinhas e bingo, na Rua Wilson Pantaleão de Oliveira, 38.'],
  DgbOkzyB6kB: ['imaculada', 'Na Paróquia Santa Edwiges, no Luizote de Freitas, no dia 8 tem procissão às 19h e missa às 19h30. E no domingo, dia 13, tem a galinhada da Imaculada, das 10h30 às 14h, no drive-thru.'],
  DgdY4iwn7t8: ['imaculada', 'Na Paróquia Imaculada Conceição e São Gaspar Bertoni, no bairro Tocantins, a novena da padroeira tem terço às 19h e missa às 19h30, até a festa, no dia 8.'],
  'DgY33Y2BpX-': ['desatadora', 'No Santuário São Judas Tadeu, no bairro Roosevelt, a solenidade é na segunda-feira, dia 7, às 19h. E toda segunda-feira tem missa e momento devocional a Nossa Senhora Desatadora dos Nós.'],
  DgnxQPjxzVC: ['desatadora', 'No Santuário São Judas Tadeu, no bairro Roosevelt, a solenidade é na segunda-feira, dia 7, às 19h. E toda segunda-feira tem missa e momento devocional a Nossa Senhora Desatadora dos Nós.'],
  DgoL0THpYNY: ['desatadora', 'Na Paróquia São Cristóvão, no bairro Brasil, a novena festiva segue até a quarta-feira, dia 9, sempre às 19h.'],
  Dgh3zb4kc0L: ['desatadora', 'E ainda na Paróquia São Cristóvão, na segunda-feira, dia 7, o Clube das Mães vende artesanato durante e depois da novena.'],
  DgpTGZhycvH: ['jubileus', 'Na Paróquia São Mateus, no Jardim Finotti, a comunidade celebrou missa em ação de graças pelos 25 anos de sacerdócio do Padre Flávio e pelos 33 anos do Padre Gilberto.'],
  Dgh7EX6BdKx: ['jubileus', 'Na Paróquia Nossa Senhora da Abadia, em Tupaciguara, o Padre Ernane celebra os 25 anos de sacerdócio na terça-feira, dia 15, às 19h, na Igreja Matriz.'],
  r31: ['jubileus', 'Na Paróquia Nossa Senhora da Abadia, em Tupaciguara, o Padre Ernane celebra os 25 anos de sacerdócio na terça-feira, dia 15, às 19h, na Igreja Matriz.'],
  DgiTeNnhJ0P: ['jubileus', 'Ainda na Paróquia Nossa Senhora da Abadia, em Tupaciguara, o Padre Ernane publicou uma carta agradecendo à Diocese e a Dom Paulo pelo jubileu.'],
  DgijTdbgjx8: ['natalsolidario', 'No Santuário Diocesano Nossa Senhora Aparecida, a Pastoral Social prepara um café da manhã de Natal para as famílias assistidas, no sábado, dia 19, às 8h, e recebe doações de bolos, pães de queijo, sucos e quitandas.'],
  r32: ['natalsolidario', 'No Santuário Diocesano Nossa Senhora Aparecida, a Pastoral Social prepara um café da manhã de Natal para as famílias assistidas, no sábado, dia 19, às 8h, e recebe doações de bolos, pães de queijo, sucos e quitandas.'],
  r33: ['natalsolidario', 'Na Paróquia São Francisco de Assis, no bairro Tubalina, a campanha de Natal arrecada alimentos não perecíveis e panetones. As doações podem ser levadas à paróquia.'],
  DgiqL_hJwVx: ['natalsolidario', 'Na Paróquia São Francisco de Assis, no bairro Tubalina, a campanha de Natal arrecada alimentos não perecíveis e panetones. As doações podem ser levadas à paróquia.'],
  Dgn88g7gBHd: ['natalcomunidades', 'No Santuário Diocesano Nossa Senhora Aparecida, a praça ganhou uma iluminação de Natal em forma do manto de Nossa Senhora. Vale a visita.'],
  'DghnYitDA-Q': ['natalcomunidades', 'Na Paróquia São Sebastião, no Tibery, as missas do sábado, dia 12, e do domingo, dia 13, têm bênção das imagens do Menino Jesus. Leve a do presépio da sua casa.'],
  DgiCgnnkapr: ['assembleias', 'Na Paróquia São Francisco de Assis, no bairro Tubalina, foi a 6ª Assembleia Pastoral Paroquial.'],
  DgmzwwEEaMR: ['assembleias', 'Na Paróquia São João Batista, no Segismundo Pereira, também teve Assembleia Pastoral Paroquial.'],
  r36: ['angelus'], p48: ['angelus'], r37: ['presepio'], p42: ['presepio']
};
Object.entries(TEMA).forEach(([id, [tema, tc]]) => { if (!L[id]) return; L[id].tema = tema; if (tc) L[id].tc = tc; });
D.temas = TEMAS;
D.locucao = L;
fs.writeFileSync(ARQ, JSON.stringify(D, null, 1) + '\n');
console.log('locucao:', Object.keys(L).length, 'textos');
