#!/usr/bin/env node
// Junta as notícias lidas (ler-giro.js) com os textos escritos pelo Claude, valida e grava um arquivo por item.
// Uso: node boletim/juntar.js pastaSaida textos.json giro1.json [giro2.json ...] [sites.json]
// Imprime a lista "files" para db_write_files (coleção "itens"). Item reprovado na validação NÃO é gravado.
const fs = require('fs'), path = require('path');
const [pasta, txt, ...fontes] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(txt, 'utf8'));
fs.rmSync(pasta, { recursive: true, force: true }); fs.mkdirSync(pasta, { recursive: true });
const lista = [], erros = [], avisos = [], semTexto = [];
const limpa = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
for (const f of fontes) {
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const n of (Array.isArray(j) ? j : j.novos)) {
    const t = Array.isArray(j) ? n : T[n.id];
    if (!t) { semTexto.push(n.id + ' ' + n.titulo); continue; }
    const d = Object.assign({}, n, t, { eventoEm: t.ev || n.eventoEm || '', confirmar: t.confirmar || [], topicos: t.topicos || [], repost: !!t.repost, criadoEm: Date.now() });
    delete d.ev; delete d.aConfirmar;
    d.texto = d.texto || ''; const curtas = [d.tc, ...Object.values(d.extra || {}).map(x => x.t)].filter(Boolean).join(' ');
    const e = m => erros.push(d.id + ': ' + m);
    if (!['sim', 'ressalva', 'opcional', 'nao'].includes(d.rec)) e('rec inválida');
    if (!['materia', 'giro'].includes(d.radio)) e('radio inválido');
    if (!['todo', 'alt', 'uma'].includes(d.freq)) e('freq inválida');
    if (/\b(hoje|amanh[ãa]|ontem)\b/i.test(d.texto + ' ' + curtas)) e('texto usa hoje/amanhã/ontem');
    if (/A CONFIRMAR|não diz/i.test(d.texto + d.titulo + curtas)) e('pendência dentro do texto');
    if (/\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}/.test(d.texto + d.topicos.join(' ') + ' ' + curtas)) e('telefone no texto');
    if (n.aConfirmar && !d.confirmar.length) e('o relatório tem [A CONFIRMAR], mas "confirmar" está vazio');
    // Todo número do texto (hora, dia, valor, endereço) precisa existir no relatório.
    const base = [n.titulo, n.eventoTxt, n.legenda, n.textoImagem, n.resumo].join(' ');
    const nums = new Set((base.match(/\d+/g) || []).map(Number));
    for (const x of new Set((d.texto + ' ' + curtas + ' ' + d.topicos.join(' ')).match(/\d+/g) || [])) if (!nums.has(Number(x))) avisos.push(d.id + ': número ' + x + ' não está no relatório');
    if (d.origem === 'giro' && d.texto) { const chave = limpa(d.paroquia).replace(/paroquia|santuario|catedral|nossa senhora|sao |santa /g, '').split(/[ ,]+/).filter(w => w.length > 3).slice(0, 4); if (chave.length && !chave.some(w => limpa(d.texto).includes(w))) avisos.push(d.id + ': o texto não cita a paróquia'); }
    if (erros.some(x => x.startsWith(d.id + ':'))) continue;
    const arq = path.resolve(pasta, d.id + '.json'); fs.writeFileSync(arq, JSON.stringify(d));
    lista.push({ op: 'set', path: 'itens/' + d.id, file_path: arq });
  }
}
console.log(lista.length + ' itens prontos');
if (semTexto.length) console.log('Sem texto (não entram):\n  ' + semTexto.join('\n  '));
if (avisos.length) console.log('CONFERIR:\n  ' + avisos.join('\n  '));
if (erros.length) { console.log('REPROVADOS:\n  ' + erros.join('\n  ')); process.exitCode = 1; }
console.log(JSON.stringify(lista));
