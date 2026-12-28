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
// Regra do Padre JP (28/12/2026): paróquias divulgando a mesma coisa viram UMA notícia, com a programação de cada uma dentro.
// Item entra na notícia única com `tc` (linha curta) + `tema` que tenha abertura em config/temas; `extra` põe uma linha também em outro tema.
const slug=t=>'tema-'+String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const lugar=p=>{const s=String(p||'').replace(/\s*-\s*MG$/,'').split(/,\s*/);return s.length>1?{nome:s.slice(0,-1).join(', '),cidade:s.at(-1)}:{nome:s[0],cidade:''}};
const TM = (C.get('temas') || {}).lista || {}, semAb = {}, semTc = [], mem = {};
let itens = []; const fora = [];
const tiradas = [];
for (const [id, i] of I) {
  const d = D.get(id) || {}, auto = !d.s, f = F.get(id);
  const ft = i.tc && F.get(slug(i.tema)), fe = Math.max(f && f.em || 0, ft && ft.em > (i.criadoEm || 0) ? ft.em : 0);
  if (fe > (d.em || 0)) { tiradas.push(id + ' | em ' + fe); continue; }
  if (d.oculto) continue;
  if (auto) { if (i.rec === 'nao' || i.tipo === 'musica' || i.origem === 'manual' && !i.texto) continue; if (i.exigeOk || EX.test(i.titulo + ' ' + (i.resumo || ''))) { fora.push(i.titulo + ' (só com aprovação)'); continue; } }
  else if (d.s !== 'aprovado' || !(d.destinos || []).includes('radio')) continue;
  const ini = (auto ? i.vistoEm : d.ini) || hoje, ate = d.ate || (i.eventoEm >= ini ? i.eventoEm : mais(ini, 2)); if (ate < hoje) continue;
  const texto = String(d.texto !== undefined ? d.texto : i.texto || '').trim();
  if (/A CONFIRMAR/i.test(texto)) { fora.push(i.titulo + ' (texto com A CONFIRMAR)'); continue; }
  if (auto && !texto) { fora.push(i.titulo + ' (sem texto, espera decisão)'); continue; }
  if (!texto && !(i.topicos || []).length) { fora.push(i.titulo + ' (sem texto e sem tópicos)'); continue; }
  itens.push({ id, titulo: i.titulo, paroquia: i.paroquia || '', perfil: i.perfil || '', fonte: i.fonte || '', url: i.url || '', audioUrl: i.audioUrl || '', tema: i.tema || '', ok: !auto, em: d.em || 0, radio: (auto ? i.radio : d.radio) || 'giro', freq: (auto ? i.freq : d.freq) || 'uma', ini, ate, eventoEm: i.eventoEm || '', texto, topicos: i.topicos || [] });
  const pt = { id, ...lugar(i.paroquia || i.fonte), url: i.url || '', em: d.em || 0, nas: Math.max(d.em || 0, i.criadoEm || 0) }, menor = a => a && a < ate ? a : ate;
  if (i.tc && i.tema && !TM[i.tema]) (semAb[i.tema] = semAb[i.tema] || []).push(id);
  if (!i.tc && TM[i.tema]) semTc.push(id + ' (' + i.tema + ')');
  if (i.tc && TM[i.tema]) (mem[i.tema] = mem[i.tema] || []).push({ ...pt, ate: menor(i.tcAte), linha: d.texto !== undefined ? texto : i.tc });
  for (const [t, x] of Object.entries(i.extra || {})) if (TM[t] && t !== i.tema) (mem[t] = mem[t] || []).push({ ...pt, extra: true, ate: menor(x.ate), linha: x.t });
}
const PF = { todo: 0, alt: 1, uma: 2 }, cid = c => c === 'Uberlândia' ? '0' : c === 'Araguari' ? '1' : '2' + c;
for (const [t, l0] of Object.entries(mem)) {
  const l = l0.filter(x => x.ate >= hoje), seus = l.filter(x => !x.extra); if (l.length < 2 || !seus.length) continue;
  const ids = new Set(seus.map(x => x.id)), its = itens.filter(x => ids.has(x.id)); itens = itens.filter(x => !ids.has(x.id));
  l.sort((a, b) => cid(a.cidade).localeCompare(cid(b.cidade), 'pt') || a.nome.localeCompare(b.nome, 'pt'));
  const ult = l.map(x => x.ate).sort().at(-1), ev = its.map(x => x.eventoEm).filter(Boolean).sort().at(-1) || '';
  itens.push({ id: slug(t), titulo: TM[t].titulo, paroquia: '', perfil: '', fonte: l.length + ' paróquias', url: '', audioUrl: '', tema: t, ok: its.every(x => x.ok), em: Math.max(...seus.map(x => x.nas)), radio: TM[t].radio === 'materia' ? 'materia' : 'giro', freq: its.map(x => x.freq).sort((a, b) => PF[a] - PF[b])[0], ini: its.map(x => x.ini).sort()[0], ate: ult, eventoEm: ev > ult ? ult : ev, texto: TM[t].abre, fecha: TM[t].fecha || '', topicos: [], partes: l.map(({ nas, ...x }) => x) });
}
itens.sort((a, b) => pos(a.id) - pos(b.id) || (a.eventoEm || '9').localeCompare(b.eventoEm || '9'));
const antes = (B.get('atual') || {}).itens;
fs.writeFileSync(saida, JSON.stringify({ geradoEm: Date.now(), itens }));
const n = { aprovado: 0, ajuste: [], sem: 0 };
for (const [id, d] of D) { if (d.s === 'aprovado') n.aprovado++; if (d.s === 'ajuste') n.ajuste.push(id + ' | ' + (d.nota || 'sem nota')); }
for (const id of I.keys()) if (!(D.get(id) || {}).s) n.sem++;
console.log(`Boletim: ${itens.filter(i => i.radio === 'materia').length} matérias e ${itens.filter(i => i.radio !== 'materia').length} no giro. Sem decisão: ${n.sem}.`);
if (fora.length) console.log('Ficaram fora: ' + fora.join('; '));
if (Object.values(semAb).some(l => l.length > 1)) console.log('TEMAS SEM ABERTURA (criar em config/temas): ' + Object.entries(semAb).filter(x => x[1].length > 1).map(x => x[0] + ' [' + x[1].join(', ') + ']').join('; '));
if (semTc.length) console.log('SEM LINHA CURTA (escrever tc): ' + semTc.join('; '));
if (tiradas.length) console.log('TIRADAS PELO PADRE JP NO BOLETIM (gravar descartado):\n  ' + tiradas.join('\n  '));
if (n.ajuste.length) console.log('AJUSTES PEDIDOS:\n  ' + n.ajuste.join('\n  '));
const novas = [...I].filter(([id, i]) => i.aDesenvolver && !i.texto && !(D.get(id) || {}).s).map(([id]) => id);
if (novas.length) console.log('PAUTAS AVULSAS A DESENVOLVER: ' + novas.join(', '));
console.log(JSON.stringify(antes || null) === JSON.stringify(itens) ? 'DECISÃO: PARAR (boletim igual)' : 'DECISÃO: GRAVAR');
