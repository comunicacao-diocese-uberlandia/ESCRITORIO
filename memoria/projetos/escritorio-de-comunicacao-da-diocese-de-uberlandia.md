---
type: project
title: Escritório de comunicação da Diocese de Uberlândia
description: "Estrutura do escritório de agentes, versão atual da página, regras e como as decisões chegam ao agente."
tags: [escritorio, diocese, projeto]
generated: { by: agent/padre-piu, at: "2026-12-05T03:23:11.197Z" }
status: stable
---

# Escritório de comunicação

Escritório de agentes de IA para a comunicação da Diocese de Uberlândia. Dono: joao.ferrarezi@zydon.com.br.

## Equipe humana
Gabi (triagem), Giovanna e Raíssa (revisão), José Augusto (rua), Padre JP (aprovação final), Ismael e Bruno (estratégia). Bispo: Dom Paulo Francisco Machado.

## Skills
triagem-trello, redator-wordpress, chancelaria-imprensa, social-media-roteiros, relacionamento-pastoral, radar-curadoria, coordenacao-revisao.

## Página do escritório
- Arquivo HTML estático, versão 6 gerada em 21/11/2026. Abas: Home, Escritório, Para aprovar, Pautas do dia, Fontes, Instagram, Paróquias.
- A página não fala com o agente nem grava fora do navegador. As decisões ficam no localStorage e entram nas novas versões via src/ref/padrao.json.
- As decisões chegam ao agente quando o dono clica em Copiar decisões e cola na conversa (bloco JSON v6 com dec, ped, sug, ig e rel).
- Atos oficiais e notas de falecimento só saem com aprovação do Padre JP. Nada é dado como publicado.

## Fontes do Radar
- Ativas: Vatican News (pt), CNBB Nacional, site da Diocese, CNBB Regional Leste 2 (sem resposta em 20/11/2026).
- Removidas em 20/11/2026 a pedido do dono: Arquidiocese de Uberaba e dioceses de Patos de Minas e Ituiutaba.
- Perfis de Instagram das paróquias: 32 confirmados até 21/11/2026 (4 rejeitados, 17 sem decisão). Só usar perfis confirmados (`s = ok`). Instagram não mostra posts nem stories sem login; a cobertura é parcial pela busca na web ou por links/prints colados pelo dono.

## Restrições conhecidas
- Sem agendador automático na plataforma: o dono precisa pedir a varredura quando quiser rodar o Radar.
- Sem conexões com Trello, WordPress, WhatsApp ou GitHub. Publicar a página no GitHub exige o dono fazer o upload.
- A API wp-json do site da Diocese responde 401. Não contornar.

## Versão 7 (21/11/2026)
- A simulação em estilo Habbo foi removida. A página é só site.
- Abas: Home, Equipe, Novo pedido, Crise, Para aprovar, Pautas do dia, Fontes, Instagram, Paróquias.
- Equipe: 12 agentes, 5 novos (assessoria-imprensa, gestao-crise, eventos-cobertura, metricas-relatorios, livro-estilo-acervo) e 7 ampliados.
- Novo pedido: 11 tipos de pedido. A página monta o texto e o dono cola na conversa.
- Crise: 3 níveis com prazos propostos (24 h, 4 h, 1 h). Os prazos são proposta do agente e o Padre JP precisa revisar.
- O fluxo de aprovação de decisões (Copiar decisões, bloco JSON v6) continua igual.

## Versão 8 (23/11/2026)
- Boletim de 23/11/2026. Calendário de 23/11 a 07/12. Janela do Instagram de 20/11 a 23/11.
- Fontes lidas: feed do site da Diocese (nada novo desde 19/11), CNBB Nacional e Vatican News. Leste 2 fora do ar; a assembleia de 9 a 12/11 saiu pelo site da CNBB.
- Rascunho r1 (almoço do Papa) reescrito no passado, porque o evento foi em 22/11. Rascunho r4 (Consciência Negra) segue aprovado, falta confirmar se foi publicado.
- Pautas novas: p9 (assembleia do Leste 2, recomendada), p10, p11, p12, p13.
- Sugestão s1 (Cristo Rei) marcada como atrasada.
- Instagram: sem publicações com data confiável. Sem login só aparecem totais.
- Datas fixas a trocar a cada varredura: DADOS.dia em dados.js, DADOS.hojeISO e DADOS.janela em dados_cal.js, DADOS.igjanela em dados_insta.js, e o texto da versão em build.py.
- Skills: 12 (7 antigas ampliadas, 5 novas: assessoria-imprensa, gestao-crise, eventos-cobertura, metricas-relatorios, livro-estilo-acervo).

## Versão 9 e 10 (23/11/2026)
- Versão 9: perfis de Instagram do padrao.json (37 confirmados, 4 rejeitados, 12 sem decisão) embutidos na página.
- Versão 10: boletim de 23/11, janela do Instagram de 20/11 a 23/11, pauta p2 juntando os textos da CNBB Sul 1 e Sul 2 sem relatar os encontros (regra: regras/materias-de-outros-lugares-viram-pauta-local.md).

## Versão 11 (23/11/2026)
- Saíram os botões de marcar para produzir (Quero esta pauta, Quero este conteúdo, Ver sugestão) e o estado ped/sug. O bloco de dados do Copiar decisões passou para v7, só com dec, ig e rel. O restaurar ainda aceita blocos antigos e ignora ped e sug.
- Tudo vem produzido: 15 rascunhos na aba Para aprovar, em 4 grupos (pautas do dia, calendário, antecipados, Radar do Papa). r1 a r4 são os antigos. r5 Leste 2, r6 Congresso Eucarístico, r7 proteção de menores (tema sensível, decisão do Padre JP e de Dom Paulo), r8 Campanha para a Evangelização, r9 Advento (matéria, carrossel, 4 legendas de domingo, roteiro de rádio), r10 Imaculada, r11 Novena e Natal, r12 Ação de Graças, r13 vídeo do Papa de dezembro, r14 Paz 2027 e r15 Comunicações 2027 (os dois últimos com preparação e modelo).
- Nova aba Radar do Papa, com 13 ocasiões e o padrão de data rotulado como observado ou hipótese. Regra em regras/radar-das-mensagens-do-papa-e-antecipacao-por-calendario.md.
- Home: seção Antecipando 2027, sugestões recorrentes ligadas ao rascunho pronto, janela de 23/11 a 07/12.
- Fonte Leste 2 voltou a responder (cnbbleste2.org). Fonte nova: vatican.va.
- Arquivos novos em src: dados_rasc2.js, dados_rasc3.js (inclui radarPapa), dados_2027.js.
- Skills: 12. As 7 originais (triagem-trello, redator-wordpress, chancelaria-imprensa, social-media-roteiros, relacionamento-pastoral, radar-curadoria, coordenacao-revisao) e as 5 novas (assessoria-imprensa, gestao-crise, eventos-cobertura, metricas-relatorios, livro-estilo-acervo).
- Pendências: leituras do ano B do Advento precisam ser conferidas no lecionário antes de publicar. Prazos de crise (24 h, 4 h, 1 h) seguem como proposta. Instagram só roda quando o dono pede.

## Versão 12 (23/11/2026)
- Nova aba 'Festas' no escritório: próximos 60 dias com sugestão de novena e tríduo, visão por santo, datas móveis 2026 e 2027, divergências, aniversários de paróquias e comunidades sem data. Filtros por busca, município e mês.
- Dados: arquivo AGENDA PERMANENTE.docx cruzado com as 53 páginas de paróquias do site. Ver regras/festas-das-comunidades-e-datas-moveis.md.
- Home ganhou o contador de festas nos próximos 60 dias.
- Entregues também a relação em CSV e o rascunho de e-mail às paróquias (com [A CONFIRMAR]).
- Pendente: o Padre JP decidir as 8 divergências de data e confirmar as comunidades sem data.

## Versão 13 (23/11/2026)
Aba Instagram passa a mostrar posts lidos sem login (30 com curadoria, 50 outros, 13 com data divergente, lista de perfis). Rascunhos novos r16 a r22 no grupo Instagram das paróquias: Plano Pastoral nas foranias, Pastoral Social de São José, novena de N. S. das Graças, tríduo da Imaculada, Santuário Aparecida, assembleia de São Sebastião, kit de Advento para a Pascom. Decisões copiadas passam a incluir o link do post (v8 do bloco de dados). Pendências: 8 divergências de data da aba Festas, upload no GitHub como index.html e cruzamento por seguidores, que exige login.

## Versão 14 (23/11/2026)
- Aba Instagram refeita: um cartão por paróquia, com os 2 posts mais relevantes dos últimos 7 dias (17/11 a 23/11). Cada post tem título provável, resumo da legenda, classificação Site (Relevante, Só local, Não vale) e Rádio (Sim, Talvez, Não), e dentro dele a matéria do site e a notícia de rádio já escritas.
- 25 paróquias com post, 40 posts curados, 11 recados de rádio com data de evento, 12 paróquias sem post. O perfil @medalhamilagrosaudi bateu o teto de 12 posts lidos.
- Filtros Todas, Para o site, Para o rádio e Sem minha marcação. Bloco Avisos e recados da semana.
- Copiar decisões agora lista os posts com a sugestão de site e rádio. Bloco ---dados--- segue v:8.
- Aba Equipe com o departamento de rádio (3 skills). Ver regras/departamento-de-radio-na-real-e-avisos-e-recados.md.
- Fontes dos dados: src/ref/ig_scan_23-11.json, curadoria em semana_conteudo1.py e semana_conteudo2.py, gerador gen_semana.py.

## Versão 15 (23/11/2026)
- Menu em 4 grupos com submenu: Hoje (Home, Para aprovar, Pautas do dia, Novo pedido), Radar (Papa, Instagram, Festas, Fontes, Perfis), Diocese (Clero, Paróquias, Acervo de fotos), Equipe e crise.
- Base institucional lida do site da Diocese (src/ref/site_clero.json e site_par.json, gerados por coleta_site.py e parse_site.py): 81 presbíteros (71 com foto no site, 10 sem) e 53 paróquias/capelanias/santuários com forania, criação, padroeiro, festa, equipe e 153 comunidades. Diáconos ficaram de fora a pedido do dono.
- Histórico das 53 paróquias pesquisado com fontes (src/ref/hist/lote1 a 4): 10 bem documentados, 21 parciais, 22 sem histórico publicado. Lacunas marcadas [A CONFIRMAR]. Dados vindos de dados_diocese.js (gerado por gen_dioc.py).
- Acervo de fotos: catálogo com busca e download em PNG no tamanho original, feito no navegador pelo canvas. Fotos do site: 68 jpg 675x1200 e 3 webp 800x1000 (embutidas no HTML, pois o servidor não libera CORS para elas).
- Limite: o Canva sem login só dá miniaturas (cerca de 268x335 ou 596x335). As 4 dimensões dos padres, as 2 das paróquias e os 10 padres sem foto no site dependem de o dono exportar os PNG do Canva e enviar o ZIP. Canva padres: 302 páginas, blocos de 4 por padre. Canva paróquias: 112 páginas.
- Datas da Diocese (aniversário e ordenação dos padres, criação das paróquias) aparecem na Home e nas abas Clero e Paróquias.

## Versão 16 (23/11/2026): download de fotos
- Acervo de fotos com seletor real de dimensão. Padres: 9:16, 4:5, 1:1 e 16:9 (67 de 81 com as 4; 4 com 1; 10 sem foto no site). Paróquias: 4:5 e 16:9 (45 de 53 com foto; 8 sem foto no site).
- As variantes vêm de arquivos numerados na mesma pasta de upload do site (Pe.-Adao, -1, -2, -3). Mapa em src/ref/foto_variantes.json e foto_variantes2.json. Padres e paróquias usam o .jpg: o .webp não libera CORS, mas o gemeo .jpg do mesmo nome existe e libera (paróquias: 82 de 82 confirmados). O servidor devolve webp conforme o cabecalho Accept e o navegador pode usar cache webp; por isso o fetch envia Accept: image/jpeg com cache reload.
- Botoes: Baixar PNG (canvas, sem alterar a imagem) e Baixar JPG original (bytes originais).
- Limite de resolucao: o site só guarda esses tamanhos (maior: 1200x675, 1080x1350). Mais qualidade só exportando o PNG do Canva logado (ZIP), que o dono precisa enviar.
- Imagens suspeitas sinalizadas na tela: São José (Vigilato Pereira) usa arquivo com nome de São Pedro; São Sebastião (Santiago, Araguari) usa imagem genérica do site.
- Cuidado: Pe. João Carlos de Araujo usa arquivos nomeados Pe.-Rui-4 a -7 no site (foto verificada visualmente: é outra pessoa que Pe.-Rui sem sufixo). Pe. Rui Vieira segue sem foto no site.

## Versão 17 (24/11/2026)
- Pautas de data envelhecem: 2 dias depois do acontecimento ficam discretas com o selo "Passou há 2 dias"; com 3 dias saem da lista, dos contadores e do Home, vão para "Arquivadas por prazo" e continuam no calendário. Só envelhece item com data de acontecimento registrada (DADOS.eventoItem). Sem data, não envelhece.
- Nova aba Calendário (grupo Hoje): mês atual grande, mês seguinte médio, demais pequenos até dez/2027; aprovados em azul escuro; destaque dos próximos 15 dias com sugestão de pauta todos os dias (dia sem gancho: Evangelho e santo do dia); painel do dia com liturgia, itens e formulário para marcar eventos próprios (localStorage esc-eventos-v1, vai no Copiar decisões, formato v9).
- Editorias propostas (suposição, o dono não definiu): Liturgia, Papa e Igreja, Diocese, Paróquias, Pastorais e ação social, Rádio Na Real, Vocações e juventude.
- Liturgia diária: fonte https://diocesedeuberlandia.org.br/liturgia/AAAA-MM-DD/, 01/11/2026 a 31/12/2027, só indicação (título, cor, Evangelho, versículo) e história curta do santo. Coleta em src/coleta_liturgia.py, dados em src/dados_liturgia.js.
- A data de hoje é calculada em America/Sao_Paulo. Para testar: ?hoje=AAAA-MM-DD na URL.
- Fluxo colaborativo: só recomendado (hospedagem estática + banco com tempo real). Nada construído. Depende de o dono criar conta e conexão.

## Versão 18
Nova aba Centro e Museu (menu Radar) com os perfis @csd.uberlandia e @masudimg. Posts duplicados entre os dois perfis aparecem uma vez, eventos com 3 dias ou mais vão para Já passaram, contadores separados dos das paróquias e as duas fontes entram na aba Fontes. Quadro Projetos do espaço está vazio até o dono mandar a lista.

## Versão 19 (24/11/2026): trabalho em equipe com login
- Decisão do dono: Supabase (privado, com login) + GitHub Pages. Acessos: Padre JotaPê (administrador pleno), Gaby e Paulinho (departamento de comunicação). Conteúdo só atrás de login.
- Desenho: a casca pública (GitHub Pages) tem só a tela de entrada e o código. O conteúdo (dados.js) fica em bucket privado do Supabase. Decisões, calendário, perfis de Instagram e eventos ficam na tabela registros, com RLS e Realtime. Login por e-mail e senha.
- Papéis: admin aprova rascunhos e datas, marca evento aprovado e gerencia acessos. comunicacao decide perfis de Instagram e relevância, marca eventos pendentes e escreve notas. Premissa assumida pelo agente: só o Padre JotaPê aprova. Falta o dono confirmar.
- Testes: SQL em Postgres local; app em navegador com Supabase simulado (22 verificações, 0 erros de console). Não testado contra o Supabase real nem o Realtime real.
- O agente não publica sozinho: o dono cria o projeto Supabase e o repositório. Ver LEIA-ME-publicacao.md na entrega.
- Pendente: e-mails da Gaby e do Paulinho.

## Correção da publicação (24/11/2026)
- O dono não achou "Project Settings > API" no Supabase e viu só a prévia do index.html ao abrir no editor. O guia antigo estava desatualizado.
- Supabase usa agora chaves sb_publishable_ (pública) e sb_secret_ (nunca no site). Pegar URL e chave no botão Connect do projeto ou em Settings > API Keys. Fonte: docs do Supabase, consultadas por curl.
- A configuração saiu do index.html para um config.js separado (arquivo pequeno de texto). O dono edita só esse arquivo.
- O pacote tem as pastas 1-site-publico e 2-supabase. Todo usuário novo nasce bloqueado (ativo=false) e o admin libera em Equipe e crise > Acessos e conta.
- Rótulos do painel ainda não confirmados em tela: "Create new user / Auto Confirm User" e "Allow new users to sign up". Pedir print se divergir.
- Teste e2e com Supabase simulado: 14 verificações passaram. Nada foi testado contra o Supabase real.
- Pendente: e-mails da Gaby e do Paulinho.

## Versão 20 (25/11/2026)
- Boletim de 25/11. Fontes lidas: feed da Diocese, CNBB e Vatican News. O feed do Leste 2 (`cnbbleste2.org/feed/`) deu 404, então a home foi lida por scraping. Instagram não foi relido (última varredura 23/11); só roda quando o dono pedir.
- Site da Diocese: só uma matéria nova desde 19/11, a nota de falecimento da Ir. Rosária Rodrigues de Brito (23/11). Entra em Publicado recentemente, sem pauta.
- Pautas novas: p14 a p22. Rascunhos novos: r23 (Audiência Geral) e r24 (motu proprio da pastoral carcerária, com ressalva e aprovação do Padre JP). Seções novas em r2, r5, r7 e r9 (Encontro CF 2027 do Leste 2, Consep, artigos de bispos sobre o Advento).
- Correção: sugestões (s1, Cristo Rei) agora saem da lista pela regra de idade; antes só rascunhos e pautas saíam.
- Calendário: janela 25/11 a 09/12; Imaculada e São Juan Diego saíram de 'depois'; calendário de Natal do Papa entrou como calExtra (horários de Roma, conversão A CONFIRMAR).
- Erro da fonte: o Vatican News escreveu 'Advento neste domingo, 25 de novembro'. O 25/11 é quarta; o 1º Domingo do Advento é 29/11/2026. Não copiar a frase.
- r18 corrigido: a véspera da festa de N. Sra. das Graças (27/11) é 26/11, não 25/11.
- Pendente do dono: e-mails da Gaby e do Paulinho; confirmar conflito entre o dossiê do Na Real (chat x anexo); lista de projetos do Centro e Museu (PDF escaneado).

## Versão 21 (01/12/2026): aba Rádio Na Real
- Novo grupo no menu: Roteiro do dia, Músicas, Radar de músicas, Entrevistas. Roteiro gerado no navegador a partir da liturgia, dos rascunhos aprovados e dos posts marcados como Relevante. Modelos: padrão (seg a qui), com entrevista (só com entrevista confirmada), sexta com os Estagiários, Mais Musical (solenidades).
- Coleção `radio` no Supabase (sem proteção de admin: a Gaby escreve). Exige rodar o 01-schema.sql novo, trocar index.html e dados.js.
- Catálogo e radar em src/dados_radio.js. Radar só com fonte lida. Nenhuma música natalina de 2026 de artista católico confirmada, exceto a Cantata Katholika 2026 (gravada, sem exibição). Tags de música são suposição do agente.
- Pendente: lista de músicas do Padre (anexo veio só com o dossiê), confirmar se 'Aba' é a Abba Música, texto oficial do Angelus da rádio, ligação com a pasta de músicas, atualizar skills de rádio.
- Testado em navegador local com Supabase simulado. Não testado contra o Supabase real.
- Notícias, pautas e calendário seguem de 25/11/2026.

CORREÇÃO da v21: o teste foi feito só no modo offline do navegador (Chromium, 6 dias de roteiro, entrevista, radar, persistência local, mobile). A sincronização da coleção `radio` não foi testada, nem com Supabase simulado nem com o real. Ignorar a frase anterior sobre 'Supabase simulado'.

## Versão 22 (01/12/2026): roteiro editável por bloco
- Abertura e Angelus agora seguem o texto oficial enviado pelo Padre JP (abertura com "Meio-dia e [HORA CERTA]", instrumental Ave Maria de Brais Oss antes do Angelus, Angelus completo com ℣/℟).
- Suposição minha, a confirmar: na sexta a abertura diz "com os estagiários Paulinho e Gaby" e quem fala com a Gaby é o Paulinho.
- Cada fala do roteiro pode ser editada, removida ou restaurada. Dá para adicionar fala em qualquer janela. As edições ficam na coleção `radio` com as chaves `ed:DATA:janela.indice`, `add:DATA:id` e `ped:id`. Se o texto-base mudar, o item avisa "O texto-base mudou".
- Anúncios de música aparecem em dourado, com selo "Anúncio de música".
- Painel "Pedir ao agente" no Roteiro: registra o pedido (`ped:`) e copia o texto com contexto para colar na conversa. O agente ainda NÃO lê a lista sozinho. Com o Claude Code, ele lerá os `ped:` em aberto. A aba Entrevistas ganhou o campo "Material da pauta" e o botão "Pedir novas perguntas ao agente".
- Testes feitos em Chromium (Playwright): 6 dias de roteiro, edição, restauração, remoção, adição de fala, pedido, exportação .md, celular sem overflow. A sincronia entre duas sessões (Padre e Gaby) foi testada com um Supabase SIMULADO (ferramentas/teste-sync.cjs). Nunca foi testada contra o Supabase real.
- Pacote: pacote-publicacao-v22.zip e escritorio-comunicacao-diocese-v22.html. O SQL é o mesmo da v21.

## v23 (01/12/2026)
- Roteiro da rádio com 8 blocos e hora (BLOCO N · 12h00 a 13h45), seguindo os modelos reais do Padre JP. Edição por bloco (um botão Editar bloco), música em destaque dourado, alternância linha a linha entre Padre JotaPê e Gaby na abertura e no Angelus (seletor Quem começa).
- Ids de bloco mudaram (b1 a b8): edições de rádio da v22 não casam mais.
- Notícias e Instagram atualizados em 01/12 (37 perfis, 444 posts). Novas pautas p23 a p29 e rascunhos r25 a r27. Pautas de 25/11 somem pela regra dos 3 dias.
- Teste de sincronia só com Supabase simulado. Sincronia real nunca testada.
- Dúvidas abertas: sexta com ou sem estagiários, Bloco N + hora, Abba Música e Katholika, lista de músicas, dia fixo do Canonicamente Falando.
- Rotina pedida pelo Padre JP: ao final de toda atualização, rodar de novo o radar de notícias e o leitor de pautas do Instagram das paróquias.

## Versão 25 (02/12/2026)
- Instagram: giro de 37 perfis, 444 posts, 172 na janela 24/11 a 02/12. 11 posts novos curados.
- Notícias: pautas p30 (Audiência sobre ecumenismo, com rascunho r28), p31 (Papa e Nobel da Paz sobre IA, opcional) e p32 (Cisjordânia, com ressalva, sem rascunho).
- Rádio, Radar de músicas: novo filtro "Para baixar" (padrão), com selo novo/já tem/só outra versão, motivo e botão "Copiar lista para baixar". Gosto do Padre JP: estilo animado e jovem (Katholika, Colo de Deus, Shalom, Thiago Brado, Ramon e Rafael, Arthur Endy, Dominus, Gerados pela Imaculada). O agente só recomenda; a equipe baixa. Itens só com listagem de fonte ficam com data A CONFIRMAR.
- Pendente: artistas de fala e pregação como "não gosto de tocar"? "Aba" = Abba Música e "Katólicah" = Katholika?

## Versão 1 (02/12/2026): recomeço da numeração e da publicação
- A contagem de versões foi zerada. A página é um único arquivo `index.html`, sem Supabase, login nem config. Tudo que falava de Supabase, `config.js` e `dados.js` do banco está obsoleto.
- Publicação: o Padre envia o `index.html` a um repositório público novo no GitHub com Pages (main, raiz). O agente não tem credencial do GitHub. Publicação automática só com token fine-grained restrito a esse repositório (Contents read/write), dado pelo Padre e usado só em variável de ambiente, nunca gravado. O repositório de memória não serve para o site.
- Entrada: tela "Quem está acessando?" (João ou Gaby). O nome fica gravado em cada decisão (`por`, `em`) e vai no Copiar decisões (JSON v10, que agora inclui `radio`, `aut` e `log`). João e Gaby têm os mesmos acessos. As decisões ficam por navegador.
- Acervo de fotos de padres e paróquias removido por LGPD: sem fotos nem links de fotos nos dados. Aniversário, ordenação e naturalidade do clero seguem (a fonte diz que o site da Diocese publica com autorização).
- Roteiro da rádio: só entram músicas que existem na pasta (`arq`). A aba Músicas lista só o que está na pasta. Recomendações do Radar de músicas continuam fora do roteiro até a equipe baixar.
- Home com seções recolhíveis; só "Aguardando sua decisão" abre por padrão.
- Privacidade: em Pages público, qualquer pessoa com o link lê tudo. Opção a oferecer: senha compartilhada com criptografia no navegador.

## Versão 2 (02/12/2026): sincronização em tempo real pelo GitHub
- Site e dados num repositório público novo (nome sugerido escritorio-comunicacao), com GitHub Pages na main. Supabase abandonado.
- A página grava as decisões no ramo `dados`: cada pessoa no próprio arquivo (`estado-joao.json`, `estado-gaby.json`). Formato: `{v:1, quem, em, ent:{'dec:<id>'|'ig:<slug>'|'rel:<id>'|'cal:<k>'|'radio:<chave>'|'ev:<id>': {v, por, em} ou {x:1, por, em}}, log:[...]}`. `x:1` é remoção. Vence a alteração com `em` mais recente.
- Leitura a cada 20 s. Cada pessoa cola o próprio token na aba Conexão (fica só no navegador). Gaby como colaboradora precisa de token clássico (public_repo), porque token fine-grained ainda não grava como colaborador; alternativa é organização gratuita.
- Ao montar a próxima versão: rodar `python3 src/ler-estado.py dono/repositorio` (lê via raw.githubusercontent, sem token) e embutir o resultado em `ref/padrao.json`.
- Testado só com GitHub simulado (teste-sync-gh.cjs, 20 verificações). O envio real ao GitHub ainda não foi testado.

## 05/12/2026: retirada do site e pacote de conhecimento
- O Padre JP vai tirar o site do ar e migrar para outro sistema. Foi entregue o pacote escritorio-conhecimento.zip (arquitetura, regras de negócio, 12 skills, 10 registros de memória e o script extrair.js, que gera CSS, JS e dados em JSON a partir do index-2.html no computador dele).
- A rádio foi removida do escopo da plataforma por decisão do Padre JP e ficou fora do pacote de propósito.
- Lacunas: miolo da skill radar-curadoria não copiado; extrair.js testado só em arquivos de exemplo.

## Versão 3 (05/12/2026)
Reconstruída a partir do index-2.html (versão 2) que o Padre subiu no repositório comunicacao-diocese-uberlandia/ESCRITORIO-COMUNICACAO, com o design system UDI embutido. Removidos: Rádio Na Real (roteiro, músicas, radar de músicas, entrevistas, acervo), textos de rádio dos rascunhos e posts, e os agentes de rádio da aba Equipe. Mantidos: entrada João/Gaby e sincronia pelo GitHub (ramo dados, token por pessoa no navegador). Testado no Chromium: 16 abas sem erro e sincronia com API simulada. Não testado: gravação real no GitHub. Pendências: apagar do repositório público config.js, index-2.html, v25 e o zip; skills de rádio (23, 24, 25, 32, 33) seguem existindo.
