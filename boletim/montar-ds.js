// Monta escritorio.html e boletim.html a partir de src/, embutindo o Design System da Diocese (DS 5.0.0, produção).
// Uso: node boletim/montar-ds.js   (edite sempre src/, nunca os arquivos montados)
const fs=require('fs'),p=require('path'),d=p.join(__dirname,'ds'),r=(f,e)=>fs.readFileSync(p.join(d,f),e);
const b64=(f,m)=>`url('data:${m};base64,${r(f).toString('base64')}')`;
const tok=r('tokens.css','utf8').replace(/url\('[^']*(mulish-\d+\.woff2)'\)/g,(_,f)=>b64(f,'font/woff2')).replace(/url\('[^']*fundo-navy\.webp'\)/,()=>b64('fundo-navy.webp','image/webp')).replace(/^\s*--vi-img-(chancela-mascara|sem-foto):.*$/gm,'');
const css=tok+r('ds.css','utf8')+fs.readFileSync(p.join(__dirname,'src','app.css'),'utf8');
const simb=(t,id)=>{const m=t.match(new RegExp(`<symbol[^>]*id="${id}"[\\s\\S]*?</symbol>`));if(!m)throw Error('símbolo não achado: '+id);return m[0]};
const ph=r('phosphor.svg','utf8'),br=r('brand.svg','utf8');
for(const f of['escritorio.html','boletim.html']){const s=fs.readFileSync(p.join(__dirname,'src',f),'utf8');
 const ids=[...new Set([...s.matchAll(/#(ph-[a-z-]+)|(?:ic\(|det\([^,]+,'\w+',)'([a-z-]+)'/g)].map(m=>m[1]||'ph-'+m[2]))];
 if(f[0]==='e')ids.push('ph-church','ph-users-three','ph-house-line','ph-archive','ph-calendar-blank');
 const spr='<svg hidden aria-hidden="true">'+[...new Set(ids)].map(i=>simb(ph,i)).join('')+simb(br,'du-logo-chancela')+'</svg>';
 const o=s.replace('/*DS*/',()=>css).replace('<!--SPRITE-->',()=>spr).replace('/*ACERVO*/',()=>fs.readFileSync(p.join(__dirname,'src','acervo.json'),'utf8').replace(/</g,'\\u003c'));fs.writeFileSync(p.join(__dirname,f),o);console.log(f,Math.round(o.length/1024)+' KB',ids.length+' ícones')}
