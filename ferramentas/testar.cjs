#!/usr/bin/env node
// Testes do index.html com Playwright (Chromium).
//
// Uso:
//   node ferramentas/testar.cjs abas  [index.html] [AAAA-MM-DD]  -> João e Gaby, todas as abas, sem erros
//   node ferramentas/testar.cjs sync  [index.html]               -> duas sessões contra um GitHub SIMULADO
//   node ferramentas/testar.cjs coleta [index.html]              -> aba Novidades (última coleta) contra o GitHub SIMULADO
//
// O teste "sync" não fala com o GitHub de verdade. Ele intercepta api.github.com e responde de memória,
// imitando o comportamento da API de conteúdos (sha, 409/422, ramo inexistente, ETag/304).
// Serve para pegar regressão no código da página. O teste real é feito pelas pessoas na aba Conexão.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , modo = 'abas', arq = 'index.html', hoje = ''] = process.argv;
const URL_BASE = 'file://' + path.resolve(arq);
const RE_RUIM = /\bundefined\b|\bNaN\b|\[object /;
const RE_RADIO = /teleprompter|roteiro do programa|radar de m[úu]sicas|playlist/i; // avisos na rádio voltaram em 07/12/2026 (pedido do Padre JP)

let falhas = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok    ' : 'FALHA ') + msg); if (!cond) falhas++; };

async function abrir(ctx, quem, extra = '') {
  const pg = await ctx.newPage();
  const erros = [];
  pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  await pg.goto(URL_BASE + '?' + (hoje ? 'hoje=' + hoje + '&' : '') + extra);
  await pg.click(`[data-acao="quem"][data-v="${quem}"]`);
  await pg.waitForTimeout(200);
  return { pg, erros };
}

async function todasAbas(pg) {
  const vistas = new Set(), textos = [];
  const grupos = await pg.$$eval('#menu [role=tab][data-aba]', l => l.map(b => b.dataset.aba));
  for (const g of grupos) {
    await pg.click(`#menu [role=tab][data-aba="${g}"]`);
    await pg.waitForTimeout(80);
    const subs = await pg.$$eval('#menu [data-aba]', l => [...new Set(l.map(b => b.dataset.aba))]);
    for (const s of subs) {
      if (vistas.has(s)) continue;
      const b = await pg.$(`#menu [data-aba="${s}"]`);
      if (!b) continue;
      await b.click();
      await pg.waitForTimeout(80);
      await pg.$$eval('details', l => l.forEach(d => { d.open = true; }));
      vistas.add(s);
      textos.push([s, await pg.evaluate(() => document.body.innerText)]);
    }
  }
  return { vistas, textos };
}

async function testeAbas() {
  const browser = await chromium.launch();
  for (const quem of ['João', 'Gaby']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    // a aba Novidades lê a coleta no GitHub; aqui o teste responde "ainda não há coleta"
    await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' }));
    const { pg, erros: errosTodos } = await abrir(ctx, quem);
    const erros = errosTodos;
    const { vistas, textos } = await todasAbas(pg);
    ok(vistas.size >= 7, `${quem}: ${vistas.size} abas abertas (${[...vistas].join(', ')})`);
    const ruins = textos.filter(([, t]) => RE_RUIM.test(t)).map(([s, t]) => s + ': "' + t.match(new RegExp('.{0,40}(' + RE_RUIM.source + ').{0,40}'))[0].replace(/\s+/g, ' ') + '"');
    ok(!ruins.length, `${quem}: sem undefined, NaN ou [object` + (ruins.length ? ' -> ' + ruins.join(' | ') : ''));
    const radio = textos.flatMap(([s, t]) => (t.match(new RegExp('.{0,30}(' + RE_RADIO.source + ').{0,30}', 'gi')) || []).filter(x => !/R[áa]dio Am[ée]rica/i.test(x)).map(x => s + ': ' + x.replace(/\s+/g, ' ')));
    ok(!radio.length, `${quem}: sem texto de rádio` + (radio.length ? ' -> ' + [...new Set(radio)].slice(0, 5).join(' | ') : ''));
    // Para aprovar: cada rascunho listado abre
    await pg.click('#menu [role=tab][data-aba="home"]').catch(() => {});
    await pg.click('[data-acao="fs"][data-v="todos"]').catch(() => {});
    await pg.waitForTimeout(100);
    const ids = await pg.$$eval('[data-acao="ver-rascunho"]', l => [...new Set(l.map(b => b.dataset.id))]);
    let abriu = 0;
    for (const id of ids) {
      await pg.$$eval('details.esc-arq', l => l.forEach(d => d.open = true));
      await pg.click(`[data-acao="ver-rascunho"][data-id="${id}"]`);
      await pg.waitForTimeout(60);
      const t = await pg.evaluate(() => document.body.innerText);
      if (!RE_RUIM.test(t) && (await pg.$('[data-acao="voltar"]'))) abriu++;
      await pg.click('[data-acao="voltar"]').catch(() => {});
      await pg.waitForTimeout(40);
    }
    ok(ids.length > 0 && abriu === ids.length, `${quem}: a Início lista ${ids.length} rascunhos e ${abriu} abrem sem erro (${ids.join(' ')})`);
    const errs = erros.filter(e => !/status of 404/.test(e));
    ok(!errs.length, `${quem}: zero erro de console (404 da coleta ainda inexistente é esperado)` + (errs.length ? ' -> ' + errs.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
}

// ---------- GitHub simulado ----------
const COLETA_TESTE = inp => ({ gerado: new Date().toISOString(), pedidoPor: inp.quem, janelaDias: 7,
  fontes: [{ nome: 'Vatican News (português)', estado: 'ok', n: 2 }, { nome: 'CNBB Regional Leste 2', estado: 'falha', n: 0, erro: 'HTTP 404' }],
  noticias: [{ fonte: 'Vatican News (português)', titulo: 'Notícia nova de teste', url: 'https://exemplo.va/nova', iso: '2026-12-06' },
    { fonte: 'Vatican News (português)', titulo: 'Já conhecida', url: 'https://www.vaticannews.va/pt/papa/news/2026-12/papa-leao-xiv-audiencia-concerto-pobres-musica-necessitados.html', iso: '2026-12-05' }],
  instagram: inp.instagram === 'nao' ? { estado: 'nao_rodou' } : { estado: 'ok', perfisLidos: 30, perfisTentados: 37, posts: [{ perfil: 'paroquiateste', tipo: 'Post', criado: '2026-12-06', url: 'https://www.instagram.com/p/TESTE1/', curtidas: '12', legenda: 'Novena de Natal. Informações (34) 99999-1234' }] } });
function githubSimulado() {
  const ramos = { main: { 'README.md': 'oi' } }, shas = {};
  let n = 0;
  const sha = () => 'sha' + (++n);
  const log = [];
  const runs = [];
  async function rota(route) {
    const req = route.request(), u = new URL(req.url()), m = req.method();
    const p = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '');
    const auth = req.headers()['authorization'] || '';
    log.push(m + ' ' + p + u.search);
    const resp = (status, body, headers = {}) => route.fulfill({ status, contentType: 'application/json', headers: Object.assign({ 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag' }, headers), body: body === undefined ? '' : JSON.stringify(body) });
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,PUT,POST', 'access-control-expose-headers': 'ETag' } });
    if (!/^Bearer tok_(joao|gaby)_[a-z0-9]{20,}$/.test(auth)) return resp(401, { message: 'Bad credentials' });
    if (p === '' && m === 'GET') return resp(200, { default_branch: 'main' });
    if (p === '/actions/workflows/atualizar.yml/dispatches' && m === 'POST') {
      const corpo = JSON.parse(req.postData());
      runs.unshift({ id: runs.length + 1, status: 'queued', conclusion: null, created_at: new Date().toISOString(), html_url: 'https://github.com/teste/run', polls: 0, inputs: corpo.inputs });
      return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    }
    if (p.startsWith('/actions/workflows/atualizar.yml/runs') && m === 'GET') {
      const r = runs[0];
      if (r && r.status !== 'completed' && ++r.polls >= 2) {
        r.status = 'completed'; r.conclusion = 'success';
        if (!ramos.dados) ramos.dados = {};
        ramos.dados['coleta/ultima.json'] = JSON.stringify(COLETA_TESTE(r.inputs));
        shas['dados/coleta/ultima.json'] = sha();
      } else if (r && r.status === 'queued') r.status = 'in_progress';
      return resp(200, { workflow_runs: r ? [r] : [] });
    }
    let mm;
    if ((mm = p.match(/^\/branches\/(.+)$/))) return ramos[mm[1]] ? resp(200, { name: mm[1] }) : resp(404, { message: 'Branch not found' });
    if ((mm = p.match(/^\/git\/ref\/heads\/(.+)$/))) return ramos[mm[1]] ? resp(200, { object: { sha: 'c1' } }) : resp(404, {});
    if (p === '/git/refs' && m === 'POST') { const b = JSON.parse(req.postData()).ref.replace('refs/heads/', ''); if (ramos[b]) return resp(422, { message: 'Reference already exists' }); ramos[b] = {}; return resp(201, {}); }
    if ((mm = p.match(/^\/contents\/(.+)$/))) {
      const nome = mm[1];
      if (m === 'GET') {
        const b = u.searchParams.get('ref') || 'main';
        if (!ramos[b]) return resp(404, { message: 'No commit found for the ref ' + b });
        if (!(nome in ramos[b])) return resp(404, { message: 'Not Found' });
        const s = shas[b + '/' + nome], et = '"' + s + '"';
        if (req.headers()['if-none-match'] === et) return route.fulfill({ status: 304, headers: { 'access-control-allow-origin': '*', etag: et } });
        return resp(200, { sha: s, content: Buffer.from(ramos[b][nome]).toString('base64') }, { etag: et });
      }
      if (m === 'PUT') {
        const c = JSON.parse(req.postData()), b = c.branch || 'main';
        if (!ramos[b]) return resp(404, { message: 'Branch ' + b + ' not found' });
        const atual = shas[b + '/' + nome];
        if (atual && c.sha !== atual) return resp(409, { message: 'is at ' + atual + ' but expected ' + c.sha });
        if (!atual && c.sha) return resp(422, { message: 'sha wasn\'t supplied' });
        if (atual && !c.sha) return resp(422, { message: '"sha" wasn\'t supplied.' });
        ramos[b][nome] = Buffer.from(c.content, 'base64').toString('utf8');
        shas[b + '/' + nome] = sha();
        return resp(atual ? 200 : 201, { content: { sha: shas[b + '/' + nome] } });
      }
    }
    return resp(404, { message: 'rota não simulada: ' + m + ' ' + p });
  }
  return { rota, ramos, log, runs };
}

async function testeSync() {
  const gh = githubSimulado();
  const browser = await chromium.launch();
  const sessao = async (quem, slug) => {
    const ctx = await browser.newContext();
    await ctx.route('https://api.github.com/**', gh.rota);
    await ctx.addInitScript(([s]) => {
      if (!localStorage.getItem('esc-sync-v1')) localStorage.setItem('esc-sync-v1', JSON.stringify({ repo: 'teste/escritorio', token: 'tok_' + s + '_abcdefghijklmnopqrstu', ramo: 'dados' }));
    }, [slug]);
    const r = await abrir(ctx, quem, 'sincseg=2');
    return Object.assign(r, { ctx });
  };
  const J = await sessao('João', 'joao');
  await J.pg.waitForTimeout(2500);
  ok(!!gh.ramos.dados, 'O ramo dados foi criado pela página');
  // João aprova o primeiro rascunho
  const id = await J.pg.$eval('[data-acao="ver-rascunho"]', b => b.dataset.id);
  await J.pg.click(`[data-acao="ver-rascunho"][data-id="${id}"]`);
  await J.pg.click('[data-acao="dec"][data-v="aprovado"]');
  await J.pg.waitForTimeout(3000);
  const ej = gh.ramos.dados && gh.ramos.dados['estado-joao.json'] && JSON.parse(gh.ramos.dados['estado-joao.json']);
  ok(ej && ej.ent && ej.ent['dec:' + id] && ej.ent['dec:' + id].v.s === 'aprovado', `João aprovou ${id} e estado-joao.json gravou`);
  const G = await sessao('Gaby', 'gaby');
  await G.pg.waitForTimeout(3500);
  const decG = await G.pg.evaluate(k => JSON.parse(localStorage.getItem('esc-dec-v1') || '{}')[k], id);
  ok(decG && decG.s === 'aprovado', `Gaby recebeu a aprovação de ${id}`);
  // Gaby desfaz para "ajuste"; João deve receber em até ~2 s
  await G.pg.click('#menu [data-aba="home"]');
  await G.pg.click('[data-acao="fs"][data-v="todos"]').catch(() => {});
  await G.pg.click(`[data-acao="ver-rascunho"][data-id="${id}"]`);
  await G.pg.click('[data-acao="dec"][data-v="descartado"]');
  await G.pg.waitForTimeout(6000);
  const decJ = await J.pg.evaluate(k => JSON.parse(localStorage.getItem('esc-dec-v1') || '{}')[k], id);
  ok(decJ && decJ.s === 'descartado', `João recebeu a mudança da Gaby (${decJ && decJ.s})`);
  const eg = gh.ramos.dados['estado-gaby.json'] && JSON.parse(gh.ramos.dados['estado-gaby.json']);
  ok(eg && eg.quem === 'Gaby' && eg.ent['dec:' + id].por === 'Gaby', 'estado-gaby.json traz quem e por');
  const vazou = JSON.stringify(gh.ramos).includes('tok_');
  ok(!vazou, 'O token não foi gravado no repositório');
  // 404 de arquivo que ainda não existe no ramo é esperado: o navegador registra, a página trata.
  const errs = J.erros.concat(G.erros).filter(e => !/status of 404/.test(e));
  ok(!errs.length, 'Zero erro de script nas duas sessões (404 de arquivo ainda inexistente é esperado)' + (errs.length ? ' -> ' + errs.slice(0, 3).join(' | ') : ''));
  fs.writeFileSync(path.join(require('os').tmpdir(), 'sync-log.txt'), gh.log.join('\n'));
  await browser.close();
}

async function testeColeta() {
  const gh = githubSimulado();
  gh.ramos.dados = { 'coleta/ultima.json': JSON.stringify(COLETA_TESTE({ quem: '', instagram: 'sim' })) };
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.route('https://api.github.com/**', gh.rota);
  await ctx.addInitScript(() => { if (!localStorage.getItem('esc-sync-v1')) localStorage.setItem('esc-sync-v1', JSON.stringify({ repo: 'teste/escritorio', token: 'tok_joao_abcdefghijklmnopqrstu', ramo: 'dados' })); });
  const { pg, erros } = await abrir(ctx, 'João', 'sincseg=2');
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { location.hash = '#coleta'; location.reload(); });
  await pg.waitForTimeout(1500);
  await pg.waitForFunction(() => document.body.innerText.includes('Notícia nova de teste'), null, { timeout: 15000 }).catch(() => {});
  if (process.env.FOTO) await pg.screenshot({ path: process.env.FOTO, fullPage: true });
  const txt = await pg.evaluate(() => document.body.innerText);
  ok(!(await pg.$('[data-acao="col-atualizar"], [data-acao="col-ir"]')), 'Não há mais botão Atualizar: a atualização é diária e automática');
  ok(txt.includes('roda sozinha todo dia'), 'A aba Novidades explica a atualização diária');
  ok(txt.includes('Notícia nova de teste'), 'A notícia nova da coleta aparece na aba Novidades');
  ok(!txt.includes('Já conhecida'), 'A notícia que já está no escritório não aparece de novo');
  ok(/CNBB Regional Leste 2[\s\S]{0,40}falhou/.test(txt), 'A fonte que falhou aparece como falha');
  ok(txt.includes('@paroquiateste') && txt.includes('[telefone omitido]') && !txt.includes('99999-1234'), 'O post do Instagram aparece, sem o telefone da legenda');
  ok(/Última coleta: .*automática/.test(txt), 'A situação mostra a data da coleta automática');
  // leitura do Instagram feita no navegador do app e gravada pela própria página
  const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const res = await pg.evaluate(d => window.escGravarColetaIG(d), { dia: hoje, perfis: { paroquiax: { slug: 'x', handle: 'paroquiax', seg: '1', posts: [{ sc: 'TESTEnavegador1', tipo: 'Post', criado: hoje, legenda: 'Teste via navegador' }] } } });
  ok(res && res.ok && gh.ramos.dados['coleta/instagram.json'] && !gh.ramos.dados['coleta/instagram.json'].includes('tok_'), 'A página grava coleta/instagram.json no ramo dados, sem o token');
  await pg.click('[data-acao="col-ler"]');
  await pg.waitForFunction(() => document.body.innerText.includes('Teste via navegador'), null, { timeout: 8000 }).catch(() => {});
  const txt2 = await pg.evaluate(() => document.body.innerText);
  ok(txt2.includes('Teste via navegador') && txt2.includes('pela conta do escritório'), 'A aba Novidades mostra a leitura do Instagram feita pelo navegador');
  const errs = erros.filter(e => !/status of 404/.test(e));
  ok(!errs.length, 'Zero erro de script' + (errs.length ? ' -> ' + errs.slice(0, 3).join(' | ') : ''));
  await browser.close();
}

(async () => {
  if (modo === 'sync') await testeSync(); else if (modo === 'coleta') await testeColeta(); else await testeAbas();
  console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo passou.');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
