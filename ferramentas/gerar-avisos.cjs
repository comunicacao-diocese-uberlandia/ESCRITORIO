// Gera avisos.html: página pública, só de leitura, para os outros locutores da rádio (decisão do Padre JP, 10/12/2026).
// Mostra só os avisos APROVADOS e marcados para a rádio, com texto pronto, no dia útil atual e no seguinte.
// Usa a própria lógica do escritório (aba Avisos na rádio), rodando o index.html no Chromium.
// Uso: NODE_PATH=$(npm root -g) node ferramentas/gerar-avisos.cjs   (depois de ler-estado.js --gravar)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
const D = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados', 'dados.json'), 'utf8'));

// 1. Cópia do escritório em que só o que está APROVADO vai para a rádio.
const dec = (D.padrao && D.padrao.dec) || {};
for (const [id, d] of Object.entries(dec)) if (d && d.fm && d.fm.includes('radio') && d.s !== 'aprovado') d.fm = d.fm.filter(x => x !== 'radio');
const linhas = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8').split('\n');
const i = linhas.findIndex(l => l.startsWith('<script>const DADOS = '));
if (i < 0) throw new Error('bloco DADOS não encontrado');
linhas[i] = '<script>const DADOS = ' + JSON.stringify(D).replace(/<\//g, '<\\/') + ';';
const TMP = '/tmp/avisos-fonte.html';
fs.writeFileSync(TMP, linhas.join('\n'));

const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage();
  const erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  await pg.goto('file://' + TMP);
  await pg.click('[data-acao="quem"]');
  await pg.click('[data-aba="radio"]');
  const dias = [];
  for (const v of ['hoje', 'amanha']) {
    await pg.click(`[data-acao="rdia"][data-v="${v}"]`);
    await pg.waitForTimeout(200);
    dias.push(await pg.evaluate(() => {
      const chip = document.querySelector('[data-acao="rdia"][aria-pressed="true"]');
      const blocos = [...document.querySelectorAll('.esc-rbloco')].map(bl => {
        const h2 = bl.querySelector('h2'); const sm = h2.querySelector('small'); const tit = h2.innerText.replace(sm ? sm.innerText : '', '').trim();
        const secoes = [...bl.querySelectorAll('.esc-grupo')].map(sec => ({
          nome: sec.querySelector('h3').innerText.trim(),
          itens: [...sec.querySelectorAll('li.esc-loc')].map(li => {
            const t = li.querySelector('.esc-loc-t'); if (!t || /A CONFIRMAR/i.test(t.innerText)) return null;
            const g = li.closest('.esc-rgrupo'); const h4 = g && g.querySelector('h4');
            const a = [...li.querySelectorAll('a[href^="https://"]')].map(x => x.href)[0] || '';
            return { grupo: h4 ? h4.innerText.replace(/\d+ avisos?$/, '').trim() : '', rotulo: (li.querySelector('.vi-meta') || {}).innerText || '', texto: t.innerText.trim(), audio: !!li.querySelector('.vi-selo--ouro'), url: a };
          }).filter(Boolean)
        })).filter(s => s.itens.length);
        return { tit, secoes };
      }).filter(b => b.secoes.length);
      return { rotulo: chip ? chip.innerText.trim() : '', blocos };
    }));
  }
  await b.close();
  if (erros.length) throw new Error('erro na página: ' + erros.join(' | '));

  // 2. Página pública, leve, na identidade visual da Diocese (cores do DS 5.0.0).
  const agora = new Date(Date.now() - 3 * 3600e3);
  const quando = agora.toISOString().slice(8, 10) + '/' + agora.toISOString().slice(5, 7) + '/' + agora.toISOString().slice(0, 4) + ', ' + agora.toISOString().slice(11, 16);
  const item = it => `<li><p class="rot">${esc(it.rotulo)}${it.audio ? ' <span class="selo">Tocar áudio do Vatican News</span>' : ''}</p><p class="txt">${esc(it.texto)}</p>${it.audio && it.url ? `<p><a href="${esc(it.url)}" target="_blank" rel="noopener">Abrir a matéria com o áudio</a></p>` : ''}</li>`;
  const secao = s => { let html = `<h3>${esc(s.nome)}</h3>`, g0 = null, aberto = false;
    for (const it of s.itens) { if (it.grupo !== g0) { if (aberto) html += '</ul>'; html += (it.grupo ? `<h4>${esc(it.grupo)}</h4>` : '') + '<ul>'; aberto = true; g0 = it.grupo; } html += item(it); }
    return html + (aberto ? '</ul>' : ''); };
  const dia = d => `<section class="dia"><h2>${esc(d.rotulo)}</h2>${d.blocos.length ? d.blocos.map(bl => `<div class="bloco"><h2 class="bt">${esc(bl.tit)}</h2>${bl.secoes.map(secao).join('')}</div>`).join('') : '<p class="vazio">Nenhum aviso aprovado para este dia.</p>'}</section>`;
  const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Avisos da Diocese para a rádio · Diocese de Uberlândia</title>
<style>
:root{--azul:#14245f;--azul-claro:#e4ebf7;--ouro:#96650f;--ouro-claro:#f5ecda;--tinta:#2a2f3c;--suave:#6a604f;--papel:#fffdf8}
*{box-sizing:border-box}body{margin:0;font-family:Mulish,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--tinta);background:var(--papel);line-height:1.55}
header{background:var(--azul);color:#fff;padding:28px 20px 22px}header p{margin:0;color:#ddb976;font-weight:700;font-size:.85rem}header h1{margin:.3rem 0 .4rem;font-size:1.6rem}
header small{color:#bed0ea}main{max-width:760px;margin:0 auto;padding:12px 20px 48px}
.dia>h2{font-size:1.35rem;color:var(--azul);margin:28px 0 4px;padding-bottom:6px;border-bottom:3px solid #c9a35a}
.bt{font-size:1.05rem;color:var(--ouro);text-transform:uppercase;letter-spacing:.04em;margin:22px 0 4px}
h3{font-size:1rem;color:var(--azul);margin:16px 0 6px}h4{font-size:.95rem;margin:12px 0 4px;color:var(--tinta)}
ul{list-style:none;margin:0;padding:0}li{background:#fff;border:1px solid #eef0f3;border-radius:12px;padding:12px 14px;margin:8px 0}
.rot{margin:0;font-size:.8rem;color:var(--suave);font-weight:700}.txt{margin:.25rem 0 0;font-size:1.05rem}
.selo{background:var(--ouro-claro);color:var(--ouro);border-radius:999px;padding:1px 8px;font-size:.75rem;margin-left:6px}
a{color:var(--azul);font-weight:700}.vazio{color:var(--suave)}footer{max-width:760px;margin:0 auto;padding:0 20px 32px;color:var(--suave);font-size:.85rem}
</style></head><body>
<header><p>Diocese de Uberlândia · Comunicação</p><h1>Avisos da Diocese para a rádio</h1><small>Textos aprovados pelo Padre JotaPê, prontos para leitura. Atualizado em ${quando}.</small></header>
<main>${dias.map(dia).join('')}</main>
<footer>Os avisos saem de segunda a sexta. O que for aprovado depois da atualização entra na próxima. Dúvidas: equipe de comunicação da Diocese.</footer>
</body></html>
`;
  fs.writeFileSync(path.join(RAIZ, 'avisos.html'), html);
  const n = dias.map(d => d.blocos.reduce((a, bl) => a + bl.secoes.reduce((x, s) => x + s.itens.length, 0), 0));
  console.log('avisos.html gerado:', dias.map((d, k) => d.rotulo + ' = ' + n[k] + ' avisos').join(' | '));
})().catch(e => { console.error(e.message); process.exit(1); });
