# Escritório de Comunicação da Diocese de Uberlândia: briefing para continuar o projeto

Este arquivo é o ponto de partida. Leia tudo antes de mexer. Salve como `CLAUDE.md` na raiz do repositório do site para o Claude Code ler a cada sessão.

> **Desde 23/12/2026 o Escritório em uso é o novo, com Boletim separado para a rádio. Leia `boletim/REGRAS.md`.** O que segue abaixo descreve a página antiga (`index.html`) e fica como histórico; as regras de conteúdo e privacidade da seção 2 continuam valendo.

## 1. O que é
Uma página única (`index.html`, sem servidor, sem banco) usada pela equipe de comunicação da Diocese de Uberlândia (MG). Ela mostra:
- notícias e pautas do dia (Vatican News, CNBB, site da Diocese);
- uma varredura semanal do Instagram de 37 paróquias, com classificação de cada post;
- rascunhos prontos (matéria do site, legenda de Instagram e Facebook, carrossel) que esperam aprovação humana;
- calendário litúrgico e de festas, clero e paróquias, Centro Sociocultural e Museu de Arte Sacra, Radar do Papa, pedidos e crise.

Quem opera: **Padre JP (João)**, dono e aprovador final, e **Gaby**. Os dois têm os mesmos acessos. Outras pessoas da equipe: Giovanna e Raíssa (revisão), José Augusto (rua), Ismael e Bruno (estratégia). Bispo: Dom Paulo Francisco Machado.

A rádio Na Real foi **removida** do escopo por decisão do Padre JP. Não recriar roteiro, músicas, radar de músicas nem entrevistas. Exceção (07/12/2026, pedido dele): **avisos na rádio** voltaram como destino de cada item e como resumão para leitura (seção 22).

## 2. Regras que não mudam (o jeito de trabalhar do agente anterior)
1. Nada é dado como publicado. Tudo o que a página mostra é rascunho até o Padre JP aprovar.
2. Não inventar dado. O que a fonte não traz vira `[A CONFIRMAR]` no texto. Vale para nome, data, horário, local, valor, telefone.
3. Dizer com honestidade o que foi e o que não foi testado.
4. Atos oficiais e notas de falecimento só saem com aprovação do Padre JP.
5. Crianças e adolescentes: sem nome e sem foto sem autorização dos pais.
6. LGPD: a página não guarda fotos de padres nem de paróquias. Aniversário, ordenação e naturalidade do clero seguem, porque o site da Diocese publica.
7. Não copiar telefone de pessoa física de legenda de Instagram.
8. Texto de terceiros (carta de padre, legenda de artista) não se reproduz inteiro. Citar trecho curto com crédito.
9. Estilo de escrita: português do Brasil, frases curtas, sem frases de chatbot, sem cadeia de travessões. Para posts de Instagram usar o crédito `<p class="esc-cred">Com informações da [paróquia], no Instagram.</p>`.
10. Regra local do Radar: o que vale de uma matéria de outra diocese ou regional é o conteúdo (tema, lema, norma, mensagem), nunca o relato do evento. Exceção: o Regional Leste 2 (Minas Gerais) é o nosso. Matéria de outros regionais que repete tema já coberto vira `nao`.
11. As 4 perguntas de relevância de uma pauta: (1) afeta a vida litúrgica ou administrativa das paróquias; (2) é decisão ou mensagem importante do Papa ou dos bispos de Minas; (3) conecta-se aos quatro caminhos do Plano Pastoral 2026–2032; (4) valoriza uma iniciativa de paróquia ou pastoral nossa.
12. Pauta de data envelhece (regra nova de 10/12/2026, pedido do Padre JP): notícia do que já aconteceu fica na lista no dia e no dia seguinte e depois sai (vai para "vencidas", continua no calendário). Papa, Vatican News/Santa Sé com rec `sim`, ou rec `sim` com urgência alta: até 3 dias. Campanha ou convite sem data (`locucao.conv`): 7 dias a partir da publicação. Evento futuro fica até a data. A mesma regra tira a notícia velha dos avisos na rádio. Cada cartão mostra: publicado/postado em, no Radar desde (`visto`), evento e "fica na lista até". O app aplica isso pelo mapa `DADOS.eventoItem` (id do item para a data do evento, formato AAAA-MM-DD). Todo item novo com data precisa entrar nesse mapa.

## 3. Regra das 24 horas (pedido do Padre JP em 05/12/2026)
A cada nova versão, conferir `DADOS.semanaMeta.gerado`. Se passaram mais de 24 horas:
1. Rodar a varredura do Instagram dos perfis confirmados (item 5).
2. Buscar notícias novas em: Vatican News (pt), CNBB Nacional, CNBB Leste 2 (cnbbleste2.org), vatican.va e site da Diocese (diocesedeuberlandia.org.br). Pautas novas entram já com rascunho, `[A CONFIRMAR]` onde faltar dado.
3. Classificar os posts novos (Relevante `rel`, Só local `loc`, Não vale `no`) respeitando as marcações já feitas pelo Padre JP e pela Gaby.
4. Só depois gerar o `index.html`. O cabeçalho mostra a data da varredura.
Se o coletor ou a busca falhar, dizer isso na entrega e deixar a data antiga visível.

Estado em 06/12/2026: a última varredura é de **05/12/2026** (versão 4). Já passou de 24 horas.

## 4. Estado atual do projeto (fim da sessão de 05/12/2026)
- Arquivo: `index.html` da **versão 4** (cabeçalho "Notícias e Instagram de 05/12/2026 · versão 4"), cerca de 1 MB. O Padre JP tem o arquivo. Ele precisa enviá-lo junto com este briefing.
- A numeração de versões foi zerada em 02/12/2026. Antes disso houve a v25, que está obsoleta. A versão 4 do cabeçalho é a quarta da nova contagem. Confirmar com o Padre JP se prefere renumerar.
- Tudo é um único arquivo. Dentro dele: CSS com o design system UDI e a fonte Mulish embutidas (base64), um `const DADOS = {...};` com todos os dados, e o JavaScript do app.
- Abas (4 grupos): **Hoje** (Home, Calendário, Para aprovar, Pautas do dia, Novo pedido), **Radar** (Papa, Instagram, Centro e Museu, Festas, Fontes, Perfis), **Diocese** (Clero, Paróquias), **Equipe e crise** (Equipe, Crise, Conexão).
- Entrada: tela "Quem está acessando?" com João e Gaby. O nome fica gravado em cada decisão (`por`, `em`).
- Testado no Chromium (Playwright) em 05/12: João e Gaby, 16 abas, zero erro de console, sem "undefined" ou "NaN", sem texto de rádio, rascunhos novos aparecem em "Para aprovar".
- **Não testado: a gravação real no GitHub (sincronia em tempo real).** Só foi testada com a API simulada.

## 5. Varredura do Instagram (arquivos `varredura-instagram.cjs` e `perfis.json`)
- Instagram sem login: `curl` e espelhos não funcionam. Usa-se Playwright com Chromium headless. Abre o perfil público, lista os posts mais recentes e abre cada um. Lê data, legenda (`og:description`) e curtidas. O perfil traz seguidores.
- Instalação: `npm i playwright`, `npx playwright install chromium`, e no Linux `sudo npx playwright install-deps chromium`.
- Uso: `node varredura-instagram.cjs perfis.json parcial.json 12 2 270` (limite de posts por perfil, workers, segundos). Grava `parcial.json` a cada perfil e retoma de onde parou. Rodar em lotes até completar os 37.
- Manter **2 workers**. Com 4 a máquina de 4 GB morreu por memória.
- **Data do post vem do shortcode**, não da data exibida: alfabeto `A-Za-z0-9-_`, `n` = base 64 do shortcode, `ms = (n >> 23) + 1314220021721`, menos 3 h (Brasília). A data exibida pode ser diferente em post reeditado ou repostado. Se `criado` está fora da janela e `exibido` está dentro, é divergente (`semanaDiv`) e não conta como novo.
- Curtidas às vezes vêm vazias. Gravar `''` e nunca inventar número. O app só mostra "N curtidas" quando o valor existe.
- Reels e alguns posts vêm sem legenda no HTML público. Stories e vídeos não são lidos. Listas de seguidores exigem login e não têm solução. Não entrar em contas.
- Desempenho medido: cerca de 3 minutos por lote de 12 perfis. A varredura completa leva uns 10 minutos.
- Os 4 perfis de `D.paroquias.ig` que **não** estão em `perfis.json` e nunca foram varridos: `catedralsantateresinha_oficial`, `espiritosantodocerrado`, `matrizimaculadaconceicao`, `paroquiasaobenedito.udi`. Conferir `DADOS.padrao.ig` antes de afirmar cobertura. Os perfis do Centro Sociocultural e do Museu são `csd.uberlandia` e `masudimg`, tratados à parte (item 6).
- O Instagram pode bloquear IP de servidor. Rodar a varredura no computador do Padre JP é o caminho testado. Rodar em GitHub Actions agendado **não foi testado**.

## 6. Como o `DADOS` é montado a cada varredura
Trabalhar com a lista de posts da janela de 7 dias (hoje menos 7 até hoje).
- `dia`: `'DD/MM/AAAA'` de hoje.
- `semanaMeta`: `{janela:[ini,fim], gerado, perfis:37, lidos, curados}`. `lidos` = posts na janela dos 37 perfis. `curados` = posts em `semana`.
- `semanaPerfis`: para cada um dos 37 handles, `{perfil, seg, vistos, janela, teto}`. `seg` com ponto de milhar ("2.793"); manter "12K" quando o Instagram só dá abreviado. `vistos` = posts lidos. `janela` = posts com `criado` na janela. `teto` só é `true` quando `janela == vistos` (a janela pode ter mais posts do que o limite lido).
- `semana`: um item por paróquia com post escolhido, **no máximo 3 posts por paróquia** (era 2 até 10/12/2026; evento futuro vem primeiro). Item: `{slug, paroquia, local, perfil, seg, lidos, posts}`. Post: `{id, url, tipo, data:'dd/mm', iso, curtidas, titulo, resumo, site:{n:'rel'|'loc'|'no', m}, materia:null, pend:[], ressalva:''}`. URL: `/reel/ID/` para Reel e `/p/ID/` para Post. Título e resumo só com o que está na legenda. Posts com `criado` antes da janela saem.
- `semanaOutros`: `{perfil, data, url, tipo, texto}` dos demais posts da janela. Texto = primeiros 110 caracteres + "…", ou "Sem legenda lida".
- `semanaDiv`: `{perfil, url, criado, exibido}` (dd/mm) dos posts divergentes.
- `semanaSem`: `{paroquia, perfil}` dos perfis com 0 posts na janela.
- `csd`: `{inst, atencao, perfis, gerado, posts}`. Post: `{id, url, tipo, data, iso, curtidas, perfis:[...], ev, pend, titulo, resumo, site}`. `ev` é a data do evento (ou `null`). Post publicado nos dois perfis aparece uma vez só. Atenção: congado e cultura afro-brasileira, usar os termos da própria legenda e nunca tratar como folclore; legendas de parceiros e artistas são texto de terceiros; visitas escolares sem nome nem foto de aluno.
- `pautas`: `{id, fonte, data, urgencia:'alta'|'media'|'baixa', prazo, rec:'sim'|'ressalva'|'opcional'|'nao', titulo, url, perguntas:[1..4], porque, formatos, rascunho:'rNN'|null}`. Ids novos continuam a sequência (a última é **p39**).
- `rascunhos`: `{id, grupo, publicar, pauta, origem:{fonte,data,url}, tipo, agente, revisa, aprova:'Padre JP', prazo, titulo, resumo, pendencias, partes:[{nome, html, campos?}]}`. Grupos aceitos: `Pauta do dia`, `Calendário`, `Antecipado`, `Radar do Papa`, `Instagram das paróquias`. A última é **r33**.
- **`ORDEM`**: no JavaScript do app há `const ORDEM = ['r1', 'r4', ...];`. Só rascunhos listados ali aparecem. Todo rascunho novo precisa entrar nessa lista. O `r28` ficou de fora por erro até a versão 4. A lista atual vai até `'r33'`.
- `eventoItem`: ver regra 12. `recentes`: últimas matérias do site, `{t, d:'DD/MM', u}`. `fontes`: estado e nota de cada fonte lida.
- `padrao`: **não mexer**. É onde ficam as marcações do Padre JP e da Gaby (decisões, perfis confirmados, relevância). Hoje nenhuma publicação de `semana` foi marcada.
- Campos `ig*` (`igposts`, `igoutros`, `igperfis`, `igdivergentes`, `igvarredura`, `igjanela`) não são usados pelo app. Só `igcriterios` é usado.
- Ao gravar o JSON no HTML: escapar `</` como `<\/`, para não fechar o `<script>`.
- O app calcula `DADOS.hojeISO` pelo relógio (fuso America/Sao_Paulo) ao abrir.

## 7. Critérios de classificação do Instagram
- **Relevante (`rel`)**: ato ou presença do Bispo, decisão da Cúria, data litúrgica ou campanha que vale para todas as paróquias, ação social que outras paróquias podem copiar, fato que a imprensa local cobriria, festa de padroeiro de paróquia, aniversário de paróquia ou de padre (jubileu).
- **Só local (`loc`)**: festa, novena, bazar, galinhada, missa de comunidade ou capela, convite de uma única paróquia.
- **Não vale (`no`)**: horário de missa, Evangelho do dia, reflexão do Advento, post sem legenda, concurso de camisa por visualização, aniversário de ordenação de diácono, repostagem sem fato novo, aviso sem data.
- Novena dia a dia: o Padre JP prefere a **programação geral**. Marcar um post só e anotar na `ressalva` que a programação geral não apareceu.
- Evento de vários dias (novena, tríduo, festa de padroeiro): o item fica em **destaque durante todo o evento**, como um item só para o programa geral. Em `eventoItem` vai o **último dia** do evento, não o primeiro, para a regra 12 não tirar o item da lista no meio da novena. Posts de dias soltos da mesma novena não viram itens novos. (Pedido do Padre JP em 07/12/2026; a frase dele veio cortada, confirmar se era isto.)
- Rascunho de post já nasce com ideia de entrevista quando o tema pedir.
- Parabéns de aniversário e evento que já passou não geram rascunho.
- Máximo de 3 posts por paróquia (decisão do Padre JP, 10/12/2026). Modelo: `ferramentas/curar-instagram-1012.js`.

## 8. Publicação e tempo real (o que o Padre JP quer)
Meta: o Padre JP e a Gaby usam a mesma página ao mesmo tempo, sem copiar decisões, e as decisões chegam à próxima versão automaticamente.

Desenho já embutido na página (versão 2 do projeto, **sem teste real**):
- Site e dados num repositório público do GitHub com Pages (`main`, raiz). Repositório principal (desde 06/12/2026, decisão do Padre JP): `comunicacao-diocese-uberlandia/ESCRITORIO`. O antigo `ESCRITORIO-COMUNICACAO` não é mais usado. Supabase foi abandonado.
- A página grava as decisões no ramo `dados`, cada pessoa no seu arquivo: `estado-joao.json` e `estado-gaby.json`. Formato: `{v:1, quem, em, ent:{'dec:<id>'|'ig:<slug>'|'rel:<id>'|'cal:<k>'|'ev:<id>': {v, por, em} ou {x:1, por, em}}, log:[...]}`. `x:1` é remoção. Vence a alteração com `em` mais recente. A página lê o estado do outro a cada 20 segundos.
- Cada pessoa cola o próprio token do GitHub na aba **Conexão**. O token fica só no navegador. Contas colaboradoras podem exigir token clássico com `public_repo`, porque token fine-grained não gravava como colaborador. Como o repositório agora é de uma organização, vale testar com fine-grained (Contents read/write, só nesse repositório).
- Ao montar a próxima versão: ler os dois arquivos do ramo `dados` (via `raw.githubusercontent.com`, sem token, repositório público) e embutir o resultado em `DADOS.padrao`. É isto que "leva as decisões em consideração".
- O Claude Code pode fazer isso direto com `git`: `git fetch origin dados`, ler os dois JSON e fundir em `padrao`.

Para publicar uma versão nova: substituir `index.html` na `main` e dar `git push`. O Pages atualiza sozinho. Se o Claude Code tiver o repositório clonado e credencial do Padre JP, o ciclo é: gerar, testar, `git push`.

Limpeza pendente no repositório público (ele é público): apagar `config.js` (tem URL e chave do Supabase antigo), `index-2.html`, `escritorio-comunicacao-diocese-v25.html` e `design-system-diocese-udi-5.0.0.zip` (o design system já está embutido). Considerar rotacionar a chave publishable do Supabase.

Privacidade: com Pages público, quem tiver o link lê tudo. A página tem `noindex`, mas isso não é proteção. Opção a oferecer: senha compartilhada com criptografia no navegador. Perguntar ao Padre JP.

## 9. Como testar antes de entregar
Playwright com Chromium. Para cada pessoa (João e Gaby): abrir o `file://.../index.html`, clicar no botão `data-acao="quem"`, passar por todas as abas (clicar em `[role=tab][data-aba=...]` do grupo, depois nas subabas), abrir todos os `<details>`, ler `document.body.innerText` e checar:
- zero erro de console e de `pageerror`;
- nenhuma ocorrência de `undefined`, `NaN` ou `[object`;
- nenhum texto de rádio (só "Rádio América" no aniversariante é aceito);
- os rascunhos novos aparecem em "Para aprovar" e abrem ao clicar em `data-acao="ler"`.
Sempre dizer no fim o que foi testado e o que não foi.

## 10. Pendências em aberto (perguntar ao Padre JP, sem bloquear)
1. Apagar as skills de rádio, teleprompter e vídeo do ambiente antigo? (Não afetam este site.)
2. Confirmar a numeração: "versão 4" ou recomeçar em 1.
3. 4 perfis de Instagram nunca varridos (item 5) e 12 paróquias sem perfil decidido.
4. 8 divergências de data nas festas das comunidades.
5. Agendar a varredura (GitHub Action ou outro). Hoje só roda quando alguém pede. Não testado, e o Instagram pode bloquear IP de servidor.
6. Privacidade do site público (item 8).
7. Rascunhos r29 a r33 e pautas p33 a p39 aguardam decisão. Itens marcados `[A CONFIRMAR]` dependem de dado da Diocese: nome completo do Padre Ernane (cadastro do clero indica Pe. Sebastião Ernane da Silva, ordenado em 15/12/2001), o que é a "Fly High" e o endereço dela, o salão do Café da Manhã de Natal do Santuário Aparecida.
8. O perfil `@amigosdaguadalupe` pode não ser o oficial da Paróquia Nossa Senhora de Guadalupe.

## 11. O que o Padre JP deve enviar junto com este arquivo
1. O `index.html` da versão 4 (o último que o agente anterior entregou).
2. O repositório de memória `comunicacao-diocese-uberlandia/escritorio` (baixar como ZIP): decisões, regras, projetos e fontes registrados, inclusive as notas listadas abaixo.
3. O pacote `escritorio-conhecimento.zip` entregue em 05/12/2026, se ainda existir (arquitetura, regras, 12 skills dos agentes e o script `extrair.js`).
4. `varredura-instagram.cjs` e `perfis.json` (já neste pacote).
Notas de memória mais importantes para o Claude ler: `projetos/escritorio-de-comunicacao-da-diocese-de-uberlandia.md` (histórico por versão), `regras/leitura-do-instagram-das-paroquias-sem-login.md`, `regras/criterios-de-relevancia-do-instagram-das-paroquias.md`, `regras/materias-de-outros-lugares-viram-pauta-local.md`, `regras/pautas-de-data-envelhecem.md`, `regras/radar-das-mensagens-do-papa-e-antecipacao-por-calendario.md`, `regras/festas-das-comunidades-e-datas-moveis.md`, `fontes/centro-sociocultural-de-uberlandia-csd-e-museu-de-arte-sacra.md`, `procedimentos/atualizar-o-radar-a-cada-geracao-de-versao-regra-das-24-hora.md` e `procedimentos/registrar-aprovacoes-do-escritorio-e-perfis-de-instagram.md`.

## 12. Aviso sobre o ambiente anterior
Os arquivos de trabalho do agente anterior (script de montagem `build.py`, dados em JSON, scripts de geração) ficavam em pasta temporária e foram apagados. Não dependa deles. A fonte da verdade agora é o próprio `index.html`: edite o bloco `const DADOS = ...`, a lista `ORDEM` e o texto do cabeçalho diretamente, ou extraia o `DADOS` para um arquivo `.json` próprio, edite e reinjete. Antes de qualquer edição grande, copiar o arquivo para `index.backup.html`.

## 13. Primeira tarefa sugerida para o Claude
1. Ler este briefing e o `index.html`. Confirmar com o Padre JP o que entendeu, em poucas linhas.
2. Criar a estrutura do repositório: `index.html`, `CLAUDE.md` (este arquivo), `ferramentas/varredura-instagram.cjs`, `ferramentas/perfis.json`.
3. Extrair `DADOS` para `dados/dados.json` e criar um script `montar.js` que reinjeta no `index.html` (escapando `</`) e atualiza `ORDEM`, para não depender de edição manual.
4. Testar a sincronia real com um token de teste do Padre JP e da Gaby. Registrar o que falhar.
5. Rodar a regra das 24 horas e entregar a versão 5.

---

## 14. Estrutura do repositório (desde a versão 5, 06/12/2026)
```
index.html                 site publicado (GitHub Pages, main, raiz)
CLAUDE.md                  este briefing
SINCRONIA.md               passo a passo para João e Gaby ligarem e testarem a sincronia
dados/dados.json           o DADOS inteiro, legível. É aqui que se edita.
dados/versao.json          número da versão, data das notícias, data do Instagram e a lista ORDEM
ferramentas/montar.js      extrair | montar | conferir (reinjeta DADOS, ORDEM e cabeçalho no index.html)
ferramentas/ler-estado.js  lê o ramo dados (git) e funde dec, ig e rel em DADOS.padrao (--gravar)
ferramentas/testar.cjs     abas (João e Gaby, todas as abas) | sync (GitHub simulado, duas sessões)
ferramentas/varredura-instagram.cjs e perfis.json   coletor do Instagram (rodar no computador do Padre JP)
```

Ciclo de uma versão nova:
1. `node ferramentas/ler-estado.js --gravar` (traz as decisões do ramo `dados` para `DADOS.padrao`).
2. Regra das 24 horas (item 3): notícias e, se possível, Instagram. Editar `dados/dados.json`.
3. Em `dados/versao.json`: subir `versao` e acertar `noticias` e `instagram`. Se o Instagram não foi relido, a data dele fica a antiga e o cabeçalho mostra as duas datas separadas.
4. `node ferramentas/montar.js montar` (faz `index.backup.html`, confere ORDEM e confere a ida e volta do JSON).
5. `node ferramentas/testar.cjs abas` e `node ferramentas/testar.cjs sync`.
6. Commit e push na `main` do `ESCRITORIO`. O Padre JP autorizou o Claude a enviar direto neste projeto (06/12/2026); pedir antes só para apagar ou sobrescrever o que outra pessoa colocou.

`montar.js extrair` seguido de `montar` sobre a versão 4 devolveu o arquivo idêntico byte a byte (testado em 06/12).

## 15k. Atualização de 23/12/2026 (versão 20)
- Cabeçalho: "Notícias de 23/12/2026 · Instagram de 09/12/2026 · versão 20". Instagram não relido (a API oficial falhou hoje; mantida a leitura de 09/12).
- Pautas novas: p93 (catequese do Papa sobre o Natal, `sim`, r49), p94 (Dom Sérgio da Rocha arcebispo de São Paulo, `sim`, r50), p95, p96 e p97 (`opcional`). Última pauta: **p97**. Último rascunho: **r50**. Rascunhos feitos só com o resumo da fonte (matérias não abertas).
- Decisões lidas do banco do artefato: João e Gaby (já fundidas, 0 novas).
- Falharam: Leste 2 (403), ACI Digital e Agência Ecclesia. Não testado: sincronia real com duas contas.

## 15j. Atualização de 18/12/2026 (versão 19)
- Cabeçalho: "Notícias de 18/12/2026 · Instagram de 09/12/2026 · versão 19". Instagram não relido (a coleta mais recente é de 16/12, não de hoje; mantida a leitura de 09/12).
- Pautas novas: p88 (Papa sobre dependências, `sim`, r47), p89 (subsídio da CNBB "Cantar o ciclo de Natal do Senhor", `sim`, r48), p90 (`nao`, tema da p78), p91 e p92 (`opcional`). Última pauta: **p92**. Último rascunho: **r48**. Rascunhos feitos só com o resumo da fonte (matérias não abertas).
- Decisões lidas do banco do artefato: João e Gaby (já fundidas, 0 novas).
- Falharam: Leste 2 (403), ACI Digital e Agência Ecclesia. Não testado: sincronia real com duas contas.

## 15i. Atualização de 17/12/2026 (versão 18)
- Cabeçalho: "Notícias de 17/12/2026 · Instagram de 09/12/2026 · versão 18". Instagram não relido (a coleta mais recente é de 16/12, não de hoje; mantida a leitura de 09/12).
- Pautas novas: p83 (Papa recorda padre mártir do sigilo da confissão, `sim`, r45), p84 (Presépio Napolitano da Catedral, `sim`, r46), p85 (CNBB e maioridade penal, `ressalva`), p86 e p87 (`opcional`). Última pauta: **p87**. Último rascunho: **r46**. Rascunhos feitos só com o resumo da fonte (matérias não abertas).
- Decisões lidas do banco do artefato: João e Gaby (já fundidas, 0 novas).
- Falharam: Leste 2 (403), ACI Digital e Agência Ecclesia. Não testado: sincronia real com duas contas.

## 15h. Atualização de 16/12/2026 (versão 17)
- Cabeçalho: "Notícias de 16/12/2026 · Instagram de 09/12/2026 · versão 17". Instagram não relido (a coleta mais recente é de 11/12, não de hoje; mantida a leitura de 09/12).
- Pautas novas: p78 (Audiência Geral, Oriente cristão, `sim`, r43), p79 (Papa ao clero, `sim`, r44), p80 e p81 (`opcional`), p82 (`nao`). Última pauta: **p82**. Último rascunho: **r44**. Rascunhos feitos só com o resumo da fonte (matérias não abertas).
- Decisões lidas do banco do artefato: João e Gaby (já fundidas, 0 novas).
- Falharam: Leste 2 (403), ACI Digital e Agência Ecclesia. Não testado: sincronia real com duas contas.

## 15g. Atualização de 15/12/2026 (versão 16)
- Cabeçalho: "Notícias de 15/12/2026 · Instagram de 09/12/2026 · versão 16". Instagram não relido (a coleta mais recente é de 11/12, não de hoje; mantida a leitura de 09/12).
- Pautas novas: p73 (mensagem do Papa para o Dia Mundial da Paz 2027, `sim`, r42), p74 (morte do cacique Raoni, `ressalva`), p75, p76 e p77 (`opcional`). Última pauta: **p77**. Último rascunho: **r42**. Rascunho feito só com o resumo da fonte (matérias não abertas).
- Decisões lidas do banco do artefato: João e Gaby (já fundidas, 0 novas).
- Falharam: Leste 2 (403), ACI Digital e Agência Ecclesia. Não testado: sincronia real com duas contas.

## 15f. Atualização de 14/12/2026 (versão 15)
- Cabeçalho: "Notícias de 14/12/2026 · Instagram de 09/12/2026 · versão 15". Instagram não relido (a coleta mais recente é de 10/12, não de hoje; mantida a leitura de 09/12).
- Pautas novas: p68 (Papa anuncia 7 cardeais em 22/02/2027, `sim`, r40), p69 (Angelus do Gaudete, `sim`, r41), p70 (livro de melodias da CNBB, `ressalva`), p71 (`opcional`), p72 (`nao`). Última pauta: **p72**. Último rascunho: **r41**. Rascunhos feitos só com o resumo da fonte (matérias não abertas).
- Decisões lidas do banco do artefato: João e Gaby (já fundidas, 0 novas).
- Falharam: Leste 2 (403), ACI Digital e Agência Ecclesia. Não testado: sincronia real com duas contas.

## 15e. Atualização de 11/12/2026 (versão 14)
- Cabeçalho: "Notícias de 11/12/2026 · Instagram de 09/12/2026 · versão 14". Instagram não relido (API oficial sem dados novos; vale a leitura de 09/12).
- Pautas novas: p63 (Papa sobre denúncia de abuso na vida consagrada, `sim`, sem rascunho: leitura da matéria sem permissão), p64 e p65 (`opcional`), p66 (`opcional`, evento 2027), p67 (`nao`). Última pauta: **p67**. Último rascunho: **r39**.
- Decisões lidas do banco do artefato: 9 marcações fundidas.
- Falharam: Leste 2, Agência Ecclesia, ACI Digital e site da Diocese. Não testado: sincronia real com duas contas.

## 15d. Atualização de 10/12/2026 (versão 12)
- Cabeçalho: "Notícias de 10/12/2026 · Instagram de 09/12/2026 · versão 12". Instagram não relido: a API oficial foi disparada e não trouxe dados novos; vale a leitura de 09/12.
- Pautas novas: p58 (Papa convoca a relançar a pastoral familiar, `sim`, sem rascunho porque a leitura da matéria foi negada), p59 (`opcional`), p60 (nota de falecimento da Ir. Mazzarello, `ressalva`), p61 e p62 (`nao`). Última pauta: **p62**. Último rascunho: **r39**.
- Decisões lidas do banco do artefato: 36 marcações de João (Gaby ainda sem documento).
- Falharam: Leste 2 e Agência Ecclesia (403), ACI Digital (feed vazio). Não testado: sincronia real com duas contas.

## 15c. Instagram relido à mão em 09/12/2026 (versão 10)
- A tarefa das 9h15 disparou, mas terminou em 1 segundo: ela não está presa ao Mac (o app mostra "computador sem nome"), então roda na nuvem, onde não há navegador logado. O Padre JP precisa ligar "Exigir este computador" (Require this computer) na tarefa, no app do Mac.
- Às 11h15 o Claude leu os 37 perfis pelo navegador do app no Mac, na conversa com o Padre JP: 108 posts na janela de 02/12 a 09/12, 0 erros. Seguiu 3 paróquias: amigosdaguadalupe, paroquiabomjesusuberlandia, capelaniajesusbompastor. Gravou no Supabase e disparou `instagram.yml`.
- Curadoria por `ferramentas/curar-instagram-0912.js` (uso único): 6 posts novos (Concerto Natalino UFU no Santuário Aparecida 15/12; Natal Solidário da Paróquia N. S. do Carmo 20/12, na Comunidade São Francisco e Santa Clara, nome igual ao de outra paróquia; Festival de Prêmios da Santa Rita 18 a 20/12; 23 anos de sacerdócio do Pe. José Maria 13/12; 53 anos do Pe. Marcello; 26 anos do Pe. Clayton), com texto de rádio. Na escolha dos 2 posts por paróquia, evento futuro vem primeiro. Tema `jubileus` virou "Aniversários de sacerdócio".

## 15b. Atualização de 09/12/2026 (versão 9)
- Cabeçalho: "Notícias de 09/12/2026 · Instagram de 07/12/2026 · versão 9". Instagram não relido (a tarefa das 9h15 no Mac não rodou: Mac sem conexão).
- A coleta agendada do GitHub (8h41) atrasou mais de 1 hora em 08 e 09/12. Correção: `atualizar.yml` passou para 7h07 (10h07 UTC) e `prompt-atualizar.md` manda o Claude disparar a coleta (e o `instagram.yml`) e esperar, quando ela não for de hoje.
- Pautas novas: p53 (coleta da Campanha para a Evangelização, 12 e 13/12, `sim`), p54 (Audiência Geral sobre os bispos, `sim`), p55 e p56 (`opcional`), p57 (`nao`). Sem rascunho novo: a leitura das matérias ficou sem permissão. Última pauta: **p57**. Último rascunho: **r39**.
- Decisões: 4 marcações de João fundidas (Gaby ainda sem documento no banco).
- Falharam: Leste 2 e Agência Ecclesia (403), ACI Digital (feed vazio). Não testado: sincronia real com duas contas.

## 15a. Atualização de 08/12/2026 (versão 8)
- Cabeçalho: "Notícias de 08/12/2026 · Instagram de 07/12/2026 · versão 8". Instagram não relido (leitura de 07/12 mantida).
- Pautas novas: p50 (Angelus da Imaculada, `ressalva`), p51 (refrão do Mês Vocacional 2027, `opcional`), p52 (Scherer, `nao`). p49 agora aponta para a matéria do site. Última pauta: **p52**. Último rascunho: **r39**. Rascunhos r38 (Angelus) e r39 (Diretrizes), escritos em 09/12 depois de ler as matérias.
- Falharam: Leste 2 e Agência Ecclesia (403) e ACI Digital. As matérias do Angelus e das Diretrizes não abriram na rodada automática (permissão de leitura sem resposta); foram lidas em 09/12 com o Padre JP presente.
- Decisões lidas do banco do artefato: 30 marcações de João (Gaby ainda sem documento).
- Não testado: sincronia real com duas contas.

## 15. Estado em 07/12/2026 (versão 7)
- Economia (07/12): atualização **só em dias úteis** (segunda a sexta): os robôs do GitHub e as duas tarefas agendadas usam `1-5`. A de segunda cobre o fim de semana. Leitura do Instagram baixou de 12 para 6 posts por perfil (`LIMITE_POSTS`); perfil com 6 posts na janela sai com `teto: true`. A tarefa das 9h47 roda no Sonnet 5.5; a das 9h15 ainda está no Opus (trocar no app do Mac).
- Cabeçalho: "Notícias e Instagram de 07/12/2026 · versão 7". Publicada à mão pelo Claude em 07/12, depois da versão 6 das 9h47.
- Notícias: as mesmas da versão 6 (coleta de 07/12, 9h36). Falharam Leste 2 (HTTP 403), Agência Ecclesia (HTTP 403) e ACI Digital (feed sem matérias).
- Instagram relido em 07/12 pela conta @opadrejoao no navegador do Mac, gravado no Supabase e levado ao ramo `dados` por `instagram.yml`: 37 perfis, 443 posts vistos, 153 na janela de 30/11 a 07/12, 29 curados em 17 paróquias, 12 perfis sem post na janela. Curadoria feita por `ferramentas/curar-instagram-0712.js` (uso único, fica como exemplo).
- Nova pauta **p49** (lançamento das Diretrizes Diocesanas para a Animação Bíblico-Catequética, 05/12, vista no Instagram da Paróquia de Fátima; o site da Diocese ainda não publicou). Sem rascunho. Última pauta: **p49**. Último rascunho: **r37**.
- Ramo `dados` ainda sem `estado-joao.json` e `estado-gaby.json`: 0 marcações fundidas.
- Testes: `testar.cjs abas`, `sync` e `coleta` passaram. O teste `coleta` usava um shortcode real e passou a usar um fictício. Não testado: sincronia real com tokens.
- Repositório público; Pages em https://comunicacao-diocese-uberlandia.github.io/ESCRITORIO/.

## 16. Identidade visual (decisão do Padre JP em 06/12/2026)
O Design System da Diocese de Uberlândia (DS 5.0.0) é o modelo de identidade visual de **todos** os projetos da Diocese. O pacote original está em `referencia/design-system-diocese-udi-5.0.0.zip`.
- Vale o que está em `no-site-agora/` (produção): `tema-udi-0.2.17/tokens.json` (cores, Mulish 400 a 700, marcas) e `tema-base-0.2.39/` (componentes, prefixo `vi-`). A pasta `documentacao-5.0.0/` (prefixo `du-`) é a documentação aprovada; quando difere, a produção vence.
- Esta página já usa as classes `vi-` e a paleta da produção. Ao mexer no visual, conferir contra o `tokens.json` da produção e não inventar cor, fonte ou componente.
- Sem emojis nos componentes, sem sublinhado, ícones Phosphor, sem CDN.
- Versão navegável (tokens, marcas, componentes com prévia), de uso do Claude em qualquer projeto: artefato "Design System · Diocese de Uberlândia" (https://claude.ai/artifact/UScGbeTRy7LrBmDuW25dEp), privado do Padre JP.

## 17. Repositório principal (06/12/2026)
O Padre JP definiu `comunicacao-diocese-uberlandia/ESCRITORIO` como o local principal **só deste projeto** (o escritório). Tudo do escritório vai para lá: `index.html`, `CLAUDE.md`, `dados/`, `ferramentas/`, `referencia/`. O `ESCRITORIO-COMUNICACAO` fica como histórico e não recebe mais versões.
- A página grava a sincronia nesse repositório (padrão do app em `GH.cfg.repo`) e no ramo `dados`.
- Em 06/12 o repositório novo estava vazio e pedia login (privado). Repositório privado muda duas coisas: GitHub Pages em organização gratuita só publica repositório público; e `ler-estado.js` precisa de credencial para `git fetch`. Decidido em 06/12: público.
- Em 06/12/2026 o repositório `ESCRITORIO` (o GitHub não diferencia maiúsculas: é o mesmo `comunicacao-diocese-uberlandia/escritorio`) estava vazio. Recebeu a versão 5 e as notas de `memoria/` (cópia do antigo repositório de memória, só o que é do escritório; Na Real, palestra e documentário ficaram de fora). O ramo `dados` foi criado a partir da `main`.

## 18. Atualização diária automática e aba Novidades (06/12/2026)
- Pedido do Padre JP (06/12, 23h56): no lugar de um botão, atualizar sozinho todo dia às 10h. Decisão anterior dele mantida: o robô coleta e o Claude cura.
- **8h41 de Brasília (11h41 UTC):** `.github/workflows/atualizar.yml` (agendado no GitHub) roda `ferramentas/coletar.cjs noticias`, tenta o Instagram com `varredura-instagram.cjs` e grava `coleta/ultima.json` no ramo `dados`. Fonte que falha fica marcada, nunca inventada. O GitHub pode atrasar agendamentos em alguns minutos. Também pode ser disparado à mão (workflow_dispatch).
- **9h47 de Brasília:** tarefa agendada do Claude ("Escritório: atualização diária") segue `ferramentas/prompt-atualizar.md`: lê a coleta, aplica as regras deste arquivo, monta, testa e publica a versão nova na `main`. O Pages põe no ar em cerca de 1 minuto, antes das 10h.
- Página: aba **Hoje > Novidades** mostra a última coleta (esconde o que já está no escritório e tira telefones das legendas). Não há botão de atualizar. Com token, lê pela API; sem token, por raw.githubusercontent.
- Fontes da coleta (lista em `ferramentas/coletar.cjs`): Vatican News, CNBB Nacional, CNBB Leste 2, site da Diocese, ACI Digital, Canção Nova, Aleteia, Agência Ecclesia. Portais católicos por decisão do Padre JP em 06/12. Dioceses vizinhas continuam fora (decisão de 20/11).
- Testes: `node ferramentas/testar.cjs coleta` (GitHub simulado, 8 verificações).
- Primeira coleta real (06/12/2026, 23h50, disparada pelo Claude, 1 min 30 s): 84 manchetes. Funcionaram Vatican News (50), CNBB (10), site da Diocese (2), Canção Nova (12) e Aleteia (10). Falharam: Leste 2 (HTTP 403), Agência Ecclesia (HTTP 403) e ACI Digital (o endereço de feed não trouxe matérias; achar o endereço certo). Não contornar os 403 trocando a identificação do robô.
- Instagram pelo GitHub: **bloqueado** (0 de 37 perfis). A versão mantém a data antiga do Instagram. Caminhos: rodar no computador do Padre JP, ou a API oficial (abaixo).
- Instagram oficial (indicado ao Padre JP em 06/12, nada construído): a API do Instagram com login do Facebook tem a Business Discovery, que lê legenda, tipo, link da mídia, data e curtidas de outras contas profissionais (empresa ou criador). Exige a conta profissional da Diocese ligada a uma Página do Facebook e um app da Meta. Contas pessoais de paróquias ficam de fora.
- Não testado: a primeira execução agendada (do GitHub e do Claude). Conferir em 07/12.

## 19. Instagram pela conta logada no Mac (07/12/2026)
- O Instagram bloqueia servidores (GitHub e nuvem), mas abre no navegador do app do Claude no Mac do Padre JP. Ele entrou com a conta **@opadrejoao** (dele, pouco usada, liberada para o projeto e para testes). A senha fica só com ele; o login fica salvo no navegador do app.
- Pedido dele: seguir **3 paróquias novas por dia** para não ter problema com o Instagram. Nunca curtir, comentar, mandar mensagem ou deixar de seguir. Em 07/12 seguiu: paroquiansragracasipanema, abadiadopatrimonio, padroeiradeuberlandia.
- `ferramentas/ler-instagram-navegador.js`: roteiro para o browser_repl do navegador do app. Lê os 37 perfis (12 posts por perfil, abre só os da janela de 7 dias), segue até 3 e grava a leitura na tabela `coleta_instagram` do Supabase do Padre JP (projeto `lyfhgpqerxokunkqhpoh`, criada com autorização dele em 07/12/2026; a chave usada é a pública, que só insere e lê essa tabela). Às 9h38 o robô `.github/workflows/instagram.yml` leva a leitura mais recente para `coleta/instagram.json` no ramo `dados`. Os dados não passam pela conversa e ninguém precisa de token. (A função `window.escGravarColetaIG` da página continua lá como alternativa, mas exige token no navegador.)
- Primeira leitura (07/12, ~9h): 37 perfis, 443 posts vistos, 153 na janela, 145 com legenda, 0 erros. Levou uns 10 minutos.
- Tarefa agendada "Escritório: leitura do Instagram", todo dia às 9h15, no Mac (precisa do Mac ligado e do app aberto). Se não rodar, a versão das 9h47 sai sem Instagram novo e diz isso.
- A pasta `Documentos/Escritorio` foi criada no Mac em 07/12 a pedido do Padre JP, mas a máquina de comandos do app não tem internet; a leitura é feita pelo navegador do app.

## 19b. Instagram sem o Mac (09/12/2026)
- Pedido do Padre JP: a leitura não pode depender do computador dele. Caminho novo: API oficial da Meta (Business Discovery) em `.github/workflows/instagram-api.yml` (dias úteis, 7h17) com `ferramentas/instagram-api.cjs`. Grava `coleta/instagram.json` no ramo `dados`, no mesmo formato da leitura pelo navegador.
- Precisa dos segredos `IG_TOKEN` e `IG_USER_ID` no repositório (configuração única na Meta, feita pelo Padre JP). Sem eles, o robô não faz nada e não dá erro.
- Limite: só lê contas profissionais (empresa ou criador). Contas pessoais aparecem em `erros` como "conta pessoal ou inexistente"; para elas, pedir à paróquia que mude para conta profissional (é grátis).
- Testado com API simulada (conta profissional, conta pessoal, token inválido, sem segredo). Não testado com a Meta de verdade.

## 20. Redesenho da Início e do menu (07/12/2026)
- Pedido do Padre JP (07/12, 16h15): uma lista só, sem abas repetidas. Menu: Início, Calendário, Festas, Novo pedido, Fontes, Perfis, Conexão. Saíram do menu: Para aprovar, Pautas do dia, Radar do Papa, Instagram, Centro e Museu, Diocese (clero e paróquias), Equipe e Crise. Os dados do clero e das paróquias continuam em `DADOS` para consulta; o código das telas antigas ficou (inativo). `#coleta` abre a leitura da coleta (sem aba).
- Início = agenda dos próximos 7 dias + lista única (`feedItens()`), ordenada por seção (Hoje e factuais, Próximos dias, Mais adiante, Ainda valem) e por importância. Cada cartão tem relevância, aprovar/ajuste/descartar e "O que fazer com isto" (destinos). Seções mostram 8/5 itens e "Ver mais".
- Validade: item com data de evento some 3 dias depois dela; sem data, vale 7 dias (rec. "sim") ou 4 dias a partir da data da pauta. Vencidas ficam num bloco recolhido. Factual do dia pesa mais que fila antiga.
- Posts de Instagram só locais (`loc`/`no`) não entram na contagem de "esperam decisão" e só aparecem com o filtro de tipo.
- Pendente: pôr `ev` (último dia) nos posts de novena/tríduo; sincronia automática sem token (decisão do Padre JP pendente).

## 21. Artefato do Claude com sincronia automática (07/12/2026)
- Pedido do Padre JP (07/12, 16h28): compartilhar com a Gaby como no projeto da rádio (artefato do Claude, convite por e-mail), sem token do GitHub.
- Artefato: "Escritório de Comunicação · Diocese de Uberlândia", slug `52306eb4-5647-4438-83f9-5bfe24bba5dc`, https://claude.ai/artifact/B9eUdkyia3w6mH1FrdqoLw. Declara `db` com leitura `view` e gravação `interact`. A Gaby precisa entrar como **Contribuidor**; como Leitora ela vê, mas não grava.
- A página detecta o banco (`claude.use('db')`). Com ele, cada pessoa grava `estado/estado-<slug>` com `{payload, quem, em}` (o mesmo JSON que ia para o ramo `dados`) e escuta o documento do outro em tempo real. Sem o banco (GitHub Pages), continua o caminho antigo por token.
- A página no artefato não alcança raw.githubusercontent nem a API do GitHub (bloqueio do artefato): a tela de coleta (`#coleta`) não carrega lá.
- A tarefa das 9h47 lê as decisões do banco (`db_query`, coleção `estado`) e publica o `index.html` também no artefato (passos 1 e 10 de `prompt-atualizar.md`).
- Testado com um banco simulado no Chromium (João marca, Gaby vê). **Não testado: o artefato real com duas contas.**

## 22. Destinos e avisos na rádio (07/12/2026)
- "O que fazer com isto" tem só: Site, Instagram: post, Instagram: vídeo, Rádio (pedido do Padre JP, 16h36). Valores antigos (`ig`, `fb`, `car`, `guardar`) ainda aparecem com o nome antigo.
- Ao marcar Rádio, o item ganha `dec.radio = {freq, ini, fim}`. `freq`: `todo` (todo dia até o fim; padrão para novena, tríduo), `alt` (dia sim, dia não, e sempre no último dia; padrão para venda, bazar, galinhada, festa, campanha e eventos a 2 dias ou mais), `uma` (uma vez; padrão para notícia do que já aconteceu). `ini` = hoje se a marcação for feita até as 14h (Brasília) num dia útil; depois das 14h, ou no fim de semana, o próximo dia útil (pedido do Padre JP, 07/12 17h02). `fim` = data do evento (`ev`), nunca antes de `ini`. As duas datas podem ser trocadas no cartão.
- Aba **Avisos na rádio**: resumão do dia (Hoje ou Amanhã) com tudo o que tem aviso nesse dia. Seções: Notícias (já aconteceu), Hoje, Amanhã, Ainda nesta semana, No fim de semana, Mais adiante. Itens da mesma paróquia vêm juntos (o grupo fica na seção do item mais próximo), mas o que já passou nunca se mistura com o que vai acontecer. Botão "Copiar o resumão" gera o texto corrido.
- Posts do Instagram precisam de `ev` (último dia do evento) para cair na seção certa. Em 07/12 foram postos à mão em 20 posts da `semana` e no `eventoItem`. A curadoria diária deve sempre pôr `ev`.
- Avisos só em dias úteis (segunda a sexta; pedido do Padre JP, 07/12 16h45: o centro de comunicação não tem expediente no fim de semana). Evento de sábado ou domingo tem o último aviso na sexta. "Dia sim, dia não" alterna entre os dias úteis. Na aba, os botões são o dia útil atual e o seguinte.
- Na Início, um cartão decidido continua visível até trocar de filtro ou de aba, para dar tempo de escolher a frequência.

## 23. Aprovar = relevante; motivo ao descartar; Instagram com post ou vídeo (07/12/2026, 16h47)
- A marcação separada de relevância saiu dos cartões. Aprovar grava `rel = 'rel'` sozinho. Descartar abre "Por que não?" com Só local (`loc`), Não vale (`no`) ou um motivo escrito (`rel.n`).
- "O que fazer com isto": Site, Instagram, Rádio. Clicar em Instagram abre a escolha Post (foto ou carrossel) ou Vídeo (Reels), um ou os dois (`igpost`, `igvideo`). Item descartado não mostra destinos.

## 24. Bloco do programa (07/12/2026, 17h05)
- Cada aviso de rádio tem `radio.bloco`: `destaque` (meio do programa; padrão para Papa e notícias do Vatican News, CNBB e Santa Sé) ou `recados` (recados paroquiais no último bloco; padrão para o resto: paróquias, comunicados, site da Diocese, Centro e Museu). `radio.audio = true` marca "tocar o áudio do Vatican News" (padrão quando a fonte é Vatican News; conferir se a matéria tem áudio).
- O resumão sai em dois blocos: "Meio do programa: destaques" e "Último bloco: recados paroquiais", cada um com as seções de tempo e o agrupamento por paróquia. No texto copiado, item com áudio vem com [ÁUDIO] e o link da matéria.

## 25. Texto pronto para ler no NA REAL (07/12/2026, 17h26)
- `DADOS.locucao[id] = {t, conv?, int?}`: `t` é o texto que a Gaby lê; `conv: 1` marca convite para algo com data (depois de `ev` não vai mais ao ar); `int` são falas opcionais com o Padre JotaPê, só em notícia diferente. 50 textos escritos em 07/12 por `ferramentas/locucao-0712.js` (uso único, serve de modelo).
- Estilo: linguagem de rádio do NA REAL (humano, simples, direto, acolhedor), só o que a fonte traz, data com dia da semana e número (o aviso se repete, então nunca "hoje" ou "amanhã" no texto), sem telefone de pessoa física, sem nome de criança. Item sem dado essencial (ex.: inscrições sem dizer o evento) fica sem texto.
- O resumão traz a abertura de cada bloco, os textos, o áudio do Vatican News marcado e, nos recados com 3 itens ou mais, um fechamento opcional com interação ("Que bom ver tantos eventos na nossa Diocese…"). Item sem texto aparece com aviso e o resumo. Textos iguais (rascunho e post de origem) saem uma vez.
- Recado de paróquia **sempre** diz qual é a paróquia, e a comunidade quando for o caso: "Na Paróquia X, a Comunidade Y, no bairro Z…" (pedido do Padre JP, 07/12 17h46: há comunidades com nome repetido, como Santa Rosa de Lima e Santa Luzia). `montar.js` avisa quando o texto de um post não cita a paróquia.
- O r19 dizia "Comunidade Santa Rosa de Lima"; o post de 05/12 da mesma paróquia diz Comunidade Imaculada Conceição (Pacaembu), da Paróquia Santa Rosa de Lima. O texto de rádio segue o post de 05/12.
- A curadoria diária deve escrever `locucao` para todo item novo que possa ir para a rádio.

## 26. Agrupamento inteligente por tema (07/12/2026, 17h55)
- Pedido do Padre JP: notícias parecidas (várias festas da Imaculada, várias novenas da mesma devoção) juntas, sem misturar e sem deixar nenhuma de fora; agrupar por data, paróquia e tema.
- `DADOS.temas[chave] = {nome, abre}` e, em `locucao[id]`, `tema` e `tc` (texto curto usado dentro do tema, sempre com a paróquia). No resumão, um tema com 2 itens ou mais no mesmo lado (já aconteceu / vai acontecer) vira um quadro com o nome do tema, a frase de abertura da Gaby e um aviso por paróquia. Com 1 item só, vale o texto normal.
- Ordem no resumão: Notícias (já aconteceu), Hoje, Em andamento (campanhas e convites sem data: `conv` sem `ev`), Amanhã, Ainda nesta semana, No fim de semana, Mais adiante. Tema e paróquia ficam na seção do item mais próximo.
- Na Início, itens do mesmo tema ficam lado a lado na mesma seção e levam o selo do tema.
- Temas de 07/12: imaculada, desatadora, jubileus, natalsolidario, natalcomunidades, assembleias, angelus, presepio. A curadoria diária deve reaproveitar ou criar temas (ex.: Santa Luzia, galinhadas, Natal) sempre que houver 2 itens ou mais parecidos.

## 27. Frequência da sincronia (07/12/2026, 18h59)
- A página não gasta tokens do Claude ao sincronizar: é o navegador falando com o banco do artefato (ou com o GitHub). O Claude só roda nas duas tarefas agendadas de dias úteis (9h15 Instagram no Mac, 9h47 atualização) e quando alguém conversa com ele.
- Mesmo assim, a pedido do Padre JP: no artefato, as marcações chegam em tempo real e a consulta de segurança passou de 20 s para 5 min. Sem o banco (GitHub Pages com token), continua a cada 20 s.

## 28. Datas nos cartões e validade curta (10/12/2026)
- Pedido do Padre JP: ver em cada item a data do post, o dia em que o Radar o identificou e até quando ele vale. Cada post de `semana` tem `visto` (AAAA-MM-DD, dia da curadoria). A curadoria diária deve sempre gravar `visto` = hoje e `ev` (último dia do evento) nos posts novos, e o resumo deve trazer a data.
- Validade: ver regra 12. Código em `index.html`: `VALID_NOT`, `VALID_ALTA`, `VALID_CONV`, `ehAlta`, `validoAte`, `datasHtml`.
- Leitura do Instagram passou de 6 para 10 posts por perfil (`LIMITE_POSTS` em `ler-instagram-navegador.js`): em 09/12, 5 perfis bateram no teto de 6 e ficaram posts de fora.

## 29. Portão de economia da tarefa diária (10/12/2026)
- Decisão do Padre JP: a tarefa das 9h47 só gera versão quando há novidade. Passo 0 de `prompt-atualizar.md`: `resumo-coleta.js` termina com `DECISÃO: SEGUIR` ou `DECISÃO: PARAR`. Com PARAR (nada novo, ou versão de hoje já publicada), a tarefa só atualiza `avisos.html` (seção 30) e encerra, sem montar nem publicar o escritório. Marcações de João e Gaby não exigem versão: chegam pelo banco do artefato.
- Instagram: até 3 posts por paróquia (seção 7). Versão 13 publicada à mão em 10/12 com 3 posts a mais da leitura de 09/12 (Pe. Joéds 22 anos em 11/12, novena de Guadalupe, programação do Santuário Aparecida).

## 30. Página pública dos locutores (10/12/2026)
- Pedido do Padre JP: os outros locutores da rádio precisam das notícias da Diocese e não têm conta no Claude. Página pública, só de leitura: https://comunicacao-diocese-uberlandia.github.io/ESCRITORIO/avisos.html
- Gerada por `ferramentas/gerar-avisos.cjs`: roda o próprio `index.html` no Chromium com só as decisões **aprovadas** marcadas para a rádio, lê a aba Avisos na rádio (dia útil atual e seguinte) e grava `avisos.html` leve, sem a fonte embutida e sem os nomes "Gaby" e as interações. Aviso com `[A CONFIRMAR]` não sai. Rascunho, pendência e o resto do escritório não aparecem.
- Atualiza na tarefa das 9h47, mesmo quando o portão diz PARAR. O que for aprovado depois entra na próxima atualização.
