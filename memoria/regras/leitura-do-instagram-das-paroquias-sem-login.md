---
type: regras
title: Leitura do Instagram das paróquias sem login
description: "Como o agente lê os perfis públicos de Instagram das paróquias, limites e regra da data."
tags: [instagram, radar, varredura, paroquias]
generated: { by: agent/padre-piu, at: "2026-12-05T04:53:16.154Z" }
status: stable
---

# Leitura do Instagram das paróquias sem login

Estratégia (23/11/2026): curl e espelhos não funcionam. Um navegador real (Playwright/Chromium headless) abre perfil público sem login, lista os 12 posts mais recentes e abre cada um. Cada post traz data (time datetime), legenda (meta og:description), curtidas; o perfil traz seguidores.
Coletor: escritorio/ferramentas/varredura-instagram.cjs. Uso: node varredura-instagram.cjs perfis.json saida.json [dias=3] [concorrência=4]. perfis.json = [{slug, handle}], gerado dos perfis com s:ok em src/ref/padrao.json. Requer playwright em /tmp/pw e libs do sistema (reinstalar a cada sessão). Dura cerca de 8 minutos para 37 perfis. Manter 4 workers e pausas para não ser bloqueado.
Regra da data: usar a data de criação decodificada do shortcode (alfabeto A-Za-z0-9-_, n=base64(shortcode), ms=(n>>23)+1314220021721, menos 3 h). A data exibida pode ser diferente em posts reeditados ou repostados; marcar como divergente e não tratar como novo.
Limites: stories não são lidos; listas de seguidos e seguidores exigem login e continuam sem solução; não entrar em contas. Roda só quando o dono pedir na conversa; rotina diária exige agenda na plataforma.
Primeira varredura (23/11): 37 de 37 perfis, 444 posts, 77 na janela de 20 a 23/11, 13 com data divergente, 16 perfis sem post na janela.
Curadoria: o Radar sugere Relevante, Só local ou Não vale; o dono decide e cola as decisões. Dados em src/ref/ig_curadoria.json e src/gen_insta.py gera dados_insta.js.

## Execução agendada de 03/12/2026
O arquivo ferramentas/varredura-instagram.cjs não está na memória e o agendamento roda em ambiente limpo. Foi reescrito um coletor equivalente (Playwright, 4 workers, grava parcial.json a cada perfil e retoma de onde parou). Em execução agendada, rodar em lotes de 10 a 12 perfis com timeout de 280 s, pois comandos longos em segundo plano morrem com o shell. Instalar: npm i playwright, npx playwright install chromium, sudo npx playwright install-deps chromium (sudo funciona). Resultado de 03/12: 37 de 37 perfis, 444 posts, 60 na janela de 3 dias, 155 na de 7 dias, 10 com data divergente. Reels e alguns posts vêm sem legenda no HTML público.

## Execução agendada de 04/12/2026
Coletor reescrito de novo (Playwright, 2 workers, lotes de 10 a 14 perfis com timeout de 280 s, grava parcial.json e retoma). Com 4 workers o shell foi morto por memória (exit 137, máquina com cerca de 4 GB): usar 2 workers. Não precisou de sudo nem install-deps. Resultado: 37 de 37 perfis, 444 posts, 67 desde 01/12, 155 nos últimos 7 dias, 19 perfis sem post desde 01/12. Roteiro do Na Real de sexta (04/12) gerado em docx; abertura e Angelus oficiais não cabem no docx e vêm das funções da plataforma. O anexo do dossiê com os temas das 8 janelas não está disponível na execução agendada.

## Execução de 05/12/2026 (versão 4)
- Varredura com Playwright/Chromium, 2 workers, lotes de 12 perfis, cerca de 3 min por lote.
- 39 perfis lidos (37 das paróquias e 2 do Centro Sociocultural e do Museu), 468 posts. 444 posts dos 37 perfis das paróquias, 147 na janela de 28/11 a 05/12. 10 perfis sem post na janela.
- Curtidas vêm vazias em alguns posts. Nesse caso grava '' e não inventa número.
- Os campos ig* dos dados (igposts, igoutros etc.) não são usados pelo app. O app lê semana, semanaOutros, semanaDiv, semanaPerfis, semanaSem e semanaMeta.
- Post com data de criação antes da janela mas exibido dentro dela vai para semanaDiv.
- Correção: o r28 estava fora da lista ORDEM do app e passou a aparecer na versão 4.
- Fluxo de geração: coletar, classificar, montar dados em JSON, gerar o index.html, testar no Chromium (joão e Gaby, todas as abas, console limpo), entregar.
- Limites: stories e vídeos não são lidos. Artigos do Vatican News e da CNBB foram lidos só no começo. A gravação real no GitHub segue sem teste.

# Related Concepts
- [Festas das comunidades e datas móveis](festas-das-comunidades-e-datas-moveis.md)
