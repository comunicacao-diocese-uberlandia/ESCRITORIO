---
type: procedure
title: Atualizar o Radar a cada geração de versão (regra das 24 horas)
description: "Antes de gerar uma nova versão do escritório, se a última varredura tiver mais de 24 horas, buscar notícias novas e rodar o Radar do Instagram nas paróquias."
tags: [escritorio, radar, instagram, versao, rotina]
generated: { by: agent/padre-piu, at: "2026-12-05T03:39:44.268Z" }
status: stable
---

# Atualizar o Radar a cada geração de versão (regra das 24 horas)

# Atualizar o Radar a cada geração de versão

Pedido do dono (Padre JP) em 05/12/2026.

## Regra
A cada nova versão do escritório, conferir a data da última varredura (DADOS.semanaMeta.gerado e DADOS.igvarredura.gerado). Se passaram mais de 24 horas:
1. Rodar a varredura do Instagram dos perfis confirmados (coletor Playwright, 2 workers, lotes de 10 a 14 perfis, timeout de 280 s, parcial.json para retomar). Janelas de 3 e 7 dias. Data do post pelo shortcode.
2. Buscar notícias novas nas fontes do Radar: Vatican News, CNBB Nacional, Leste 2, vatican.va e site da Diocese. Pautas novas entram já como rascunho, com [A CONFIRMAR] onde faltar dado.
3. Classificar os posts novos (Relevante, Só local, Não vale) respeitando as marcações já feitas pelo dono e pela Gaby (rel).
4. Só depois gerar o index.html. O cabeçalho mostra a data da varredura.

## Se não der
Se o coletor ou a busca falhar, dizer isso na entrega e deixar a data antiga visível. Nunca inventar post, data ou notícia.

## Sem rádio
Desde a versão 3 não há classificação nem texto de rádio.

# Related Concepts
- [Registrar aprovações do escritório e perfis de Instagram](registrar-aprovacoes-do-escritorio-e-perfis-de-instagram.md)
