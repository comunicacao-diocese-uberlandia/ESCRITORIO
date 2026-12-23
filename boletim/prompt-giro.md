# Tarefa: puxar os giros do Muse (dias úteis, 7h20 e 11h20)
Modo econômico. Não leia o CLAUDE.md, o index.html nem dados.json. Trabalhe em `.trabalho/` (crie; não vai para o git).

1. `db_query` (as_file) no Escritório `dd08418b-7601-49ea-9689-81b0e2ebd04f`: coleções `itens`, `decisoes`, `config`, limit 1000 (siga nextCursor). Veja em `config/leituras` o campo `giro` mais recente.
2. No Google Drive, procure `title contains 'leitura-paroquias-'`, ordem `modifiedTime desc`, sem trechos, 10 resultados. Leia só os arquivos mais novos que o último giro registrado (na segunda-feira são os do fim de semana; no máximo 6). Use `_save_result_to_file`. Se não houver arquivo novo, espere 10 minutos uma única vez e procure de novo; sem novidade, responda em 1 linha e pare.
3. Para cada arquivo: `node boletim/ler-giro.js <arquivo> .trabalho/gN.json <itens.jsonl>`. Se todos disserem PARAR, só atualize `config/leituras` e pare.
4. Leia `boletim/REGRAS.md` e o JSON das novas. Compare com os títulos já existentes: **mesmo fato com link novo** não vira item novo; se trouxe dado novo, atualize o item existente (merge em `itens/<id>`, com ifVersion) e não mexa em `decisoes`. Fato descartado não volta.
5. Escreva `.trabalho/textos.json` e rode `node boletim/juntar.js .trabalho/itens .trabalho/textos.json .trabalho/g*.json [.trabalho/sites.json]`. Corrija o que vier em REPROVADOS e confira cada CONFERIR contra o relatório.
6. Sites da Igreja, só na rodada das 11h20: `git fetch origin dados` e leia de `coleta/ultima.json` apenas as manchetes das últimas 48 horas que ainda não estão em `itens`. Escolha no máximo 4 (Papa, bispos de Minas, CNBB, site da Diocese). Só com o resumo do feed; não invente o resto.
7. Só na segunda-feira, 11h20: Radar de músicas. No máximo 5 buscas na web com os nomes de `config/radar`. Só entra notícia dos últimos 14 dias, que cite o artista e tenha data comprovada na página aberta. Wikipédia, streaming, cifra, perfil e página sem data ficam fora. `tipo:"musica"`. Nada achado é resultado normal.
8. Grave com `db_write_files` (a lista já sai pronta do juntar.js; até 50 por vez) e atualize `config/leituras` (ifVersion): ponha no começo de `lista` `{giro,nome,total,entraram,nota,naoLidos,anexos}` de cada giro, guarde as 8 últimas, e atualize `fontes` se leu os sites.
9. Depois de gravar, faça os passos 1 a 3 de `boletim/prompt-sincronizar.md`: assim a notícia nova já aparece no Boletim, mesmo sem ninguém ter aprovado. Falecimento, decreto, nomeação ou outro ato oficial da Diocese recebe `exigeOk:true` no item e só entra com aprovação.
10. Nunca grave em `decisoes`, nunca aprove, nunca apague item, não publique página, não faça commit. Não altere o Drive.
11. Resumo final em até 4 linhas: giros lidos, notícias novas, o que falta confirmar, falhas.
