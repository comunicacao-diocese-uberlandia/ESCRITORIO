// Tira do escritório antigo (dados/dados.json) o que vai para o bloco Consulta do Escritório novo. Uso: node boletim/gerar-acervo.js [estado.txt]
const fs=require('fs'),p=require('path'),D=JSON.parse(fs.readFileSync(p.join(__dirname,'..','dados','dados.json'),'utf8'));
const P=D.padrao,dec={...P.dec};let hist=[];
if(process.argv[2])for(const l of fs.readFileSync(process.argv[2],'utf8').trim().split('\n')){const j=JSON.parse(l.slice(l.indexOf('{'))),y=typeof j.data.payload==='string'?JSON.parse(j.data.payload):j.data.payload;
 for(const[k,e]of Object.entries(y.ent||{}))if(k.startsWith('dec:')){const i=k.slice(4);if(e.x)delete dec[i];else dec[i]={...e.v,por:e.por,em:e.em}}hist.push(...(y.log||[]))}
const iso=(d,ref)=>{if(!d)return'';if(/^\d{4}-/.test(d))return d.slice(0,10);const m=String(d).match(/(\d\d)\/(\d\d)(?:\/(\d{4}))?/);return m?`${m[3]||ref||'2026'}-${m[2]}-${m[1]}`:''};
const semTel=s=>String(s||'').replace(/(?:\+?55\s?)?\(?\b\d{2}\)?[\s.-]?9\s?\d{4}[\s.-]?\d{4}\b/g,'[telefone retirado]');
const A=[],vi=new Set,add=o=>{if(vi.has(o.i))return;vi.add(o.i);const s=dec[o.i],l=D.locucao[o.i];if(s&&s.s)o.st={s:s.s,n:s.n||'',por:s.por||'',em:s.em||0};if(l&&l.t)o.tx=l.t;o.ev=o.ev||D.eventoItem[o.i]||'';for(const k in o)if(o[k]===''||o[k]==null||Array.isArray(o[k])&&!o[k].length)delete o[k];A.push(o)};
D.pautas.forEach(x=>add({i:x.id,t:'Pauta',f:x.fonte,d:iso(x.data),ti:x.titulo,re:x.porque,u:x.url,rec:x.rec}));
D.rascunhos.forEach(x=>add({i:x.id,t:'Rascunho',f:x.origem?.fonte||x.grupo||x.tipo,d:iso(x.origem?.data),ti:x.titulo,re:x.resumo,u:x.origem?.url,pe:x.pendencias,pa:x.partes.map(q=>[q.nome,(q.campos||[]).map(c=>`<p><b>${c[0]}:</b> ${c[1]}</p>`).join('')+(q.html||'')])}));
D.semana.forEach(s=>s.posts.forEach(x=>add({i:x.id,t:'Instagram',f:s.paroquia,pf:s.perfil,d:x.iso,ti:x.titulo,re:semTel(x.resumo),u:x.url,ev:x.ev,pe:[x.ressalva,...(x.pend||[])].filter(Boolean)})));
D.igposts.forEach(x=>add({i:x.id,t:'Instagram',f:x.paroquia,pf:x.perfil,d:iso(x.data),ti:x.titulo||semTel(x.resumo).slice(0,90),re:semTel(x.resumo),u:x.url||`https://www.instagram.com/p/${x.id}/`}));
[...D.semanaOutros,...D.igoutros].forEach(x=>add({i:x.url.split('/').filter(Boolean).pop(),t:'Instagram',f:'@'+x.perfil,d:iso(x.data),ti:semTel(x.texto).slice(0,110),u:x.url}));
D.csd.posts.forEach(x=>add({i:x.id,t:'Centro e Museu',f:'Centro Sociocultural e Museu',d:x.iso,ti:x.titulo,re:semTel(x.resumo),u:x.url,ev:x.ev,pe:x.pend}));
D.sugestoes.forEach(x=>add({i:x.id,t:'Sugestão',f:x.quando,ti:x.titulo,re:[x.porque,x.ideia].filter(Boolean).join(' ')}));
A.sort((a,b)=>(b.d||'').localeCompare(a.d||''));
const MES={jan:1,fev:2,mar:3,abr:4,mai:5,jun:6,jul:7,ago:8,set:9,out:10,nov:11,dez:12},z=n=>String(n).padStart(2,'0');
const cal=D.calExtra.map(x=>[x.d,x.t,x.n]);D.ano2027.forEach(x=>{const d=/^\d+$/.test(x.dia);cal.push([d?`2027-${z(MES[x.mes])}-${x.dia}`:`2027-${z(MES[x.dia]||1)}-00`,x.t,x.n])});
D.depois.forEach(x=>cal.push([iso(x.d),x.t,x.n]));
const lit={};for(const d in D.lit)if(d>='2026-12-23')lit[d]=[D.lit[d].t,D.lit[d].c,D.lit[d].e];
const ig=Object.fromEntries(D.paroquias.map(x=>[x.slug,x.ig||'']));for(const[k,v]of Object.entries(P.ig||{}))if(v&&v.s==='rejeitado')ig[k]='';
const O={arq:A,cal,lit,festas:D.festas.map(f=>[f[3],f[2],f[4],[f[5],f[6]].filter(Boolean).join(', '),f[7],f[8],f[10]]),mov:D.festasMov,aniv:D.aniv,
 clero:D.clero.map(c=>({n:c.n,f:c.f,l:c.l,u:c.u,nat:c.nat,si:c.si,op:c.op,an:c.an})),par:D.dioc.map(x=>({n:x.n,l:x.l,fo:x.fo,cr:x.cr,pa:x.pa,fe:x.fe,sv:x.sv,co:x.co,en:x.en,u:x.u,h:x.h,ig:ig[x.s]||''})),
 hist:[...new Map(hist.map(h=>[h.em+h.t,h])).values()].filter(h=>!/^Entrou/.test(h.t)).sort((a,b)=>b.em-a.em).map(h=>[h.por,h.em,h.t])};
fs.writeFileSync(p.join(__dirname,'src','acervo.json'),JSON.stringify(O));
const c={};A.forEach(a=>c[a.t]=(c[a.t]||0)+1);console.log(c,'total',A.length,'decididas',A.filter(a=>a.st).length,'festas',O.festas.length,'clero',O.clero.length,'par',O.par.length,'hist',O.hist.length,Math.round(JSON.stringify(O).length/1024)+' KB; decisões sem item:',Object.keys(dec).filter(k=>!vi.has(k)))
