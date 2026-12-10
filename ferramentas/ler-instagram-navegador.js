// Leitura do Instagram pelo navegador do app do Claude no Mac do Padre JP (conta @opadrejoao, logada).
// Uso (tarefa diária, no Mac do Padre JP, com o app do Claude aberto):
//   1. cole este arquivo inteiro no browser_repl uma vez; ele define tudo e já roda a primeira rodada;
//   2. chame `await rodada();` de novo até aparecer "FIM" (cada rodada trabalha ~38 s);
//   3. chame `await gravar();`: grava a leitura na tabela coleta_instagram do Supabase do Padre JP.
// Se o navegador fechar no meio, chame `await reabrir();` e depois `await rodada();`.
// Regras: só lê. A única ação na conta é seguir no máximo SEGUIR_POR_DIA paróquias novas por dia
// (pedido do Padre JP em 07/12/2026: 3 por dia, para não ter problema com o Instagram).
// Nunca curte, comenta, envia mensagem ou deixa de seguir.
// O resultado não passa pela conversa: vai do navegador direto para o Supabase.
var PERFIS = [["nossa-senhora-das-gracas","paroquiansragracasipanema"],["nossa-senhora-da-abadia-3","abadiadopatrimonio"],["nossa-senhora-do-carmo","padroeiradeuberlandia"],["nossa-senhora-de-guadalupe","amigosdaguadalupe"],["bom-jesus","paroquiabomjesusuberlandia"],["jesus-bom-pastor","capelaniajesusbompastor"],["cristo-rei","paroquiadecristoreiuberlandia"],["imaculada-conceicao-e-sao-gaspar-bertoni","imaculada.saogasparbertoni"],["nossa-senhora-das-dores","paroquiansdasdoresudi"],["nossa-senhora-da-abadia-2","paroquianossasenhoradaabadia"],["nossa-senhora-das-gracas-da-medalha-milagrosa","medalhamilagrosaudi"],["nossa-senhora-de-fatima","paroquiadefatima.udi"],["nossa-senhora-do-caminho","paroquianscaminho"],["sagrada-familia","sagradafamiliaudi"],["nossa-senhora-mae-dos-homens","paroquiasenhoramaedoshomens"],["santanna","paroquiasantanaindi"],["santa-edwiges","paroquiasantaedwigesuberlandia"],["santa-monica","paroquiasantamonicaudi"],["santa-isabel-de-portugal","paroquiasantaisabeludia"],["santa-rita-de-cassia","paroquiasantaritadecassiaudi"],["santa-rosa-de-lima","santarosaudi"],["santo-antonio","santoantonioudi"],["sao-cristovao","saocristovaoudi"],["sao-francisco-de-assis","paroquiasaofrancisco.udi"],["sao-francisco-de-assis-e-santa-clara","paroquiasfranciscoestaclara"],["sao-geraldo-magela","paroquiasaogeraldoudi"],["sao-joao-batista","psjb.udi"],["sao-francisco-das-chagas","psaofranciscomam"],["sao-mateus","paroquiasaomateusuberlandia"],["sao-jose","psaojoseudia"],["sao-pedro","paroquiasaopedroudi"],["sao-sebastiao","paroquiasaosebastiaoudia"],["senhor-bom-jesus-da-cana-verde","senhorbomjesusmatriz"],["sao-vicente-de-paulo","psvicentedepaulo"],["nossa-senhora-aparecida-2","santuarioaparecida_udi"],["nossa-senhora-da-abadia","santuarioabadiaudia"],["sao-judas-tadeu","saojudasudi"]];
var SEGUIR_POR_DIA = 3, DIAS = 7, LIMITE_POSTS = 10;
var ESCRITORIO = 'https://comunicacao-diocese-uberlandia.github.io/ESCRITORIO/';
var hojeBR = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
if (typeof IG === 'undefined' || IG.dia !== hojeBR()) var IG = { dia: hojeBR(), i: 0, saida: {}, seguiu: [], erros: [], logado: null };
var ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
var dataSc = sc => { let n = 0n; for (const ch of sc) n = n * 64n + BigInt(ALF.indexOf(ch)); return new Date(Number((n >> 23n) + 1314220021721n) - 3 * 3600e3).toISOString().slice(0, 10); };
var limite = new Date(Date.now() - 3 * 3600e3 - DIAS * 864e5).toISOString().slice(0, 10);
var tg, pg;
async function reabrir() {
  const t = (await browser.tabs.list()).find(x => /instagram\.com/.test(x.url));
  tg = t ? await browser.tabs.switch(t.id) : await browser.tabs.create('https://www.instagram.com/');
  pg = tg.page;
  if (IG.logado === null) IG.logado = !(await pg.locator('a[href*="/accounts/login"]').count());
}
async function abrirPerfil(handle) {
  await pg.goto('https://www.instagram.com/' + handle + '/');
  await pg.locator('a[href*="/p/"], a[href*="/reel/"]').first().waitFor({ timeout: 8000 }).catch(() => {});
  await pg.getByText(/^(Seguir|Seguindo)$/).first().waitFor({ timeout: 3000 }).catch(() => {});
}
async function rodada() {
  if (!pg) await reabrir();
  const fim = Date.now() + 38000;
  while (IG.i < PERFIS.length && Date.now() < fim) {
    const [slug, handle] = PERFIS[IG.i];
    const reg = IG.saida[handle] || { slug, handle, seg: '', posts: [] };
    try {
      if (!reg.lido) {
        await abrirPerfil(handle);
        const desc = await pg.locator('meta[property="og:description"]').getAttribute('content').catch(() => '');
        reg.seg = ((desc || '').match(/^([\d.,KMkm]+)\s+(?:Followers|seguidores)/i) || [])[1] || '';
        const hrefs = await pg.evaluate(() => [...new Set([...document.querySelectorAll('a[href*="/p/"],a[href*="/reel/"]')].map(a => a.getAttribute('href')))]);
        reg.fila = hrefs.map(h => { const m = h.match(/\/(p|reel)\/([^/?]+)/); return m ? { tipo: m[1] === 'reel' ? 'Reel' : 'Post', sc: m[2] } : null; }).filter(Boolean).slice(0, LIMITE_POSTS).map(x => Object.assign(x, { criado: dataSc(x.sc) }));
        const est = await pg.evaluate(() => { const b = [...document.querySelectorAll('button,div[role=button]')].map(x => x.textContent.trim()); return { seguindo: b.includes('Seguindo'), seguir: b.includes('Seguir') }; });
        reg.segue = est.seguindo;
        // segue no máximo SEGUIR_POR_DIA por dia; o botão certo é o do cabeçalho, junto de "Enviar mensagem"
        if (IG.logado && IG.seguiu.length < SEGUIR_POR_DIA && !est.seguindo && est.seguir) {
          const clicou = await pg.evaluate(() => {
            const msg = [...document.querySelectorAll('button,div[role=button]')].find(b => b.textContent.trim() === 'Enviar mensagem');
            let box = msg && msg.parentElement;
            for (let k = 0; box && k < 4; k++, box = box.parentElement) { const s = [...box.querySelectorAll('button,div[role=button]')].find(b => b.textContent.trim() === 'Seguir'); if (s) { s.click(); return true; } }
            return false;
          });
          if (clicou) { IG.seguiu.push(handle); reg.segue = true; await pg.waitForTimeout(1000); }
        }
        reg.lido = true; IG.saida[handle] = reg;
        if (Date.now() > fim) break;
      }
      while (reg.fila.length && Date.now() < fim) {
        const it = reg.fila.shift();
        if (it.criado < limite) { reg.posts.push({ sc: it.sc, tipo: it.tipo, criado: it.criado, exibido: '', curtidas: '', legenda: '' }); continue; }
        await pg.goto('https://www.instagram.com/' + (it.tipo === 'Reel' ? 'reel' : 'p') + '/' + it.sc + '/');
        await pg.locator('meta[property="og:description"]').waitFor({ state: 'attached', timeout: 5000 }).catch(() => {});
        const d = await pg.locator('meta[property="og:description"]').getAttribute('content').catch(() => '') || '';
        const exib = await pg.evaluate(() => { const t = document.querySelector('time[datetime]'); return t ? t.getAttribute('datetime') : ''; });
        reg.posts.push({ sc: it.sc, tipo: it.tipo, criado: it.criado, exibido: (exib || '').slice(0, 10),
          curtidas: ((d.match(/^([\d.,]+)\s+(?:likes?|curtidas?)/i) || [])[1] || '').replace(/\D/g, ''),
          legenda: ((d.match(/:\s*"([\s\S]*)"\.?\s*$/) || [])[1] || '').slice(0, 600) });
      }
      if (!reg.fila.length) { delete reg.fila; IG.i++; }
    } catch (e) {
      const m = String(e.message || e);
      if (/isn't open|não está aberto|closed/i.test(m)) { pg = null; console.log('O navegador fechou. Chame await reabrir(); e depois await rodada();'); return; }
      IG.erros.push(handle + ': ' + m.slice(0, 80)); delete reg.fila; reg.lido = true; IG.saida[handle] = reg; IG.i++;
    }
  }
  console.log('perfis', IG.i, 'de', PERFIS.length, '| logado:', IG.logado, '| seguiu hoje:', IG.seguiu.join(', ') || 'nenhum', '| erros:', IG.erros.length);
  if (IG.i >= PERFIS.length) {
    const jan = Object.values(IG.saida).reduce((a, r) => a + r.posts.filter(p => p.criado >= limite).length, 0);
    console.log('FIM | posts na janela:', jan);
  }
}
async function gravar() {
  // Grava a leitura no Supabase do Padre JP (tabela coleta_instagram, autorizada em 07/12/2026).
  // A chave é a pública (publishable): só insere e lê essa tabela. O robô "Trazer leitura do Instagram"
  // do GitHub leva a leitura para coleta/instagram.json no ramo dados às 9h38.
  const perfis = {}; Object.values(IG.saida).forEach(r => { perfis[r.handle] = { slug: r.slug, handle: r.handle, seg: r.seg, posts: r.posts }; });
  const dado = { dia: IG.dia, conta: 'opadrejoao', seguiu: IG.seguiu, erros: IG.erros, perfis };
  const te = await browser.tabs.create(ESCRITORIO);
  const r = await te.page.evaluate(async d => {
    const resp = await fetch('https://lyfhgpqerxokunkqhpoh.supabase.co/rest/v1/coleta_instagram', { method: 'POST',
      headers: { apikey: 'sb_publishable_zZkFJ_oi2pW_EurPDne8tQ_CBx4DXYJ', 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ dia: d.dia, dado: d }) });
    return { ok: resp.status === 201, status: resp.status };
  }, dado);
  console.log('gravação:', JSON.stringify(r));
  await te.close();
}
await rodada();
