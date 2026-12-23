#!/usr/bin/env node
// Monta o Boletim. Regra do Padre JP (23/12/2026, 13h48): na dúvida, a notícia entra; o que ele ou a Gaby tira, sai de todos os programas.
// Uso: node boletim/sincronizar.js itens.jsonl decisoes.jsonl config.jsonl saida.json [boletim-atual.jsonl] [fora.jsonl]
// Os .jsonl são db_query (as_file) das coleções "itens", "decisoes" e "config" do Escritório e "boletim" e "fora" do Boletim.
// Entra: aprovado para a rádio, e também o que ninguém decidiu ainda (sai com ok:false e selo de não revisada).
// Sem decisão NÃO entra: falecimento, decreto e ato oficial (ou exigeOk), rec "nao", música, item sem texto. Descartado, em ajuste e oculto nunca entram.
const fs = require('fs');
const [aI, aD, aC, saida, aB, aF] = process.argv.slice(2);
const ler = f => new Map((f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : []).filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l)).filter(d => d.id && d.data).map(d => [d.id, d.data]));
const I = ler(aI), D = ler(aD), C = ler(aC), B = ler(aB), F = ler(aF);
const EX = /faleci|nota de pesar|ex[eé]quias|vel[oó]rio|decreto/i;
const hoje = process.env.HOJE || new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' });
const mais = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const ordem = (C.get('ordem') || {}).ids || [], pos = id => { const n = ordem.indexOf(id); return n < 0 ? 1e6 : n; };
const itens = [], fora = [];
const tiradas = [];
for (const [id, i] of I) {
  const d = D.get(id) || {}, auto = !d.s, f = F.get(id);
  if (f && f.em > (d.em || 0)) { tiradas.push(id + ' | em ' + f.em); continue; }
  if (d.oculto) continue;
  if (auto) { if (i.rec === 'nao' || i.tipo === 'musica' || i.origem === 'manual' && !i.texto) continue; if (i.exigeOk || EX.test(i.titulo + ' ' + (i.resumo || ''))) { fora.push(i.titulo + ' (só com aprovação)'); continue; } }
  else if (d.s !== 'aprovado' || !(d.destinos || []).includes('radio')) continue;
  const ini = (auto ? i.vistoEm : d.ini) || hoje, ate = d.ate || (i.eventoEm >= ini ? i.eventoEm : mais(ini, 2)); if (ate < hoje) continue;
  const texto = String(d.texto !== undefined ? d.texto : i.texto || '').trim();
  if (/A CONFIRMAR/i.test(texto)) { fora.push(i.titulo + ' (texto com A CONFIRMAR)'); continue; }
  if (auto && !texto) { fora.push(i.titulo + ' (sem texto, espera decisão)'); continue; }
  if (!texto && !(i.topicos || []).length) { fora.push(i.titulo + ' (sem texto e sem tópicos)'); continue; }
  itens.push({ id, titulo: i.titulo, paroquia: i.paroquia || '', perfil: i.perfil || '', fonte: i.fonte || '', url: i.url || '', audioUrl: i.audioUrl || '', tema: i.tema || '', ok: !auto, em: d.em || 0, radio: (auto ? i.radio : d.radio) || 'giro', freq: (auto ? i.freq : d.freq) || 'uma', ini, ate, eventoEm: i.eventoEm || '', texto, topicos: i.topicos || [] });
}
itens.sort((a, b) => pos(a.id) - pos(b.id) || (a.eventoEm || '9').localeCompare(b.eventoEm || '9'));
const antes = (B.get('atual') || {}).itens;
fs.writeFileSync(saida, JSON.stringify({ geradoEm: Date.now(), itens }));
const n = { aprovado: 0, ajuste: [], sem: 0 };
for (const [id, d] of D) { if (d.s === 'aprovado') n.aprovado++; if (d.s === 'ajuste') n.ajuste.push(id + ' | ' + (d.nota || 'sem nota')); }
for (const id of I.keys()) if (!(D.get(id) || {}).s) n.sem++;
console.log(`Boletim: ${itens.filter(i => i.radio === 'materia').length} matérias e ${itens.filter(i => i.radio !== 'materia').length} no giro. Sem decisão: ${n.sem}.`);
if (fora.length) console.log('Ficaram fora: ' + fora.join('; '));
if (tiradas.length) console.log('TIRADAS PELO PADRE JP NO BOLETIM (gravar descartado):\n  ' + tiradas.join('\n  '));
if (n.ajuste.length) console.log('AJUSTES PEDIDOS:\n  ' + n.ajuste.join('\n  '));
const novas = [...I].filter(([id, i]) => i.aDesenvolver && !i.texto && !(D.get(id) || {}).s).map(([id]) => id);
if (novas.length) console.log('PAUTAS AVULSAS A DESENVOLVER: ' + novas.join(', '));
console.log(JSON.stringify(antes || null) === JSON.stringify(itens) ? 'DECISÃO: PARAR (boletim igual)' : 'DECISÃO: GRAVAR');
