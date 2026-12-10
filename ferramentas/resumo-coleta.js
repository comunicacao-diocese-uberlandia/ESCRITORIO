// Resumo enxuto da coleta do dia, para o agente não ler JSON grande.
// Uso: node ferramentas/resumo-coleta.js /tmp/ultima.json [/tmp/instagram.json]
// Mostra só o que ainda NÃO está em dados/dados.json. Legenda cortada em 160 caracteres, sem telefone.
const fs = require('fs');
const path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dados', 'dados.json'), 'utf8'));
const V = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dados', 'versao.json'), 'utf8'));
const U = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const semFone = t => (t || '').replace(/\(?\b\d{2}\)?[\s.-]?9?\s?\d{4}[\s.-]?\d{4}\b/g, '[tel]');
const corta = (t, n) => { t = semFone((t || '').replace(/\s+/g, ' ').trim()); return t.length > n ? t.slice(0, n) + '…' : t; };

const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const [dd, mm, aa] = V.noticias.split('/');
console.log('HOJE', hoje, '| versão no ar', V.versao, '| notícias', V.noticias, '| Instagram', V.instagram);
console.log('coleta gerada', U.gerado, '| já atualizada hoje?', `${aa}-${mm}-${dd}` === hoje ? 'SIM' : 'não');
const ult = a => a.reduce((m, x) => Math.max(m, parseInt(x.id.slice(1), 10)), 0);
console.log('última pauta p' + ult(D.pautas) + ' | último rascunho r' + ult(D.rascunhos));
console.log('FONTES:', U.fontes.map(f => f.nome.split(' (')[0] + '=' + f.estado).join(', '));

const VF = path.join(__dirname, '..', 'dados', 'vistos.json');
const vistosAntes = fs.existsSync(VF) ? JSON.parse(fs.readFileSync(VF, 'utf8')) : [];
const vistas = new Set([...D.pautas.map(p => p.url), ...D.recentes.map(r => r.u), ...vistosAntes]);
if (process.argv.includes('--marcar')) {
  const todas = [...new Set([...vistosAntes, ...U.noticias.map(n => n.url)])].slice(-600);
  fs.writeFileSync(VF, JSON.stringify(todas) + '\n');
  console.log('marcadas como vistas:', todas.length);
  process.exit(0);
}
const novas = U.noticias.filter(n => !vistas.has(n.url));
console.log('\nNOTÍCIAS NOVAS (' + novas.length + ' de ' + U.noticias.length + ')');
for (const n of novas) console.log('- [' + n.fonte.split(' ')[0] + ' ' + n.iso + '] ' + n.titulo + ' | ' + n.url + (n.resumo ? '\n    ' + corta(n.resumo, 90) : ''));

let igNovos = 0;
if (process.argv[3] && !process.argv[3].startsWith('--')) {
  const I = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const conhecidos = new Set([...D.semana.flatMap(s => s.posts.map(p => p.id)), ...D.semanaOutros.map(o => o.url.split('/')[4])]);
  const novos = [];
  for (const [h, p] of Object.entries(I.perfis || {})) for (const x of p.posts) if (x.criado >= (D.semanaMeta ? '2026-01-01' : '') && !conhecidos.has(x.sc) && x.exibido) novos.push({ h, ...x });
  const dentro = novos.filter(x => x.criado >= new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10));
  igNovos = dentro.filter(x => x.legenda && x.legenda.length > 40).length;
  console.log('\nINSTAGRAM dia', I.dia, '| erros', (I.erros || []).length, '| posts novos recentes', dentro.length);
  for (const x of dentro.sort((a, b) => b.criado.localeCompare(a.criado)))
    if (x.legenda && x.legenda.length > 40) console.log('- ' + x.h + ' ' + x.sc + ' ' + x.tipo + ' ' + x.criado + ' ♥' + (x.curtidas || '?') + ' ' + corta(x.legenda, 160));
}

// Portão de economia (decisão do Padre JP, 10/12/2026): sem nada novo, a tarefa não gera versão.
const jaHoje = `${aa}-${mm}-${dd}` === hoje;
console.log('\nDECISÃO:', jaHoje ? 'PARAR (versão de hoje já publicada)' : (novas.length || igNovos) ? 'SEGUIR (' + novas.length + ' notícias novas, ' + igNovos + ' posts novos)' : 'PARAR (nada novo na coleta)');
