#!/usr/bin/env node
// Lê um relatório de giro (texto do Drive) e devolve as notícias em JSON, com a legenda fiel.
// Uso: node boletim/ler-giro.js relatorio.txt saida.json [existentes.jsonl]
// existentes.jsonl = db_query da coleção "itens" salvo em arquivo. O que já está no Escritório (mesmo link) fica de fora.
const fs = require('fs');
const [arq, saida, exist] = process.argv.slice(2);
let t = fs.readFileSync(arq, 'utf8');
try { const j = JSON.parse(t); if (j.fileContent) t = j.fileContent; } catch (e) { /* já é texto */ }
t = t.replace(/\r/g, '').replace(/\\([\\\-_\[\]=*#.!~+>()`])/g, '$1')
  .replace(/ð[\u0080-\u00bf]*»?/g, '').replace(/ï¸\u008f/g, '').replace(/[\u0080-\u009f]/g, '').replace(/\*\*/g, '').replace(/[ \t]+$/gm, '');
const cab = t.match(/Giro das (\d+h\d*) — [^,]+, (\d\d)\/(\d\d)\/(\d{4})/);
if (!cab) { console.error('Cabeçalho do giro não encontrado. Arquivo inesperado: não use.'); process.exit(2); }
const giro = `${cab[4]}-${cab[3]}-${cab[2]}-${cab[1]}`, dia = giro.slice(0, 10);
const iso = s => { const m = (s || '').match(/(\d\d)\/(\d\d)\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
const corpo = t.split(/^=== /m)[0];
const campos = ['paróquia', 'link', 'tipo', 'data_do_post', 'data_do_evento', 'legenda', 'texto_na_imagem', 'por_que_vale_para_o_radio'];
// Bloco = linha "N. título" seguida da linha "paróquia:".
const partes = corpo.split(/^(?=\d+\. .+\nparóquia:)/m).slice(1);
const ja = new Set();
if (exist && fs.existsSync(exist)) for (const l of fs.readFileSync(exist, 'utf8').split('\n')) { const m = l.match(/"id":"([^"]+)"/); if (m) ja.add(m[1]); }
const itens = partes.map(p => {
  const o = { titulo: p.match(/^\d+\. (.+)/)[1].trim() };
  campos.forEach((c, i) => {
    const prox = campos.slice(i + 1).map(x => '\\n' + x + ':').join('|');
    const m = p.match(new RegExp('\\n' + c + ':([\\s\\S]*?)(?=' + (prox || '$^') + '|$)'));
    o[c] = m ? m[1].trim() : '';
  });
  const id = (o.link.match(/\/(?:p|reel|tv)\/([^/?#\s]+)/) || [])[1] || '';
  const datas = [...o.data_do_evento.split('[A CONFIRMAR')[0].matchAll(/(\d\d)\/(\d\d)\/(\d{4})/g)].map(m => `${m[3]}-${m[2]}-${m[1]}`);
  const perfil = (o['paróquia'].match(/@[\w.]+/) || [''])[0];
  return { id, giro, origem: 'giro', tipo: 'post', formato: o.tipo, titulo: o.titulo, paroquia: o['paróquia'].replace(/\s*\(@.*$/, ''), perfil,
    url: o.link, publicadoEm: iso(o.data_do_post), eventoEm: datas.sort().pop() || '', eventoTxt: o.data_do_evento,
    legenda: o.legenda, textoImagem: o.texto_na_imagem, porque: o.por_que_vale_para_o_radio, aConfirmar: /A CONFIRMAR/.test(o.data_do_evento + o.texto_na_imagem), vistoEm: dia };
});
const semId = itens.filter(i => !i.id), novos = itens.filter(i => i.id && !ja.has(i.id));
const secao = n => ((t.match(new RegExp('=== ' + n + ' ===\\n([\\s\\S]*?)(?=\\n=== |$)')) || [])[1] || '').trim();
fs.writeFileSync(saida, JSON.stringify({ giro, dia, total: itens.length, novos, naoLidos: secao('NÃO CONSEGUI LER'), anexos: secao('ANEXOS DO DIRECT SEM TEXTO') }, null, 1));
const esperado = Number((t.match(/Notícias para o rádio neste relatório: (\d+)/) || [])[1]);
console.log(`giro ${giro}: ${itens.length} notícias (o relatório diz ${esperado}), ${novos.length} novas, ${semId.length} sem link`);
if (esperado && esperado !== itens.length) console.log('ATENÇÃO: a contagem não bate; confira o relatório.');
console.log(novos.length ? 'DECISÃO: SEGUIR' : 'DECISÃO: PARAR (nada novo)');
