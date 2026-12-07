---
type: procedure
title: Registrar aprovações do escritório e perfis de Instagram
description: "O que fazer quando o dono colar o texto de Copiar decisões: gravar na memória e abrir a próxima versão já com as decisões."
tags: [escritorio, perfis-instagram, decisoes]
generated: { by: agent/padre-piu, at: "2026-11-21T01:04:25.911Z" }
status: stable
---

# Registrar aprovações do escritório

## Quando
Sempre que o dono colar na conversa o texto do botão Copiar decisões da página do escritório. O texto tem um bloco entre as linhas ---dados--- e ---fim--- com um JSON.

## O que fazer
1. Ler o bloco JSON (v6 ou posterior). Campos: dec (rascunhos), ped (pautas marcadas), sug (conteúdos recorrentes marcados), ig (perfis de Instagram por slug da paróquia, com s = ok ou no e url), rel (marcações de relevância das publicações do Instagram das paróquias: s = rel | loc | no e n = motivo opcional).
2. Gravar na memória:
   - No conceito Decisões do escritório (action=update, sem duplicar): a data, os perfis confirmados com handle, os rejeitados, os links colados pelo dono, as aprovações/ajustes de rascunhos e os conteúdos marcados.
   - No conceito Critérios de relevância do Instagram das paróquias (action=update): cada publicação marcada em rel (resumo, paróquia, classificação escolhida pelo dono e o motivo em n), para o Radar ajustar o crivo nas próximas varreduras.
3. Nas versões seguintes da página, gravar as decisões persistentes (dec, ped, sug, ig, rel) em src/ref/padrao.json para a página abrir já com elas.
4. Passar a usar como fonte do Radar só os perfis com s = ok. Perfil rejeitado sai da lista.
5. Dizer ao dono, em uma frase, o que foi gravado.

## Limites
A página não envia nada sozinha. Sem o dono colar o texto, o agente não sabe das decisões. Não entrar em contas do Instagram.

# Related Concepts
- [Escritório de comunicação da Diocese de Uberlândia](../projetos/escritorio-de-comunicacao-da-diocese-de-uberlandia.md)
