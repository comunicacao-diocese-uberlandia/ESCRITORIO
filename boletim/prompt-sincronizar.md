# Tarefa: levar o aprovado ao Boletim (dias úteis, 8h40 e 12h40)
Modo econômico. Não leia CLAUDE.md nem outras páginas. Trabalhe em `.trabalho/`.

1. `db_query` (as_file, limit 1000) no Escritório `dd08418b-7601-49ea-9689-81b0e2ebd04f`: `itens`, `decisoes`, `config`; e no Boletim `0a3e4b44-17af-4057-ac30-0fd14416f2c8`: `boletim`. Guarde a versão de `boletim/atual`.
2. `node boletim/sincronizar.js itens.jsonl decisoes.jsonl config.jsonl .trabalho/boletim.json boletim.jsonl`.
3. Se disser GRAVAR: `db_write_files` com `set` em `boletim/atual` (ifVersion). Se disser PARAR, não grave.
4. AJUSTES PEDIDOS: para cada um, leia `boletim/REGRAS.md`, reescreva o texto do item conforme a nota, só com o que está no item. `merge` em `itens/<id>`: `texto`, `topicos`, `ajustadoEm` (milissegundos), `notaAtendida` (a nota). Depois `merge` em `decisoes/<id>`: `s:""`, `texto:{"__delete__":true}`. Assim volta para a fila, sem aprovar. Se a nota pede dado que o item não tem, não invente: ponha em `confirmar`.
5. PAUTAS AVULSAS A DESENVOLVER: escreva `texto`, `topicos`, `radio` e `confirmar` só com a legenda recebida e grave com `merge` e `aDesenvolver:false`. Não aprove.
6. Nunca aprove, descarte ou apague. Não publique página nem faça commit. Não toque em `lidas`.
7. Resumo em até 3 linhas: quantas matérias e giros no Boletim, ajustes feitos, sem decisão.
