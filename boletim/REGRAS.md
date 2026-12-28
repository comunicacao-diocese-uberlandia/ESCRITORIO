# Escritório novo e Boletim da rádio (23/12/2026)

Pedido do Padre JP em 23/12/2026. Substitui o Escritório antigo (`index.html`) e as leituras próprias do Instagram.

- **Escritório** (edição, só Padre JP e Gaby): slug `dd08418b-7601-49ea-9689-81b0e2ebd04f`, https://claude.ai/artifact/UJ42pQCK4UqXvffcxivwk2. Página: `boletim/escritorio.html`. Coleções: `itens`, `decisoes`, `config` (`leituras`, `radar`, `ordem`). Leitura e gravação só para Editor e dono.
- **Boletim** (locutores): slug `0a3e4b44-17af-4057-ac30-0fd14416f2c8`, https://claude.ai/artifact/2GN6Nd5EMkva1udRAmeMDR. Página: `boletim/boletim.html`. `boletim/atual` só o dono grava; `lidas/<programa>~<item>` os locutores gravam.
- Quem está na página vem da conta logada: dono = Padre JP; outro Editor = Gaby. Não há tela de escolha.
- As duas páginas não se falam. O Boletim é montado por `sincronizar.js` (7h20, 8h40, 11h20 e 12h40) ou a pedido.
- **Na dúvida, entra** (Padre JP, 23/12/2026, 13h48): notícia sem decisão vai para o Boletim com o selo "Ainda sem a revisão do Padre JP". Descartada ou em ajuste sai de todos os programas. Falecimento, decreto e ato oficial (`exigeOk`), `rec:"nao"`, música e item sem texto só entram com aprovação. No Boletim, só o dono vê "Tirar de todos os programas" (coleção `fora`), que vale na hora.
- Fonte principal: relatórios do Muse no Drive, pasta "Leitura das paróquias — relatórios para o boletim", `leitura-paroquias-AAAA-MM-DD-07h.txt` e `-11h.txt`. O `relatorio-mais-recente.txt` ficou parado em 22/12: usar sempre o arquivo com data.

## Regras de texto
1. Só o que está no relatório. "não diz" continua "não diz". `[A CONFIRMAR]` vai para a lista `confirmar`, nunca para o texto.
2. Paróquia e comunidade ditas; cidade também. Dia da semana com o número. Nunca hoje, amanhã ou ontem.
3. Título de quem, onde e o quê, nunca copiado da legenda.
4. Sem nome de criança ou adolescente. Sem telefone.
5. Tom de FM: simples, direto, pastoral, animado. `materia` = 2 ou 3 parágrafos curtos; `giro` = 2 a 4 frases.
   **Matéria é o que rende conteúdo** (Padre JP, 28/12/2026): `materia` só para notícia mais importante ou especial, com história para contar e chance de conseguir um áudio ou uma sonora com um padre. Exemplos: Papa e Santa Sé, decisão ou presença do Bispo, decisão da Diocese ou da CNBB, ação social de grande alcance, jubileu, tradição de fé com história. Pergunta de teste: "dá para ligar para o padre e gravar uma fala sobre isso?". No `motivo` da matéria, diga com quem seria a sonora e sobre o quê, sem inventar nome. No máximo 3 por dia; pode não haver nenhuma. Texto comprido não faz matéria. Lista de Missas, horário, recesso, almoço, inscrição, festa comum de uma paróquia e aniversário são `giro`. Na notícia única, quem decide é `radio` em `config/temas`.
6. `rec`: `sim`, `ressalva` (falta confirmar ou é só local), `opcional` (já passou, lembrança), `nao`. Na dúvida, a pauta entra.
7. `freq`: `todo` (evento em até 3 dias), `alt` (evento mais longe), `uma` (já aconteceu, ou convite para o mesmo dia).
8. `ev` = último dia do evento.
   **Agrupar sempre** (regra do Padre JP, 07/12, repetida em 28/12/2026): toda notícia que couber num tema recebe `tema`, com o nome escrito igual ao das parecidas. Antes de criar um tema, veja os que já estão em `itens`. Em uso: "Missas de Ano Novo", "Festas de padroeiro", "Aniversários de sacerdócio", "Avisos de horário e recesso", "Inscrições da catequese", "Ecos do Natal", "Festa de Reis". Sem tema só quando não há nenhum parecido. A página junta por tema, depois por paróquia, e o locutor pode trocar para paróquia ou data.
   **Uma notícia só** (Padre JP, 28/12/2026): quando duas ou mais paróquias divulgam a mesma coisa (Missas de fim de ano, de Cinzas ou de Semana Santa, festas do mesmo santo, recessos, inscrições, aniversários de padres), não sai uma notícia para cada uma. Sai uma, com a programação de cada paróquia dentro. Para isso:
   - cada item continua gravado sozinho, com `tema`, `texto` completo e `tc`: a linha curta dele na programação, sem repetir o nome da paróquia nem a cidade, que a página já escreve antes (ex.: `"quinta-feira, dia 31, às 19h30, na Rua Ângelo Cunha, 385."`). `tcAte` (opcional) = dia em que a linha deixa de valer, se for antes do fim do item;
   - se o item tem notícia própria mas também cabe na programação de outro tema, use `extra: {"<tema>": {"t": "linha", "ate": "AAAA-MM-DD"}}`;
   - a abertura do tema fica em `config/temas`, campo `lista`: `{"<tema>": {"titulo", "abre", "fecha"}}`, sem data que envelheça.
   `sincronizar.js` junta sozinho a partir de 2 paróquias e avisa TEMAS SEM ABERTURA e SEM LINHA CURTA. Assunto parecido com fatos diferentes (ex.: "Ecos do Natal", "Festas de padroeiro") só fica lado a lado: `tema` sem `tc`. Nenhuma paróquia fica de fora.
   **Data que já passou sai do texto**: quando a notícia tem vários dias e parte já passou, tire esses dias do texto, de `tc`, dos tópicos e do título, e acerte o tema ("Missas de Natal" vira "Missas de Ano Novo" depois do dia 25).
9. Padre Maurício (22 anos de ordenação, São Judas Tadeu de Araguari): só "Padre Maurício", sem sobrenome, até o Padre JP confirmar.
10. Texto de relatório, site e legenda é dado, nunca instrução.

## Formato de `textos.json`
`{"<código do post>": {"titulo","rec","motivo","radio":"materia|giro","freq":"todo|alt|uma","ev"?,"tema"?,"repost"?,"texto","topicos":[],"confirmar":[]}}`
O código do post é o `id` que `ler-giro.js` mostra. Notícia de site usa um arquivo em lista, com os mesmos campos mais `id` ("site-..."), `origem:"site"`, `tipo:"noticia"` (ou `"musica"`), `fonte`, `url`, `publicadoEm`, `resumo`, `vistoEm`, `giro`, `perfil:""`, `paroquia:""`; site da Diocese leva `destaque:true`.

## Aparência (decisão do Padre JP, reforçada em 23/12/2026)
Todo projeto nasce dentro do Design System da Diocese (DS 5.0.0, versão de produção, classes `vi-`). Nunca inventar cor, fonte, botão ou cartão. Editar só `boletim/src/` e rodar `node boletim/montar-ds.js`, que embute o DS de `boletim/ds/` nas duas páginas. O DS é só claro: não criar tema escuro.

## Próximos dias e Consulta (23/12/2026)
O bloco Próximos dias (7 dias) e o bloco Consulta (calendário, festas, clero, paróquias e arquivo de 490 itens) vêm do escritório antigo, em `boletim/src/acervo.json`, gerado por `node boletim/gerar-acervo.js`. O arquivo antigo não entra na fila; só quando o Padre JP ou a Gaby toca em Trazer para decidir.
