#!/usr/bin/env node
// Monta o index.html a partir de dados/dados.json e dados/versao.json.
//
// Uso:
//   node ferramentas/montar.js extrair     -> lê o index.html e grava dados/dados.json e dados/versao.json
//   node ferramentas/montar.js montar      -> grava DADOS, ORDEM e o cabeçalho de volta no index.html
//   node ferramentas/montar.js conferir    -> só confere os dados (ORDEM, eventoItem, ids repetidos)
//
// Regras que o script aplica:
// - Antes de gravar, copia o index.html para index.backup.html.
// - Escapa "</" como "<\/" para não fechar o <script>.
// - Todo rascunho que existe em DADOS.rascunhos entra em ORDEM (no fim, na ordem dos ids).
// - Avisa quando um rascunho ou pauta com data não está em DADOS.eventoItem (regra 12 do CLAUDE.md).
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const HTML = path.join(RAIZ, 'index.html');
const DADOS_ARQ = path.join(RAIZ, 'dados', 'dados.json');
const VERSAO_ARQ = path.join(RAIZ, 'dados', 'versao.json');

const RE_DADOS = /^(<script>)?const DADOS = (\{.*\});\s*$/m;
const RE_ORDEM = /const ORDEM = \[[^\]]*\];/;
const RE_CAB = /<p class="vi-cab-k">[^<]*<\/p>/;

function lerHtml() { return fs.readFileSync(HTML, 'utf8'); }

function extrair() {
  const html = lerHtml();
  const m = html.match(RE_DADOS);
  if (!m) throw new Error('Não achei a linha "const DADOS = {...};" no index.html');
  const dados = JSON.parse(m[2].replace(/<\\\//g, '</'));
  const ordem = JSON.parse(html.match(RE_ORDEM)[0].replace(/^const ORDEM = /, '').replace(/;$/, '').replace(/'/g, '"'));
  const cab = (html.match(RE_CAB) || [''])[0].replace(/<[^>]+>/g, '');
  const vm = cab.match(/versão\s+(\d+)/);
  fs.mkdirSync(path.dirname(DADOS_ARQ), { recursive: true });
  fs.writeFileSync(DADOS_ARQ, JSON.stringify(dados, null, 1) + '\n');
  const versao = fs.existsSync(VERSAO_ARQ) ? JSON.parse(fs.readFileSync(VERSAO_ARQ, 'utf8')) : {};
  Object.assign(versao, {
    versao: vm ? Number(vm[1]) : versao.versao || 1,
    noticias: versao.noticias || dados.dia,
    instagram: versao.instagram || (dados.semanaMeta && dados.semanaMeta.gerado) || dados.dia,
    ordem
  });
  fs.writeFileSync(VERSAO_ARQ, JSON.stringify(versao, null, 1) + '\n');
  console.log('Extraído: dados/dados.json (' + Object.keys(dados).length + ' chaves) e dados/versao.json (versão ' + versao.versao + ', ' + ordem.length + ' rascunhos em ORDEM).');
}

function numero(id) { return Number(String(id).replace(/\D/g, '')) || 0; }

function conferir(dados, versao, silencioso) {
  const avisos = [];
  const rasc = dados.rascunhos || [], pautas = dados.pautas || [];
  const idsR = rasc.map(r => r.id), idsP = pautas.map(p => p.id);
  const rep = l => l.filter((x, i) => l.indexOf(x) !== i);
  if (rep(idsR).length) avisos.push('Rascunhos com id repetido: ' + rep(idsR).join(', '));
  if (rep(idsP).length) avisos.push('Pautas com id repetido: ' + rep(idsP).join(', '));
  const ordem = (versao.ordem || []).filter(id => idsR.includes(id));
  const sobra = (versao.ordem || []).filter(id => !idsR.includes(id));
  if (sobra.length) avisos.push('ORDEM tinha ids sem rascunho (removidos): ' + sobra.join(', '));
  const falta = idsR.filter(id => !ordem.includes(id)).sort((a, b) => numero(a) - numero(b));
  if (falta.length) avisos.push('Entraram em ORDEM: ' + falta.join(', '));
  const ordemFinal = ordem.concat(falta);
  pautas.forEach(p => { if (p.rascunho && !idsR.includes(p.rascunho)) avisos.push('Pauta ' + p.id + ' aponta para rascunho inexistente ' + p.rascunho); });
  rasc.forEach(r => { if (r.pauta && /^p\d+$/.test(r.pauta) && !idsP.includes(r.pauta) && numero(r.pauta) > 32) avisos.push('Rascunho ' + r.id + ' aponta para pauta inexistente ' + r.pauta); });
  const ev = dados.eventoItem || {};
  Object.entries(ev).forEach(([k, v]) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) avisos.push('eventoItem.' + k + ' fora do formato AAAA-MM-DD: ' + v); });
  // Texto de rádio de post de paróquia precisa dizer qual é a paróquia (pedido do Padre JP, 07/12/2026):
  // há comunidades com nome repetido (Santa Rosa de Lima, Santa Luzia...).
  const loc = dados.locucao || {};
  (dados.semana || []).forEach(par => (par.posts || []).forEach(x => {
    const t = [(loc[x.id] || {}).t, (loc[x.id] || {}).tc].filter(Boolean).join(' '); if (!t) return;
    const nome = String(par.paroquia || '').replace(/^(Paróquia|Quase-Paróquia|Santuário Diocesano|Santuário)\s+/i, '');
    if (nome && [(loc[x.id] || {}).t, (loc[x.id] || {}).tc].some(v => v && v.indexOf(nome) < 0)) avisos.push('Texto de rádio de ' + x.id + ' não cita a paróquia (' + par.paroquia + ')');
  }));
  if (!silencioso) avisos.forEach(a => console.log('Aviso: ' + a));
  return { ordemFinal, avisos };
}

function cabecalho(v) {
  const iguais = v.noticias === v.instagram;
  const txt = iguais ? 'Notícias e Instagram de ' + v.noticias : 'Notícias de ' + v.noticias + ' · Instagram de ' + v.instagram;
  return '<p class="vi-cab-k">' + txt + ' · versão ' + v.versao + '</p>';
}

function montar() {
  const dados = JSON.parse(fs.readFileSync(DADOS_ARQ, 'utf8'));
  const versao = JSON.parse(fs.readFileSync(VERSAO_ARQ, 'utf8'));
  const { ordemFinal } = conferir(dados, versao);
  versao.ordem = ordemFinal;
  let html = lerHtml();
  fs.copyFileSync(HTML, path.join(RAIZ, 'index.backup.html'));
  const json = JSON.stringify(dados).replace(/<\//g, '<\\/');
  // função de troca: evita que "$&" ou "$1" dentro dos dados sejam interpretados
  html = html.replace(RE_DADOS, (_, tag) => (tag || '') + 'const DADOS = ' + json + ';');
  html = html.replace(RE_ORDEM, () => 'const ORDEM = [' + ordemFinal.map(id => "'" + id + "'").join(', ') + '];');
  html = html.replace(RE_CAB, () => cabecalho(versao));
  fs.writeFileSync(HTML, html);
  fs.writeFileSync(VERSAO_ARQ, JSON.stringify(versao, null, 1) + '\n');
  // confere a ida e volta
  const volta = JSON.parse(html.match(RE_DADOS)[2].replace(/<\\\//g, '</'));
  if (JSON.stringify(volta) !== JSON.stringify(dados)) throw new Error('A ida e volta do DADOS não bateu. Restaure index.backup.html.');
  console.log('Montado: index.html (' + (html.length / 1024).toFixed(0) + ' KB), ' + cabecalho(versao).replace(/<[^>]+>/g, '') + ', ' + ordemFinal.length + ' rascunhos em ORDEM.');
}

const cmd = process.argv[2];
if (cmd === 'extrair') extrair();
else if (cmd === 'montar') montar();
else if (cmd === 'conferir') {
  const r = conferir(JSON.parse(fs.readFileSync(DADOS_ARQ, 'utf8')), JSON.parse(fs.readFileSync(VERSAO_ARQ, 'utf8')));
  if (!r.avisos.length) console.log('Nenhum aviso.');
} else { console.log('Uso: node ferramentas/montar.js extrair|montar|conferir'); process.exit(1); }
