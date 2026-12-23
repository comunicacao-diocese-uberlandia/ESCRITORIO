#!/usr/bin/env node
// Monta o Boletim a partir do que João e Gaby aprovaram no Escritório.
// Uso: node boletim/sincronizar.js itens.jsonl decisoes.jsonl config.jsonl saida.json [boletim-atual.jsonl]
// Os .jsonl são db_query (as_file) das coleções "itens", "decisoes" e "config" do Escritório e "boletim" do Boletim.
// Só entra item APROVADO, com destino rádio, não oculto e dentro do prazo. Silêncio não é aprovação.
const fs = require('fs');
const [aI, aD, aC, saida, aB] = process.argv.slice(2);
const ler = f => new Map((f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : []).filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l)).filter(d => d.id && d.data).map(d => [d.id, d.data]));
const I = ler(aI), D = ler(aD), C = ler(aC), B = ler(aB);
const hoje = process.env.HOJE || new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' });
const mais = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const ordem = (C.get('ordem') || {}).ids || [], pos = id => { const n = ordem.indexOf(id); return n < 0 ? 1e6 : n; };
const itens = [], fora = [];
for (const [id, d] of D) {
  const i = I.get(id); if (!i || d.s !== 'aprovado' || !(d.destinos || []).includes('radio') || d.oculto) continue;
  const ini = d.ini || hoje, ate = d.ate || (i.eventoEm >= ini ? i.eventoEm : mais(ini, 2)); if (ate < hoje) continue;
  const texto = String(d.texto !== undefined ? d.texto : i.texto || '').trim();
  if (/A CONFIRMAR/i.test(texto)) { fora.push(i.titulo + ' (texto com A CONFIRMAR)'); continue; }
  if (!texto && !(i.topicos || []).length) { fora.push(i.titulo + ' (sem texto e sem tópicos)'); continue; }
  itens.push({ id, titulo: i.titulo, paroquia: i.paroquia || '', perfil: i.perfil || '', fonte: i.fonte || '', url: i.url || '', audioUrl: i.audioUrl || '', tema: i.tema || '', radio: d.radio || 'giro', freq: d.freq || 'uma', ini, ate, eventoEm: i.eventoEm || '', texto, topicos: i.topicos || [] });
}
itens.sort((a, b) => pos(a.id) - pos(b.id) || (a.eventoEm || '9').localeCompare(b.eventoEm || '9'));
const antes = (B.get('atual') || {}).itens;
fs.writeFileSync(saida, JSON.stringify({ geradoEm: Date.now(), itens }));
const n = { aprovado: 0, ajuste: [], sem: 0 };
for (const [id, d] of D) { if (d.s === 'aprovado') n.aprovado++; if (d.s === 'ajuste') n.ajuste.push(id + ' | ' + (d.nota || 'sem nota')); }
for (const id of I.keys()) if (!(D.get(id) || {}).s) n.sem++;
console.log(`Boletim: ${itens.filter(i => i.radio === 'materia').length} matérias e ${itens.filter(i => i.radio !== 'materia').length} no giro. Sem decisão: ${n.sem}.`);
if (fora.length) console.log('Ficaram fora: ' + fora.join('; '));
if (n.ajuste.length) console.log('AJUSTES PEDIDOS:\n  ' + n.ajuste.join('\n  '));
const novas = [...I].filter(([id, i]) => i.aDesenvolver && !i.texto && !(D.get(id) || {}).s).map(([id]) => id);
if (novas.length) console.log('PAUTAS AVULSAS A DESENVOLVER: ' + novas.join(', '));
console.log(JSON.stringify(antes || null) === JSON.stringify(itens) ? 'DECISÃO: PARAR (boletim igual)' : 'DECISÃO: GRAVAR');
