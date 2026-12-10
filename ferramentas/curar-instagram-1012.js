// Curadoria extra de 10/12/2026: o Padre JP subiu o limite de 2 para 3 posts por paróquia.
// Usa a leitura de 09/12 (coleta/instagram.json do ramo dados). Uso único:
//   git show origin/dados:coleta/instagram.json > /tmp/ig.json && node ferramentas/curar-instagram-1012.js /tmp/ig.json
// Serve de modelo para a regra de 3 posts por paróquia (evento futuro primeiro).
const fs = require('fs');
const path = require('path');
const ARQ = path.join(__dirname, '..', 'dados', 'dados.json');
const D = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const I = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const MAX = 3, HOJE = '2026-12-10';
const dm = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
const url = (sc, tipo) => 'https://www.instagram.com/' + (tipo === 'Reel' ? 'reel' : 'p') + '/' + sc + '/';

const NOVOS = {
  DgqtZANBt7N: { perfil: 'paroquiadecristoreiuberlandia', ev: '2026-12-11', tema: 'jubileus',
    titulo: 'Padre Joéds, pároco da Paróquia Cristo Rei, completa 22 anos de sacerdócio em 11/12',
    resumo: 'Post de 07/12 da Paróquia Cristo Rei (Alvorada) homenageia os 22 anos de vida sacerdotal do Pe. Joéds Andrade Castro. O cadastro do clero no site da Diocese traz a ordenação em 11/12/2004.',
    site: { n: 'rel', m: 'Aniversário de sacerdócio de pároco (jubileu), item 7 dos critérios.' }, pend: [], ressalva: 'A legenda não diz a data. A data vem do cadastro do clero no site da Diocese.',
    t: 'Na Paróquia Cristo Rei, no bairro Alvorada, o pároco, Padre Joéds Andrade Castro, completa 22 anos de sacerdócio na sexta-feira, dia 11. A comunidade agradece a Deus por essa caminhada de serviço. Parabéns, Padre Joéds!',
    tc: 'Na Paróquia Cristo Rei, no Alvorada, o Padre Joéds Andrade Castro completa 22 anos de sacerdócio na sexta-feira, dia 11.' },
  DgtGuKjy5X5: { perfil: 'amigosdaguadalupe', ev: '2026-12-12',
    titulo: 'Novena de Nossa Senhora de Guadalupe na Comunidade Matriz (Laranjeiras), rumo à festa de 12/12',
    resumo: 'Post de 08/12 (7º dia da novena): novena às 19h e Missa às 19h30, celebrante Pe. Rodrigo, na Comunidade Matriz, Av. Iraque, 182, Laranjeiras. A festa de Nossa Senhora de Guadalupe é em 12/12 (calendário litúrgico).',
    site: { n: 'rel', m: 'Festa de padroeira de paróquia, item 7 dos critérios.' },
    pend: ['Até quando vai a novena e a programação do dia 12 [A CONFIRMAR]: o post não diz.'],
    ressalva: 'O perfil @amigosdaguadalupe pode não ser o oficial da paróquia (pendência 8).',
    t: 'Na Paróquia Nossa Senhora de Guadalupe, no bairro Laranjeiras, a comunidade está em novena à padroeira. É na Comunidade Matriz, na Avenida Iraque, 182, com novena às 19h e Santa Missa às 19h30. A festa de Nossa Senhora de Guadalupe é no sábado, dia 12.',
    conv: 1 },
  DgkSWJXkShO: { perfil: 'santuarioaparecida_udi', ev: '2027-01-01',
    titulo: 'Santuário Aparecida divulga a programação do Advento, Natal e Ano Novo',
    resumo: 'Post de 05/12 do Santuário Nossa Senhora Aparecida anuncia programação especial para o Advento, o Natal e o Ano Novo. As datas e horários estão só na imagem do post.',
    site: { n: 'loc', m: 'Programação de uma paróquia. Vale conferir a imagem: pode render aviso de Natal.' },
    pend: ['Datas e horários estão na imagem: abrir o post e copiar [A CONFIRMAR].'], ressalva: '' }
};

const todos = {};
for (const [h, p] of Object.entries(I.perfis)) for (const x of p.posts) todos[x.sc] = { ...x, handle: h, slug: p.slug };
const futuro = p => (p.ev || D.eventoItem[p.id] || '') >= HOJE ? 0 : 1;
const ordemN = { rel: 0, loc: 1, no: 2 };
D.locucao = D.locucao || {};
for (const [sc, n] of Object.entries(NOVOS)) {
  const x = todos[sc]; if (!x) throw new Error('post não achado na leitura: ' + sc);
  let s = D.semana.find(q => q.perfil === x.handle);
  if (!s) {
    const par = D.paroquias.find(p => p.slug === x.slug) || {};
    const pp = I.perfis[x.handle];
    s = { slug: x.slug, paroquia: par.nome || '[A CONFIRMAR]', local: par.local || '', perfil: x.handle,
      seg: /k|m/i.test(pp.seg) ? pp.seg.toUpperCase() : String(pp.seg).replace(/,/g, '.'), lidos: pp.posts.filter(y => y.criado >= '2026-12-02').length, posts: [] };
    D.semana.push(s);
  }
  if (s.posts.some(p => p.id === sc)) continue;
  s.posts.push({ id: sc, url: url(sc, x.tipo), tipo: x.tipo, data: dm(x.criado), iso: x.criado, ev: n.ev, visto: HOJE,
    curtidas: x.curtidas === '' ? '' : Number(String(x.curtidas).replace(/\D/g, '')) || '', titulo: n.titulo, resumo: n.resumo,
    site: n.site, materia: null, pend: n.pend, ressalva: n.ressalva });
  s.posts.sort((a, b) => futuro(a) - futuro(b) || ordemN[a.site.n] - ordemN[b.site.n] || b.iso.localeCompare(a.iso));
  s.posts = s.posts.slice(0, MAX);
  D.eventoItem[sc] = n.ev;
  if (n.t) D.locucao[sc] = Object.assign({ t: n.t }, n.tc ? { tc: n.tc } : {}, n.tema ? { tema: n.tema } : {}, n.conv ? { conv: 1 } : {});
  D.semanaOutros = D.semanaOutros.filter(o => !o.url.includes('/' + sc + '/'));
}
for (const s of D.semana) if (s.posts.length > MAX) throw new Error('mais de ' + MAX + ' posts: ' + s.perfil);
D.semanaSem = D.semanaSem.filter(q => !D.semana.some(s => s.perfil === q.perfil));
D.semanaMeta.curados = D.semana.reduce((n, s) => n + s.posts.length, 0);
fs.writeFileSync(ARQ, JSON.stringify(D, null, 1) + '\n');
console.log('curados', D.semanaMeta.curados, 'outros', D.semanaOutros.length);
