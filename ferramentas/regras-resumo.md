# Regras em 1 página (use isto no lugar de ler o CLAUDE.md inteiro, que é longo)
- Nada é publicado: tudo é rascunho até o Padre JP aprovar. Não inventar dado: falta vira `[A CONFIRMAR]`. Citar só trecho curto com crédito.
- Atos oficiais e falecimentos só com aprovação dele. Criança: sem nome e foto. Sem telefone de pessoa física.
- Português do Brasil, frases curtas, sem frase de chatbot, sem cadeia de travessões. Sem emojis.
- Regra local: de matéria de outra diocese vale o tema, norma ou mensagem, nunca o relato do evento. Leste 2 (MG) é nosso. Tema repetido vira `nao`.
- Relevância (perguntas 1 a 4): (1) afeta vida litúrgica ou administrativa das paróquias; (2) decisão ou mensagem do Papa ou dos bispos de Minas; (3) liga aos 4 caminhos do Plano Pastoral 2026–2032; (4) valoriza iniciativa nossa.
- Pauta: `{id,fonte,data,urgencia,prazo,rec:'sim'|'ressalva'|'opcional'|'nao',titulo,url,perguntas,porque,formatos,rascunho}`. Rascunho: `{grupo:'Pauta do dia',publicar,agente,revisa:'Gaby',aprova:'Padre JP',id,pauta,origem,tipo,prazo,titulo,resumo,pendencias,partes:[{nome,html}]}`. Copie a forma de p44/r36 em `dados/dados.json`.
- Todo item com data entra em `eventoItem` (AAAA-MM-DD). Todo rascunho novo entra em `ordem` de `dados/versao.json`.
- Não mexer em `padrao`. Ids continuam a sequência (veja o fim da seção 15 do CLAUDE.md).
- Pauta de data com 3 dias ou mais já some sozinha.
