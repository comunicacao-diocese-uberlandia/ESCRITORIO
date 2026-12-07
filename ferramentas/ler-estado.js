#!/usr/bin/env node
// Lê as decisões gravadas pela página no ramo "dados" e as funde em dados/dados.json (DADOS.padrao).
//
// Uso:
//   node ferramentas/ler-estado.js            -> mostra o que há no ramo dados, sem gravar
//   node ferramentas/ler-estado.js --gravar   -> funde dec, ig e rel em DADOS.padrao e grava dados/dados.json
//   node ferramentas/ler-estado.js --de PASTA [--gravar]
//        -> lê PASTA/estado-joao.json e PASTA/estado-gaby.json em vez do ramo dados.
//           É o caminho do artefato do Claude (desde 07/12/2026): o agente lê a coleção "estado"
//           do banco do artefato (db_query) e grava o campo "payload" de cada documento nesses arquivos.
//
// Lê com git (git fetch origin dados). Não precisa de token: o repositório é público.
// Regra de fusão (a mesma da página): para cada chave vence a alteração com "em" mais recente.
// {x:1} é remoção. As chaves cal: e ev: não vão para o padrao (a página não lê esses grupos do padrao);
// elas continuam valendo pela sincronia e são só listadas aqui.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..');
const DADOS_ARQ = path.join(RAIZ, 'dados', 'dados.json');
const PESSOAS = ['joao', 'gaby'];
const gravar = process.argv.includes('--gravar');

const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const iDe = process.argv.indexOf('--de');
function lerPasta(dir) {
  const arqs = {};
  PESSOAS.forEach(p => {
    try { let a = JSON.parse(fs.readFileSync(path.join(dir, 'estado-' + p + '.json'), 'utf8')); if (a && typeof a.payload === 'string') a = JSON.parse(a.payload); arqs[p] = a; }
    catch (e) { arqs[p] = null; }
  });
  return { arqs, log: '(lido do banco do artefato, pasta ' + dir + ')' };
}
function lerRamo() {
  if (iDe > 0) return lerPasta(process.argv[iDe + 1]);
  try { git('fetch', '-q', 'origin', 'dados'); } catch (e) {
    console.log('O ramo "dados" não existe no GitHub. Ninguém gravou pela página ainda.');
    return null;
  }
  const arqs = {};
  PESSOAS.forEach(p => {
    try { arqs[p] = JSON.parse(git('show', 'FETCH_HEAD:estado-' + p + '.json')); }
    catch (e) { arqs[p] = null; }
  });
  const log = git('log', '--format=%h %ad %s', '--date=format:%d/%m %H:%M', '-n', '10', 'FETCH_HEAD');
  return { arqs, log };
}

const quando = ms => new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const r = lerRamo();
if (!r) process.exit(0);
console.log('Últimos commits do ramo dados:\n' + r.log);
const venc = {};
PESSOAS.forEach(p => {
  const a = r.arqs[p];
  if (!a) { console.log('estado-' + p + '.json: não existe'); return; }
  const ent = a.ent || {};
  console.log('estado-' + p + '.json: quem=' + a.quem + ', gravado ' + quando(a.em) + ', ' + Object.keys(ent).length + ' marcações, ' + (a.log || []).length + ' linhas de histórico');
  Object.entries(ent).forEach(([k, e]) => {
    if (!e || typeof e.em !== 'number') return;
    const v = venc[k];
    if (!v || e.em > v.em || (e.em === v.em && String(e.por) > String(v.por))) venc[k] = e;
  });
});

const grupos = {};
Object.entries(venc).forEach(([k, e]) => { const g = k.split(':')[0]; (grupos[g] = grupos[g] || []).push([k, e]); });
Object.entries(grupos).forEach(([g, l]) => {
  console.log('\n' + g + ': ' + l.length);
  l.sort((a, b) => b[1].em - a[1].em).slice(0, 15).forEach(([k, e]) => console.log('  ' + k + ' = ' + (e.x ? '(removido)' : JSON.stringify(e.v)) + ' · ' + e.por + ' ' + quando(e.em)));
});

if (!gravar) { console.log('\nNada gravado. Use --gravar para fundir dec, ig e rel em dados/dados.json.'); process.exit(0); }
const dados = JSON.parse(fs.readFileSync(DADOS_ARQ, 'utf8'));
const pad = dados.padrao = dados.padrao || {};
let n = 0;
Object.entries(venc).forEach(([k, e]) => {
  const i = k.indexOf(':'), g = k.slice(0, i), c = k.slice(i + 1);
  if (!['dec', 'ig', 'rel'].includes(g)) return;
  pad[g] = pad[g] || {};
  if (e.x) { if (c in pad[g]) { delete pad[g][c]; n++; } }
  else if (JSON.stringify(pad[g][c]) !== JSON.stringify(e.v)) { pad[g][c] = e.v; n++; }
});
if (n) pad.dia = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
fs.writeFileSync(DADOS_ARQ, JSON.stringify(dados, null, 1) + '\n');
console.log('\nGravado: ' + n + ' marcações fundidas em DADOS.padrao.');
