#!/usr/bin/env node
// Coleta do botão Atualizar. Roda no GitHub Actions (ou em qualquer computador com Node 18+).
//
// Uso:
//   node ferramentas/coletar.cjs noticias saida.json
//       lê os feeds das fontes de notícias e grava as matérias dos últimos 7 dias
//   node ferramentas/coletar.cjs instagram parcial.json saida.json
//       junta à saída os posts dos últimos 7 dias lidos pelo varredura-instagram.cjs
//
// Regras: não inventa nada. Fonte que falha fica com estado "falha" e o motivo.
// A coleta não classifica nem escreve pautas: isso é trabalho do Claude ao montar a próxima versão.
const fs = require('fs');

const FONTES = [
  { nome: 'Vatican News (português)', feed: 'https://www.vaticannews.va/pt.rss.xml', site: 'https://www.vaticannews.va/pt.html' },
  { nome: 'CNBB Nacional', feed: 'https://www.cnbb.org.br/feed/', site: 'https://www.cnbb.org.br/' },
  { nome: 'CNBB Regional Leste 2', feed: 'https://cnbbleste2.org/feed/', site: 'https://cnbbleste2.org/' },
  { nome: 'Site da Diocese de Uberlândia', feed: 'https://diocesedeuberlandia.org.br/feed/', site: 'https://diocesedeuberlandia.org.br/blog/' },
  { nome: 'ACI Digital', feed: 'https://www.acidigital.com/rss', site: 'https://www.acidigital.com/' },
  { nome: 'Canção Nova Notícias', feed: 'https://noticias.cancaonova.com/feed/', site: 'https://noticias.cancaonova.com/' },
  { nome: 'Aleteia (português)', feed: 'https://pt.aleteia.org/feed/', site: 'https://pt.aleteia.org/' },
  { nome: 'Agência Ecclesia', feed: 'https://agencia.ecclesia.pt/portal/feed/', site: 'https://agencia.ecclesia.pt/' }
];
const DIAS = 7;

const desentidade = s => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ').trim();
const tag = (xml, nome) => { const m = xml.match(new RegExp('<' + nome + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + nome + '>', 'i')); return m ? m[1] : ''; };

function lerFeed(xml) {
  const itens = [];
  const blocos = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocos) {
    let link = desentidade(tag(b, 'link'));
    if (!link) { const m = b.match(/<link[^>]+href="([^"]+)"/i); link = m ? m[1] : ''; }
    const data = desentidade(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date'));
    const ms = Date.parse(data);
    itens.push({
      titulo: desentidade(tag(b, 'title')),
      url: link,
      iso: isNaN(ms) ? '' : new Date(ms - 3 * 3600e3).toISOString().slice(0, 10),
      resumo: desentidade(tag(b, 'description') || tag(b, 'summary')).slice(0, 280)
    });
  }
  return itens;
}

async function noticias(saida) {
  const limite = new Date(Date.now() - 3 * 3600e3 - DIAS * 864e5).toISOString().slice(0, 10);
  const out = { gerado: new Date().toISOString(), janelaDias: DIAS, fontes: [], noticias: [], instagram: { estado: 'nao_rodou' } };
  for (const f of FONTES) {
    const reg = { nome: f.nome, url: f.site, feed: f.feed, estado: 'falha', n: 0, erro: '' };
    try {
      const r = await fetch(f.feed, { headers: { 'User-Agent': 'Mozilla/5.0 (EscritorioDiocese; coleta de manchetes)', Accept: 'application/rss+xml, application/xml, text/xml, */*' }, signal: AbortSignal.timeout(25000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const itens = lerFeed(await r.text()).filter(i => i.titulo && i.url);
      if (!itens.length) throw new Error('o feed não trouxe matérias');
      const janela = itens.filter(i => !i.iso || i.iso >= limite);
      janela.forEach(i => out.noticias.push(Object.assign({ fonte: f.nome }, i)));
      reg.estado = 'ok'; reg.n = janela.length;
    } catch (e) { reg.erro = String(e.message || e).slice(0, 120); }
    out.fontes.push(reg);
    console.log(reg.estado.padEnd(5), String(reg.n).padStart(3), f.nome, reg.erro);
  }
  out.noticias.sort((a, b) => (b.iso || '').localeCompare(a.iso || ''));
  fs.writeFileSync(saida, JSON.stringify(out, null, 1));
}

function instagram(parcialArq, saida) {
  const out = JSON.parse(fs.readFileSync(saida, 'utf8'));
  const limite = new Date(Date.now() - 3 * 3600e3 - DIAS * 864e5).toISOString().slice(0, 10);
  let parcial = {};
  try { parcial = JSON.parse(fs.readFileSync(parcialArq, 'utf8')); } catch (e) {}
  if (parcial && parcial.perfis) parcial = parcial.perfis; // formato de coleta/instagram.json (leitura pelo navegador)
  const perfis = Object.values(parcial);
  const posts = [];
  perfis.forEach(p => (p.posts || []).forEach(x => {
    if (x.criado >= limite) posts.push({
      perfil: p.handle, slug: p.slug, tipo: x.tipo, criado: x.criado, exibido: x.exibido || '',
      url: 'https://www.instagram.com/' + (x.tipo === 'Reel' ? 'reel' : 'p') + '/' + x.sc + '/',
      curtidas: x.curtidas || '', legenda: String(x.legenda || '').slice(0, 600)
    });
  }));
  posts.sort((a, b) => b.criado.localeCompare(a.criado));
  const lidos = perfis.filter(p => (p.posts || []).length).length;
  out.instagram = {
    estado: lidos ? 'ok' : 'falha',
    perfisLidos: lidos, perfisTentados: perfis.length,
    erro: lidos ? '' : 'Nenhum perfil devolveu posts. O Instagram pode ter bloqueado o servidor do GitHub.',
    posts
  };
  fs.writeFileSync(saida, JSON.stringify(out, null, 1));
  console.log('instagram:', out.instagram.estado, lidos, 'perfis com posts,', posts.length, 'posts na janela');
}

module.exports = { lerFeed };
if (require.main === module) {
const [, , modo, a, b] = process.argv;
if (modo === 'noticias') noticias(a).catch(e => { console.error(e); process.exit(1); });
else if (modo === 'instagram') instagram(a, b);
else { console.log('Uso: node ferramentas/coletar.cjs noticias saida.json | instagram parcial.json saida.json'); process.exit(1); }
}
