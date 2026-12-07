#!/usr/bin/env node
// Testes do index.html com Playwright (Chromium).
//
// Uso:
//   node ferramentas/testar.cjs abas  [index.html] [AAAA-MM-DD]  -> João e Gaby, todas as abas, sem erros
//   node ferramentas/testar.cjs sync  [index.html]               -> duas sessões contra um GitHub SIMULADO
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
const RE_RADIO = /r[áa]dio|na real|locu[çc][ãa]o|teleprompter/i;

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
    const { pg, erros } = await abrir(ctx, quem);
    const { vistas, textos } = await todasAbas(pg);
    ok(vistas.size >= 16, `${quem}: ${vistas.size} abas abertas (${[...vistas].join(', ')})`);
    const ruins = textos.filter(([, t]) => RE_RUIM.test(t)).map(([s, t]) => s + ': "' + t.match(new RegExp('.{0,40}(' + RE_RUIM.source + ').{0,40}'))[0].replace(/\s+/g, ' ') + '"');
    ok(!ruins.length, `${quem}: sem undefined, NaN ou [object` + (ruins.length ? ' -> ' + ruins.join(' | ') : ''));
    const radio = textos.flatMap(([s, t]) => (t.match(new RegExp('.{0,30}(' + RE_RADIO.source + ').{0,30}', 'gi')) || []).filter(x => !/R[áa]dio Am[ée]rica/i.test(x)).map(x => s + ': ' + x.replace(/\s+/g, ' ')));
    ok(!radio.length, `${quem}: sem texto de rádio` + (radio.length ? ' -> ' + [...new Set(radio)].slice(0, 5).join(' | ') : ''));
    // Para aprovar: cada rascunho listado abre
    await pg.click('#menu [role=tab][data-aba="home"]').catch(() => {});
    const aprov = await pg.$('#menu [data-aba="aprov"]');
    if (aprov) await aprov.click();
    await pg.waitForTimeout(100);
    const ids = await pg.$$eval('[data-acao="ler"]', l => [...new Set(l.map(b => b.dataset.id))]);
    let abriu = 0;
    for (const id of ids) {
      await pg.click(`[data-acao="ler"][data-id="${id}"]`);
      await pg.waitForTimeout(60);
      const t = await pg.evaluate(() => document.body.innerText);
      if (!RE_RUIM.test(t) && (await pg.$('[data-acao="voltar"]'))) abriu++;
      await pg.click('[data-acao="voltar"]').catch(() => {});
      await pg.waitForTimeout(40);
    }
    ok(ids.length > 0 && abriu === ids.length, `${quem}: Para aprovar lista ${ids.length} rascunhos e ${abriu} abrem sem erro (${ids.join(' ')})`);
    ok(!erros.length, `${quem}: zero erro de console` + (erros.length ? ' -> ' + erros.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await browser.close();
}

// ---------- GitHub simulado ----------
function githubSimulado() {
  const ramos = { main: { 'README.md': 'oi' } }, shas = {};
  let n = 0;
  const sha = () => 'sha' + (++n);
  const log = [];
  async function rota(route) {
    const req = route.request(), u = new URL(req.url()), m = req.method();
    const p = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '');
    const auth = req.headers()['authorization'] || '';
    log.push(m + ' ' + p + u.search);
    const resp = (status, body, headers = {}) => route.fulfill({ status, contentType: 'application/json', headers: Object.assign({ 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag' }, headers), body: body === undefined ? '' : JSON.stringify(body) });
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,PUT,POST', 'access-control-expose-headers': 'ETag' } });
    if (!/^Bearer tok_(joao|gaby)_[a-z0-9]{20,}$/.test(auth)) return resp(401, { message: 'Bad credentials' });
    if (p === '' && m === 'GET') return resp(200, { default_branch: 'main' });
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
  return { rota, ramos, log };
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
  await J.pg.click('#menu [data-aba="aprov"]').catch(async () => { await J.pg.click('#menu [role=tab][data-aba="home"]'); await J.pg.click('#menu [data-aba="aprov"]'); });
  const id = await J.pg.$eval('[data-acao="ler"]', b => b.dataset.id);
  await J.pg.click(`[data-acao="ler"][data-id="${id}"]`);
  await J.pg.click('[data-acao="dec"][data-v="aprovado"]');
  await J.pg.waitForTimeout(3000);
  const ej = gh.ramos.dados && gh.ramos.dados['estado-joao.json'] && JSON.parse(gh.ramos.dados['estado-joao.json']);
  ok(ej && ej.ent && ej.ent['dec:' + id] && ej.ent['dec:' + id].v.s === 'aprovado', `João aprovou ${id} e estado-joao.json gravou`);
  const G = await sessao('Gaby', 'gaby');
  await G.pg.waitForTimeout(3500);
  const decG = await G.pg.evaluate(k => JSON.parse(localStorage.getItem('esc-dec-v1') || '{}')[k], id);
  ok(decG && decG.s === 'aprovado', `Gaby recebeu a aprovação de ${id}`);
  // Gaby desfaz para "ajuste"; João deve receber em até ~2 s
  await G.pg.click('#menu [data-aba="aprov"]').catch(async () => { await G.pg.click('#menu [role=tab][data-aba="home"]'); await G.pg.click('#menu [data-aba="aprov"]'); });
  await G.pg.click(`[data-acao="ler"][data-id="${id}"]`);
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

(async () => {
  if (modo === 'sync') await testeSync(); else await testeAbas();
  console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo passou.');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
