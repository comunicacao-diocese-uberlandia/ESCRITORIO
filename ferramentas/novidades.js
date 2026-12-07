// Mostra só o que é novo na coleta, em poucas linhas, para o agente não ler as 84 manchetes.
// Uso: node ferramentas/novidades.js [/tmp/ultima.json]
const fs=require('fs');
const u=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/ultima.json','utf8'));
const d=JSON.parse(fs.readFileSync('dados/dados.json','utf8'));
const v=JSON.parse(fs.readFileSync('dados/versao.json','utf8'));
const hoje=new Date(Date.now()-3*3600e3).toISOString().slice(0,10).split('-').reverse().join('/');
console.log('hoje',hoje,'| versão',v.versao,'| notícias',v.noticias,'| coleta',u.gerado);
if(v.noticias===hoje) console.log('JÁ ATUALIZADA HOJE: não gerar outra versão.');
console.log('fontes:',u.fontes.map(f=>f.nome.split(' ')[0]+':'+f.estado+(f.n?'('+f.n+')':'')).join(' '));
console.log('instagram:',u.instagram&&u.instagram.estado);
const vistos=JSON.stringify(d);
const lim=new Date(Date.now()-3*86400e3).toISOString().slice(0,10);
const ruido=/evangelho de|reflexão|liturgia|santo do dia|horóscopo|filmes|quadro no|concurso/i;
const novas=u.noticias.filter(n=>!vistos.includes(n.url)&&(n.iso||'')>=lim&&!ruido.test(n.titulo));
console.log(novas.length?'NOVAS ('+novas.length+'):':'NADA NOVO: se a página já tem versão de ontem, só renove a data e pare.');
for(const n of novas) console.log('-',n.iso,n.fonte.slice(0,6),'|',n.titulo.slice(0,110),'|',n.url);
