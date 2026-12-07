// Uso: node varredura-instagram.cjs perfis.json saida.json [limite=12] [workers=2] [tempoSeg=270]
// Le perfis publicos do Instagram sem login. Grava a saida a cada perfil e retoma de onde parou.
const { chromium } = require('playwright');
const fs = require('fs');
const [,, perfisArq, saidaArq, limite = '12', workers = '2', tempo = '270'] = process.argv;
const perfis = JSON.parse(fs.readFileSync(perfisArq, 'utf8'));
const saida = fs.existsSync(saidaArq) ? JSON.parse(fs.readFileSync(saidaArq, 'utf8')) : {};
const fim = Date.now() + Number(tempo) * 1000;
const ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function dataDoShortcode(sc) {
  let n = 0n;
  for (const ch of sc) n = n * 64n + BigInt(ALF.indexOf(ch));
  const ms = Number((n >> 23n) + 1314220021721n) - 3 * 3600e3;
  return new Date(ms).toISOString().slice(0, 10);
}
const meta = (html, prop) => { const m = html.match(new RegExp('<meta[^>]+(?:property|name)="' + prop + '"[^>]+content="([^"]*)"', 'i')); return m ? m[1].replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))) : ''; };

async function lerPerfil(ctx, p) {
  const pg = await ctx.newPage();
  try {
    await pg.goto('https://www.instagram.com/' + p.handle + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await pg.waitForTimeout(2500);
    const html = await pg.content();
    const seg = (meta(html, 'og:description').match(/^([\d.,KMkm]+)\s+(?:Followers|Seguidores)/i) || [])[1] || '';
    const links = await pg.evaluate(() => [...new Set([...document.querySelectorAll('a[href*="/p/"],a[href*="/reel/"]')].map(a => a.getAttribute('href')))]);
    const itens = links.map(h => { const m = h.match(/\/(p|reel)\/([^/?]+)/); return m ? { tipo: m[1] === 'reel' ? 'Reel' : 'Post', sc: m[2] } : null; }).filter(Boolean).slice(0, Number(limite));
    const posts = [];
    for (const it of itens) {
      const pp = await ctx.newPage();
      try {
        await pp.goto('https://www.instagram.com/' + (it.tipo === 'Reel' ? 'reel' : 'p') + '/' + it.sc + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
        await pp.waitForTimeout(1200);
        const h2 = await pp.content();
        const desc = meta(h2, 'og:description');
        const cur = (desc.match(/^([\d.,]+)\s+(?:likes?|curtidas?)/i) || [])[1] || '';
        const leg = (desc.match(/:\s*"([\s\S]*)"\.?\s*$/) || [])[1] || '';
        const dt = (h2.match(/<time[^>]+datetime="([^"]+)"/) || [])[1] || '';
        posts.push({ sc: it.sc, tipo: it.tipo, criado: dataDoShortcode(it.sc), exibido: dt ? dt.slice(0, 10) : '', curtidas: cur.replace(/\D/g, ''), legenda: leg || desc, titulo: meta(h2, 'og:title') });
      } catch (e) { posts.push({ sc: it.sc, tipo: it.tipo, criado: dataDoShortcode(it.sc), exibido: '', curtidas: '', legenda: '', titulo: '', erro: String(e.message).slice(0, 80) }); }
      await pp.close();
    }
    return { slug: p.slug, handle: p.handle, seg, posts };
  } finally { await pg.close(); }
}

(async () => {
  const fila = perfis.filter(p => !saida[p.handle]);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ locale: 'pt-BR', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' });
  const trabalhar = async () => {
    while (fila.length && Date.now() < fim) {
      const p = fila.shift();
      try { saida[p.handle] = await lerPerfil(ctx, p); fs.writeFileSync(saidaArq, JSON.stringify(saida)); console.log('ok', p.handle, saida[p.handle].posts.length); }
      catch (e) { console.log('falhou', p.handle, String(e.message).slice(0, 80)); }
    }
  };
  await Promise.all(Array.from({ length: Number(workers) }, trabalhar));
  await browser.close();
  console.log('feitos', Object.keys(saida).length, 'de', perfis.length);
})();
