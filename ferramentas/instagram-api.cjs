// Leitura do Instagram das paróquias pela API oficial da Meta (Business Discovery), sem computador ligado.
// Pedido do Padre JP em 09/12/2026: a leitura não pode depender do Mac.
// Roda no GitHub (.github/workflows/instagram-api.yml). Precisa de dois segredos do repositório:
//   IG_TOKEN    token de acesso (de Página do Facebook ou de usuário de longa duração) com instagram_basic e pages_show_list
//   IG_USER_ID  id da conta profissional do Instagram ligada à Página (ex.: 17841400000000000)
// Uso: node ferramentas/instagram-api.cjs ferramentas/perfis.json saida.json [posts por perfil]
// Saída: o mesmo formato de coleta/instagram.json da leitura pelo navegador ({dia, conta, erros, perfis}).
// Só lê contas profissionais (empresa ou criador). Conta pessoal volta como erro "conta pessoal ou inexistente".
// Nunca curte, comenta nem segue. Só leitura.
const fs = require('fs');

const [perfisArq, saida, limArg] = process.argv.slice(2);
const LIM = Number(limArg) || 12;
// Tira espaços, aspas e vírgula que vêm junto quando se copia da resposta da Meta.
const limpa = v => String(v || '').trim().replace(/^"+|[",]+$/g, '').trim();
const TOKEN = limpa(process.env.IG_TOKEN), ID = limpa(process.env.IG_USER_ID);
const BASE = process.env.IG_API_BASE || 'https://graph.facebook.com/v21.0';
if (!perfisArq || !saida) { console.log('Uso: node ferramentas/instagram-api.cjs perfis.json saida.json [limite]'); process.exit(1); }
if (!TOKEN || !ID) { console.log('Faltam os segredos IG_TOKEN e IG_USER_ID. Nada foi lido.'); process.exit(0); }

const diaBR = (iso) => new Date(new Date(iso).getTime() - 3 * 3600e3).toISOString().slice(0, 10);
const tipo = (m) => (m.media_product_type === 'REELS' || m.media_type === 'VIDEO') ? 'Reel' : 'Post';
const sc = (link) => ((link || '').match(/\/(?:p|reel|tv)\/([^/?#]+)/) || [])[1] || '';
const milhar = (n) => (n == null ? '' : Number(n).toLocaleString('pt-BR'));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function ler(handle) {
  const campos = `business_discovery.username(${handle}){username,followers_count,media.limit(${LIM}){caption,media_type,media_product_type,permalink,timestamp,like_count}}`;
  const url = `${BASE}/${ID}?fields=${encodeURIComponent(campos)}&access_token=${encodeURIComponent(TOKEN)}`;
  for (let t = 1; t <= 3; t++) {
    const r = await fetch(url);
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.business_discovery) return j.business_discovery;
    const e = j.error || {};
    // 110 / 100 com subcode 2207013: conta pessoal ou nome inexistente
    if (e.code === 110 || e.error_subcode === 2207013 || /cannot be found|not.*business/i.test(e.message || '')) throw new Error('conta pessoal ou inexistente');
    if (e.code === 190) throw new Error('TOKEN: ' + (e.message || 'token inválido ou vencido'));
    if ([4, 17, 32, 613].includes(e.code) && t < 3) { await espera(60e3); continue; } // limite de chamadas
    throw new Error((e.message || 'HTTP ' + r.status).slice(0, 160));
  }
}

(async () => {
  const perfis = JSON.parse(fs.readFileSync(perfisArq, 'utf8'));
  const out = { dia: diaBR(new Date().toISOString()), conta: 'api-oficial', fonte: 'Instagram Graph API (Business Discovery)', erros: [], perfis: {} };
  for (const p of perfis) {
    try {
      const b = await ler(p.handle);
      out.perfis[p.handle] = {
        seg: milhar(b.followers_count), slug: p.slug,
        posts: ((b.media && b.media.data) || []).map((m) => ({
          sc: sc(m.permalink), tipo: tipo(m), criado: diaBR(m.timestamp), exibido: diaBR(m.timestamp),
          legenda: m.caption || '', curtidas: m.like_count == null ? '' : String(m.like_count),
        })).filter((x) => x.sc),
      };
    } catch (e) {
      out.erros.push({ perfil: p.handle, erro: e.message });
      if (e.message.startsWith('TOKEN:')) { console.log('Token recusado: ' + e.message); break; }
    }
    await espera(400);
  }
  fs.writeFileSync(saida, JSON.stringify(out));
  const ok = Object.keys(out.perfis).length;
  console.log(`instagram-api: ${ok} de ${perfis.length} perfis lidos, ${out.erros.length} com erro.`);
  for (const e of out.erros) console.log('  -', e.perfil + ':', e.erro);
  if (!ok) process.exit(3);
})();
