// Curadoria do Instagram de 09/12/2026 (leitura feita à mão pelo Claude no navegador do Mac, a pedido do Padre JP).
// Roda uma vez: node ferramentas/curar-instagram-0912.js /tmp/instagram.json
// Diferença do modelo de 07/12: na escolha dos 2 posts por paróquia, evento que ainda vai acontecer vem primeiro.
const fs = require('fs');
const path = require('path');
const ARQ = path.join(__dirname, '..', 'dados', 'dados.json');
const D = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const I = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

const INI = '2026-12-02', FIM = '2026-12-09', HOJE = '2026-12-09';
const dm = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
const semFone = t => (t || '').replace(/\(?\b\d{2}\)?[\s.-]?9?\s?\d{4}[\s.-]?\d{4}\b/g, '[telefone retirado]');
const url = (sc, tipo) => 'https://www.instagram.com/' + (tipo === 'Reel' ? 'reel' : 'p') + '/' + sc + '/';
const segFmt = s => /k|m/i.test(s) ? s.toUpperCase().replace(/\.0K/, 'K') : (s || '').replace(/,/g, '.');

// Posts novos (item 7 do CLAUDE.md). ev = último dia do evento.
const NOVOS = {
  DgqSzzpAhuz: { ev: '2026-12-15', titulo: 'Concerto Natalino com o Coral da UFU no Santuário Aparecida, em 15/12',
    resumo: 'Terça-feira, 15/12, das 20h às 21h, no Santuário. Canções natalinas e músicas variadas. Entrada gratuita.',
    site: { n: 'rel', m: 'Evento aberto à cidade, que a imprensa local cobriria.' }, pend: [], ressalva: '' },
  DgsJXHvRPct: { ev: '2026-12-20', titulo: 'Natal Solidário da Paróquia Nossa Senhora do Carmo para as crianças, em 20/12',
    resumo: 'Domingo, 20/12, às 14h, na Comunidade São Francisco e Santa Clara (Rua Serra Geral, 36). Papai Noel, um brinquedo para cada criança, pipoca e algodão-doce, de graça. Ação do EAC, EJC e ECC.',
    site: { n: 'rel', m: 'Ação social que outras paróquias podem copiar. Atenção: a comunidade tem o mesmo nome de outra paróquia; dizer sempre "da Paróquia Nossa Senhora do Carmo".' },
    pend: [], ressalva: 'Crianças: sem nome e sem foto sem autorização dos pais.' },
  DgqWlsiS14k: { ev: '2026-12-20', titulo: 'Festival de Prêmios da Paróquia Santa Rita de Cássia, de 18 a 20/12',
    resumo: 'Três noites, a partir das 18h, com shows ao vivo, barracas, comidas típicas e sorteio de prêmios (1º prêmio de R$ 10.000).',
    site: { n: 'loc', m: 'Festa de uma paróquia.' }, pend: ['Endereço do festival. [A CONFIRMAR]'], ressalva: '' },
  DgtShxuSh06: { ev: '2026-12-13', titulo: 'Missas em ação de graças pelos 23 anos de sacerdócio do Padre José Maria, em 13/12',
    resumo: 'Domingo, 13/12: 7h na Matriz, 10h na Comunidade Nossa Senhora do Perpétuo Socorro e 18h na Comunidade Santo Agostinho.',
    site: { n: 'rel', m: 'Aniversário de sacerdócio de padre da Diocese.' }, pend: [], ressalva: '' },
  DgtSW5fFyOC: { ev: '2026-12-08', titulo: 'Paróquia Santa Mônica celebrou os 53 anos de vida sacerdotal do Padre Marcello',
    resumo: 'Missa em ação de graças em 08/12, às 19h, pelos 53 anos de vida sacerdotal do Pe. Marcello Sebastiano Augello.',
    site: { n: 'rel', m: 'Aniversário de sacerdócio de padre da Diocese. Já passou: nota, sem rascunho.' }, pend: [], ressalva: '' },
  Dgq4pImpQ2z: { ev: '2026-12-07', titulo: 'Paróquia Nossa Senhora das Dores agradece os 26 anos de sacerdócio do Padre Clayton',
    resumo: 'Mensagem da comunidade pelo aniversário sacerdotal do pároco, em 07/12.',
    site: { n: 'rel', m: 'Aniversário de sacerdócio de padre da Diocese. Já passou: nota, sem rascunho.' }, pend: [], ressalva: '' },
};

// Textos para a rádio (seção 25 e 26 do CLAUDE.md)
const LOC = {
  DgqSzzpAhuz: { conv: 1, tema: 'natalcomunidades',
    t: 'No Santuário Diocesano Nossa Senhora Aparecida, na terça-feira, dia 15, das 20h às 21h, tem Concerto Natalino com o Coral da Universidade Federal de Uberlândia, a UFU. São canções de Natal e também músicas variadas, até dos Beatles. A entrada é gratuita.',
    tc: 'No Santuário Diocesano Nossa Senhora Aparecida, tem Concerto Natalino com o Coral da UFU na terça-feira, dia 15, das 20h às 21h. Entrada gratuita.' },
  DgsJXHvRPct: { conv: 1, tema: 'natalsolidario',
    t: 'Na Paróquia Nossa Senhora do Carmo, no São Jorge, os movimentos EAC, EJC e ECC preparam o Natal Solidário para as crianças no domingo, dia 20, às 14h, na Comunidade São Francisco e Santa Clara, na Rua Serra Geral, 36. Tem Papai Noel e Mamãe Noel, um brinquedo para cada criança, pipoca e algodão-doce, tudo de graça.',
    tc: 'Na Paróquia Nossa Senhora do Carmo, no São Jorge, o Natal Solidário das crianças é no domingo, dia 20, às 14h, na Comunidade São Francisco e Santa Clara, na Rua Serra Geral, 36, com Papai Noel e brinquedo para cada criança.' },
  DgqWlsiS14k: { conv: 1,
    t: 'Na Paróquia Santa Rita de Cássia, no Jardim Canaã, tem Festival de Prêmios na sexta, no sábado e no domingo, dias 18, 19 e 20, sempre a partir das 18h, com shows ao vivo, barracas e comidas típicas. O primeiro prêmio do sorteio é de 10 mil reais.' },
  DgtShxuSh06: { conv: 1, tema: 'jubileus',
    t: 'Na Paróquia Santa Mônica e Santa Elena Guerra, o Padre José Maria celebra 23 anos de vida sacerdotal no domingo, dia 13, com missas em ação de graças às 7h na Matriz, às 10h na Comunidade Nossa Senhora do Perpétuo Socorro e às 18h na Comunidade Santo Agostinho.',
    tc: 'Na Paróquia Santa Mônica e Santa Elena Guerra, o Padre José Maria celebra 23 anos de vida sacerdotal no domingo, dia 13, com missas às 7h na Matriz, às 10h na Comunidade Nossa Senhora do Perpétuo Socorro e às 18h na Comunidade Santo Agostinho.' },
  DgtSW5fFyOC: { tema: 'jubileus',
    t: 'A Paróquia Santa Mônica e Santa Elena Guerra celebrou, na terça-feira, dia 8, a missa em ação de graças pelos 53 anos de vida sacerdotal do Padre Marcello Sebastiano Augello. Parabéns, Padre Marcello!',
    tc: 'Na Paróquia Santa Mônica e Santa Elena Guerra, foi celebrada a missa pelos 53 anos de vida sacerdotal do Padre Marcello Sebastiano Augello.' },
  Dgq4pImpQ2z: { tema: 'jubileus',
    t: 'A Paróquia Nossa Senhora das Dores, no Fundinho, celebrou os 26 anos de sacerdócio do Padre Clayton. Parabéns, Padre Clayton!',
    tc: 'Na Paróquia Nossa Senhora das Dores, no Fundinho, a comunidade celebrou os 26 anos de sacerdócio do Padre Clayton.' },
};

const porHandle = I.perfis;
const posts = [];
for (const [h, p] of Object.entries(porHandle)) for (const x of p.posts) posts.push({ ...x, handle: h, slug: p.slug });
const naJanela = x => x.criado >= INI && x.criado <= FIM;
const curtidas = c => (c === '' || c == null) ? '' : Number(String(c).replace(/\D/g, '')) || '';

// 1. semana: curados antigos ainda na janela + novos; 2 por paróquia, evento futuro primeiro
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
  antigos[h].posts.push({ id: x.sc, url: url(x.sc, x.tipo), tipo: x.tipo, data: dm(x.criado), iso: x.criado, ev: n.ev,
    curtidas: curtidas(x.curtidas), titulo: n.titulo, resumo: n.resumo, site: n.site, materia: null, pend: n.pend, ressalva: n.ressalva });
  D.eventoItem[x.sc] = n.ev;
}
const ordemN = { rel: 0, loc: 1, no: 2 };
const futuro = p => (p.ev || D.eventoItem[p.id] || '') >= HOJE ? 0 : 1;
const semana = Object.values(antigos).map(s => {
  s.posts.sort((a, b) => futuro(a) - futuro(b) || ordemN[a.site.n] - ordemN[b.site.n] || b.iso.localeCompare(a.iso));
  s.posts = s.posts.slice(0, 2);
  const p = porHandle[s.perfil];
  if (p) { s.seg = segFmt(p.seg) || s.seg; s.lidos = p.posts.filter(naJanela).length; }
  return s;
}).sort((a, b) => Math.min(...a.posts.map(p => ordemN[p.site.n])) - Math.min(...b.posts.map(p => ordemN[p.site.n])) || b.posts[0].iso.localeCompare(a.posts[0].iso));
const curadosIds = new Set(semana.flatMap(s => s.posts.map(p => p.id)));
for (const s of semana) if (s.posts.length > 2) throw new Error('mais de 2 posts: ' + s.perfil);
for (const id of Object.keys(NOVOS)) if (!curadosIds.has(id)) console.log('Aviso: novo fora da semana:', id);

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
  semanaMeta: { janela: [dm(INI) + '/2026', dm(FIM) + '/2026'], gerado: '09/12/2026', perfis: Object.keys(porHandle).length, lidos, curados: curadosIds.size } });

// 3. textos de rádio e temas
D.locucao = D.locucao || {};
Object.entries(LOC).forEach(([id, v]) => { D.locucao[id] = v; });
if (D.temas && D.temas.jubileus) D.temas.jubileus = { nome: 'Aniversários de sacerdócio', abre: 'E tem padre da nossa Diocese celebrando aniversário de sacerdócio:' };

// 4. fonte Instagram
const fIg = D.fontes.find(f => /Instagram das paróquias/.test(f.nome));
if (fIg) { fIg.estado = 'ok'; fIg.nota = 'Lidos em 09/12/2026, às 11h, pela conta do escritório no navegador do Mac do Padre JP: 37 perfis, ' +
  posts.length + ' posts vistos, ' + lidos + ' na janela de 02/12 a 09/12. ' + curadosIds.size + ' posts curados. Stories e vídeos não são lidos.'; }

fs.writeFileSync(ARQ, JSON.stringify(D, null, 1) + '\n');
console.log('semana', semana.length, 'curados', curadosIds.size, 'outros', semanaOutros.length, 'div', semanaDiv.length, 'sem', semanaSem.length, 'lidos', lidos);
