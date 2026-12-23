// Testa Escritório e Boletim com um banco simulado. Uso: NODE_PATH=$(npm root -g) node boletim/testar.cjs [pastaItens]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const T = path.join(__dirname, '..', '.trabalho'), P = process.argv[2] || path.join(T, 'itens');
const stub = (ini, papel) => `window.__db=${JSON.stringify(ini).replace(/</g, '\\u003c')};(()=>{const L=[],D=window.__db,emit=()=>L.forEach(f=>f());const sn=(id,v)=>({id,exists:v!==undefined,data:()=>v,metadata:{fromCache:false}});
const col=c=>({onSnapshot(cb){const f=()=>{const docs=Object.keys(D).filter(k=>k.startsWith(c+'/')).map(k=>sn(k.slice(c.length+1),D[k]));cb({docs,metadata:{fromCache:false}})};L.push(f);setTimeout(f);return()=>{}}});
const doc=p=>({onSnapshot(cb){const f=()=>cb(sn(p.split('/').pop(),D[p]));L.push(f);setTimeout(f);return()=>{}},async set(v){D[p]=JSON.parse(JSON.stringify(v));emit()}});
window.claude={use:async n=>n==='db'?{collection:col,doc}:n==='user'?{isOwner:async()=>${papel === 'dono'},canEdit:async()=>${papel !== 'leitor'},id:async()=>'u-${papel}'}:null}})()`;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FALHA ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const ini = { 'config/leituras': { lista: [{ nome: 'Giro das 7h', total: 12, entraram: 12, naoLidos: 'x' }], fontes: [{ nome: 'Vatican News', ok: true }] } };
  for (const f of fs.readdirSync(P)) { const j = JSON.parse(fs.readFileSync(path.join(P, f))); ini['itens/' + j.id] = j; }
  const total = fs.readdirSync(P).length, b = await chromium.launch(), erros = [];
  const abre = async (arq, d, papel, w = 1000) => { const c = await b.newContext({ viewport: { width: w, height: 1400 } }), p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); await p.route(/^https:/, r => r.abort()); await p.addInitScript(stub(d, papel)); await p.goto('file://' + path.join(__dirname, arq)); await p.waitForTimeout(400); return p; };
  let p = await abre('escritorio.html', ini, 'dono');
  const n = s => p.locator(s).innerText().then(Number), q = s => p.locator(s).count();
  const f0 = await n('#nFila'); ok(f0 === total, 'fila mostra ' + f0 + ' de ' + total); ok(await q('#lFila .c') === f0, 'contador bate com os cartões');
  await p.screenshot({ path: path.join(T, 'esc.png') });
  const t0 = await n('#nTot'); ok(t0 > 10, 'sem decisão, ' + t0 + ' já contam para o Boletim');
  await p.locator('#lFila [data-a=aprova]').first().click(); await p.waitForTimeout(100); ok(await n('#nTot') === t0 && await n('#nFila') === f0 - 1, 'aprovar com um toque manda para a rádio');
  await p.locator('#toast button').click(); await p.waitForTimeout(100); ok(await n('#nTot') === t0 && await n('#nFila') === f0, 'desfazer volta para a fila');
  for (let i = 0; i < 5; i++) { await p.locator('#lFila [data-a=aprova]').first().click(); await p.waitForTimeout(60); }
  ok(await q('#radio .c') === 5, 'cinco aprovadas'); ok(await n('#nMat') + await n('#nGir') === t0, 'matérias + giro = total');
  await p.locator('#lFila [data-a=desc]').first().click(); await p.locator('#lFila [data-a=desc2]').first().click(); await p.waitForTimeout(100); ok(await q('#lFora .c') >= 1, 'descarte vai para Descartadas com motivo');
  await p.locator('#lFila [data-a=ajuste]').first().click(); await p.locator('#lFila [data-nota]').fill('Encurtar'); await p.locator('#lFila [data-a=ajuste2]').click(); await p.waitForTimeout(100); ok((await p.locator('#lFeitas').innerText()).includes('Encurtar'), 'ajuste guarda a nota');
  await p.locator('#radio details[data-d=ed] summary').first().click(); const ta = p.locator('#radio textarea').first(); await ta.fill('Texto editado à mão.'); await p.waitForTimeout(1200); ok(await p.evaluate(() => Object.entries(__db).some(([k, v]) => k.startsWith('decisoes/') && v.texto === 'Texto editado à mão.')), 'texto da rádio salva sozinho'); await p.locator('h1').click(); await p.waitForTimeout(1200);
  const t1 = await n('#nTot'); ok(t1 === t0 - 2, 'descartada e em ajuste saem da conta'); await p.locator('#radio [data-a=oculta]').first().click(); await p.waitForTimeout(100); ok(await n('#nTot') === t1 - 1, 'ocultar tira da contagem'); await p.locator('#radio [data-a=oculta]').first().click();
  await p.fill('#avT', 'Pauta teste'); await p.click('#avB'); await p.waitForTimeout(150); ok(await p.evaluate(() => Object.keys(__db).some(k => k.startsWith('itens/avulsa-'))), 'pauta avulsa entra na fila');
  const d = await p.evaluate(() => __db); const jl = (c, a) => fs.writeFileSync(path.join(T, a), Object.keys(d).filter(k => k.startsWith(c + '/')).map(k => JSON.stringify({ id: k.slice(c.length + 1), data: d[k] })).join('\n'));
  jl('itens', 't-i.jsonl'); jl('decisoes', 't-d.jsonl'); jl('config', 't-c.jsonl');
  console.log(execFileSync('node', [path.join(__dirname, 'sincronizar.js'), ...['t-i.jsonl', 't-d.jsonl', 't-c.jsonl', 't-b.json'].map(x => path.join(T, x))]).toString().trim());
  const bol = JSON.parse(fs.readFileSync(path.join(T, 't-b.json'))); ok(bol.itens.length === t1 && bol.itens.filter(i => i.ok).length === 5, 'boletim leva ' + bol.itens.length + ': 5 aprovadas e o resto sem revisão'); bol.itens = bol.itens.filter(i => i.freq); const N = bol.itens.length;
  p = await abre('escritorio.html', ini, 'dono');
  ok(await q('#lDias .dia') === 7, 'próximos 7 dias aparecem');
  for (const a of ['cal', 'festas', 'clero', 'par', 'arq']) { await p.click(`[data-ca=${a}]`); await p.waitForTimeout(60); const x = await p.locator('#consulta').innerText(); ok(await q('#cLista li') > 5 && !/undefined|NaN|\[object|null/.test(x), 'consulta: ' + a + ' (' + await p.locator('#cQtd').innerText() + ')'); }
  await p.locator('[data-traz]:not([disabled])').first().click(); await p.waitForTimeout(100); ok(await n('#nFila') === f0 + 1, 'trazer do arquivo põe na fila');
  await p.fill('#cBusca', 'imaculada'); await p.waitForTimeout(60); ok(await q('#cLista li') > 3, 'busca acha no arquivo'); ok(!/undefined|NaN|\[object/.test(await p.locator('#dias').innerText()), 'próximos dias sem erro de texto');
  let l = await abre('escritorio.html', ini, 'leitor'); ok(await l.locator('#lFila .c').count() === 0, 'quem não é editor não vê nem decide');
  bol.itens[0].ini = '2020-01-01';
  p = await abre('boletim.html', { 'boletim/atual': bol }, 'dono', 420); await p.click('[data-p=nareal]'); await p.locator('[data-t]').first().click(); await p.locator('[data-t]').first().click(); await p.waitForTimeout(100); ok(await q('.c') === N - 1, 'dono tira do Na Real'); await p.click('[data-p=radar]'); ok(await q('.c') === N - 1, 'e sai também do Radar 101'); await p.locator('#tl summary').click(); await p.locator('[data-tv]').click(); await p.waitForTimeout(100); ok(await q('.c') === N, 'colocar de volta funciona');
  for (const papel of ['editor', 'leitor']) { p = await abre('boletim.html', { 'boletim/atual': bol }, papel, 420); await p.click('[data-p=nareal]'); ok(await q('.c') === N && await q('[data-t]') === 0, papel + ': lê tudo no Na Real e não tem botão de tirar'); ok((await p.locator('#corpo').innerText()).includes('segue para hoje'), papel + ': selo de não lida'); if (papel === 'editor') await p.screenshot({ path: path.join(T, 'bol.png') });
    await p.locator('.lida input').first().click(); await p.waitForTimeout(100); ok(await q('.c') === N - 1, papel + ': marcar tira da lista'); await p.click('[data-p=radar]'); ok(await q('.c') === N, papel + ': no Radar 101 continua esperando'); await p.click('[data-p=nareal]'); await p.locator('#jl summary').click(); await p.locator('[data-u]').click(); await p.waitForTimeout(100); ok(await q('.c') === N, papel + ': desmarcar traz de volta');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), papel + ': cabe no celular'); }
  p = await abre('escritorio.html', ini, 'editor', 390); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'escritório cabe no celular'); await p.screenshot({ path: path.join(T, 'esc-m.png') });
  ok(!erros.length, 'sem erro na página ' + erros.join(' | ')); await b.close();
})();
