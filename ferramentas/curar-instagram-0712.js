// Curadoria do Instagram de 07/12/2026 (versão 7). Roda uma vez:
// node ferramentas/curar-instagram-0712.js /tmp/instagram.json
const fs = require('fs');
const path = require('path');
const ARQ = path.join(__dirname, '..', 'dados', 'dados.json');
const D = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const I = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

const INI = '2026-11-30', FIM = '2026-12-07';
const dm = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
const semFone = t => (t || '').replace(/\(?\b\d{2}\)?[\s.-]?9?\s?\d{4}[\s.-]?\d{4}\b/g, '[telefone retirado]');
const url = (sc, tipo) => 'https://www.instagram.com/' + (tipo === 'Reel' ? 'reel' : 'p') + '/' + sc + '/';
const segFmt = s => /k|m/i.test(s) ? s.toUpperCase().replace(/\.0K/, 'K') : (s || '').replace(/,/g, '.');

// Posts novos escolhidos nesta curadoria (critérios do item 7 do CLAUDE.md)
const NOVOS = {
  Dgn5NBKToOc: { titulo: 'Catequistas da Paróquia de Fátima participam da Missa de lançamento das Diretrizes Diocesanas para a Animação Bíblico-Catequética',
    resumo: 'A paróquia conta que seus catequistas estiveram, em 05/12, na Missa de lançamento das novas Diretrizes Diocesanas para a Animação Bíblico-Catequética, no Santuário Diocesano Nossa Senhora Aparecida.',
    site: { n: 'rel', m: 'Ato da Diocese que vale para todas as paróquias. O site da Diocese ainda não publicou nada sobre o lançamento. Virou a pauta p49.' },
    pend: ['Quem presidiu a Missa e se Dom Paulo esteve. [A CONFIRMAR]', 'Texto ou resumo oficial das Diretrizes. [A CONFIRMAR]'], ressalva: '' },
  DgmmApvmxUh: { titulo: 'Paróquia de Fátima investe 30 novos coroinhas',
    resumo: 'A paróquia celebra a investidura de 30 crianças como coroinhas e agradece às famílias.',
    site: { n: 'loc', m: 'Fato de uma paróquia. Evento já passou: não gera rascunho.' },
    pend: [], ressalva: 'Crianças: não usar nome nem foto sem autorização dos pais.' },
  DgpTGZhycvH: { titulo: 'Missa em ação de graças pelo jubileu de prata do Pe. Flávio e pelos 33 anos de sacerdócio do Pe. Gilberto',
    resumo: 'O Reel registra a Missa em ação de graças pelos 25 anos de sacerdócio do Pe. Flávio e pelos 33 anos do Pe. Gilberto.',
    site: { n: 'rel', m: 'Jubileu de padre da Diocese. Evento já passou: não gera rascunho, mas pode entrar em nota.' },
    pend: ['Nome completo dos dois padres e data da Missa. [A CONFIRMAR]'], ressalva: '' },
  Dgn88g7gBHd: { titulo: 'Praça do Santuário Aparecida ganha iluminação de Natal em forma do manto de Nossa Senhora',
    resumo: 'O Santuário mostra a escultura iluminada que forma o manto de Nossa Senhora na praça e convida a comunidade a visitar.',
    site: { n: 'rel', m: 'Fato que a imprensa local cobriria. Post com mais curtidas da semana.' },
    pend: ['Horário em que a iluminação fica acesa e até quando. [A CONFIRMAR]'], ressalva: '' },
  DgoL0THpYNY: { titulo: 'Novena Festiva de Nossa Senhora Desatadora dos Nós segue na Paróquia São Cristóvão',
    resumo: 'Convite para a novena nos dias 07, 08 e 09/12, sempre às 19h.',
    site: { n: 'loc', m: 'Novena de uma paróquia.' },
    pend: ['Data e horário da festa principal. [A CONFIRMAR]'], ressalva: 'A programação geral da novena não apareceu. Este post traz só os últimos dias.' },
  DgnxQPjxzVC: { titulo: 'Paróquia São Judas Tadeu convida para a Solenidade de Nossa Senhora Desatadora dos Nós',
    resumo: 'Convite para a solenidade, com citação de Santo Irineu de Lyon sobre Maria que desata os nós.',
    site: { n: 'loc', m: 'Convite de uma paróquia.' },
    pend: ['Data, horário e local da solenidade: a legenda lida foi cortada. [A CONFIRMAR]'], ressalva: '' },
  DgkOcgbpXbo: { titulo: 'Comunidade Imaculada Conceição, no Pacaembu, faz tríduo com barraquinhas',
    resumo: 'Convite para o tríduo em louvor à Imaculada Conceição, com barraquinhas, na Comunidade Imaculada Conceição, bairro Pacaembu.',
    site: { n: 'loc', m: 'Festa de comunidade.' },
    pend: ['Horário do tríduo e da festa de 08/12. [A CONFIRMAR]'], ressalva: 'Tríduo dia a dia: a programação geral não apareceu.' },
  DgmzwwEEaMR: { titulo: 'Paróquia São João Batista realiza Assembleia Pastoral Paroquial',
    resumo: 'Post sobre a Assembleia Pastoral Paroquial como momento de escuta, partilha e discernimento da caminhada.',
    site: { n: 'loc', m: 'Atividade de uma paróquia. Liga com o Plano Pastoral, mas a legenda não traz decisões.' },
    pend: ['Data da assembleia e o que foi decidido. [A CONFIRMAR]'], ressalva: '' },
};

// Mapas
const porHandle = I.perfis;
const posts = []; // todos os posts lidos, com handle
for (const [h, p] of Object.entries(porHandle)) for (const x of p.posts) posts.push({ ...x, handle: h, slug: p.slug });
const naJanela = x => x.criado >= INI && x.criado <= FIM;
const curtidas = c => (c === '' || c == null) ? '' : Number(String(c).replace(/\D/g, '')) || '';

// 1. semana: guarda os curados antigos dentro da janela e soma os novos (máx. 2 por paróquia)
const antigos = {};
for (const s of D.semana) {
  const ok = s.posts.filter(p => p.iso >= INI);
  if (ok.length) antigos[s.perfil] = { ...s, posts: ok };
}
for (const x of posts) {
  if (!NOVOS[x.sc] || !naJanela(x)) continue;
  const h = x.handle;
  if (!antigos[h]) {
    const par = D.paroquias.find(p => p.slug === x.slug) || {};
    antigos[h] = { slug: x.slug, paroquia: par.nome || '[A CONFIRMAR]', local: par.local || '', perfil: h, seg: '', lidos: 0, posts: [] };
  }
  const n = NOVOS[x.sc];
  antigos[h].posts.push({ id: x.sc, url: url(x.sc, x.tipo), tipo: x.tipo, data: dm(x.criado), iso: x.criado,
    curtidas: curtidas(x.curtidas), titulo: n.titulo, resumo: n.resumo, site: n.site, materia: null, pend: n.pend, ressalva: n.ressalva });
}
const ordemN = { rel: 0, loc: 1, no: 2 };
const semana = Object.values(antigos).map(s => {
  s.posts.sort((a, b) => ordemN[a.site.n] - ordemN[b.site.n] || b.iso.localeCompare(a.iso));
  s.posts = s.posts.slice(0, 2);
  const p = porHandle[s.perfil];
  if (p) { s.seg = segFmt(p.seg); s.lidos = p.posts.filter(naJanela).length; }
  return s;
}).sort((a, b) => Math.min(...a.posts.map(p => ordemN[p.site.n])) - Math.min(...b.posts.map(p => ordemN[p.site.n])) || b.posts[0].iso.localeCompare(a.posts[0].iso));
const curadosIds = new Set(semana.flatMap(s => s.posts.map(p => p.id)));
for (const s of semana) if (s.posts.length > 2) throw new Error('mais de 2 posts: ' + s.perfil);

// 2. outros, divergentes, sem post, perfis
const semanaOutros = posts.filter(x => naJanela(x) && !curadosIds.has(x.sc))
  .sort((a, b) => b.criado.localeCompare(a.criado))
  .map(x => {
    const t = semFone((x.legenda || '').replace(/\s+/g, ' ').trim());
    return { perfil: x.handle, data: dm(x.criado), url: url(x.sc, x.tipo), tipo: x.tipo, texto: t ? (t.length > 110 ? t.slice(0, 110) + '…' : t) : 'Sem legenda lida' };
  });
const semanaDiv = posts.filter(x => x.criado < INI && x.exibido && x.exibido >= INI && x.exibido <= FIM)
  .map(x => ({ perfil: x.handle, url: url(x.sc, x.tipo), criado: dm(x.criado), exibido: dm(x.exibido) }));
const semanaPerfis = [], semanaSem = [];
for (const [h, p] of Object.entries(porHandle)) {
  const vistos = p.posts.length, janela = p.posts.filter(naJanela).length;
  semanaPerfis.push({ perfil: h, seg: segFmt(p.seg), vistos, janela, teto: vistos > 0 && janela === vistos });
  if (!janela) {
    const par = D.paroquias.find(q => q.slug === p.slug) || {};
    semanaSem.push({ paroquia: par.nome || '[A CONFIRMAR]', perfil: h });
  }
}
const lidos = posts.filter(naJanela).length;

Object.assign(D, { semana, semanaOutros, semanaDiv, semanaSem, semanaPerfis,
  semanaMeta: { janela: [dm(INI) + '/2026', dm(FIM) + '/2026'], gerado: '07/12/2026', perfis: Object.keys(porHandle).length, lidos, curados: curadosIds.size } });

// 3. pauta nova p49 (lançamento das Diretrizes catequéticas, visto no Instagram)
if (!D.pautas.find(p => p.id === 'p49')) {
  D.pautas.unshift({ id: 'p49', fonte: 'Instagram das paróquias', data: '06/12/2026', urgencia: 'media', prazo: 'Esta semana', rec: 'ressalva',
    titulo: 'Diocese lançou as Diretrizes Diocesanas para a Animação Bíblico-Catequética (05/12, Santuário Aparecida)',
    url: 'https://www.instagram.com/p/Dgn5NBKToOc/', perguntas: [1, 3],
    porque: 'A Paróquia Nossa Senhora de Fátima conta, no Instagram, que seus catequistas foram à Missa de lançamento em 05/12. Vale para a catequese de todas as paróquias. O site da Diocese não publicou nada sobre isso até 07/12. A matéria depende do texto das Diretrizes e de quem presidiu. [A CONFIRMAR] Pedir à coordenação diocesana de catequese.',
    formatos: ['Matéria do site', 'Carrossel com os pontos principais'], rascunho: null });
  D.eventoItem.p49 = '2026-12-05';
}

// 4. fonte Instagram
const fIg = D.fontes.find(f => /Instagram das paróquias/.test(f.nome));
if (fIg) { fIg.estado = 'ok'; fIg.nota = 'Lidos em 07/12/2026 pela conta do escritório no navegador do Mac do Padre JP: 37 perfis, ' +
  posts.length + ' posts vistos, ' + lidos + ' na janela de 30/11 a 07/12. ' + curadosIds.size + ' posts curados. Stories e vídeos não são lidos.'; }

fs.writeFileSync(ARQ, JSON.stringify(D, null, 1));
console.log('semana', semana.length, 'curados', curadosIds.size, 'outros', semanaOutros.length, 'div', semanaDiv.length, 'sem', semanaSem.length, 'lidos', lidos);
