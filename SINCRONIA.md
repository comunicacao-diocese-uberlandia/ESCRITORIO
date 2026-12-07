# Ligar e testar a sincronia (João e Gaby)

A página grava as marcações de cada pessoa no ramo `dados` deste repositório. Cada um usa o próprio token. O token fica só no navegador de quem colou. Nunca mande o token por mensagem, nem para o Claude.

## 1. Criar o token (cada pessoa, uma vez)
1. No GitHub: foto do perfil > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token.
2. Resource owner: a organização `comunicacao-diocese-uberlandia`.
3. Repository access: Only select repositories > `ESCRITORIO`.
4. Permissions > Repository permissions:
   - Contents: **Read and write** (sincronia das decisões).
   - Actions: **Read and write** (botão Atualizar, que pede a coleta ao GitHub).
   Nada mais.
5. Validade: o prazo que preferirem (90 dias é um bom meio-termo).
6. Se a organização exigir aprovação de tokens, o dono da organização aprova o pedido em Settings da organização > Personal access tokens.

Se o token fine-grained não gravar (erro 403 ou 404 na aba Conexão), o plano B é um token clássico com o escopo `public_repo`.

## 2. Ligar na página
1. Abrir o site, escolher o próprio nome em "Quem está acessando?".
2. Equipe e crise > Conexão. Colar o token e clicar em "Salvar e testar".
3. O indicador no alto deve mostrar "Sincronizado às HH:MM". Se mostrar erro, anotar a frase exata.

## 3. Testar juntos (5 minutos)
1. João aprova um rascunho qualquer em Para aprovar.
2. Gaby, no aparelho dela, espera até 20 segundos. A mesma decisão deve aparecer, com "João" e a hora.
3. Gaby muda a decisão (por exemplo, para Ajustar). João deve ver a mudança em até 20 segundos.
4. Desfazer as duas marcações de teste, se quiserem.
5. Avisar o Claude: ele roda `node ferramentas/ler-estado.js` e confere os arquivos `estado-joao.json` e `estado-gaby.json` no ramo `dados`.

## O que anotar se der errado
- A frase do indicador (por exemplo "Token inválido ou vencido", "Sem permissão ou limite do GitHub atingido", "Repositório não encontrado ou token sem acesso").
- Qual pessoa, qual navegador e se era celular ou computador.

## 4. Botão Atualizar (aba Hoje > Novidades)
- Pede ao GitHub uma coleta nova: manchetes das fontes (Vatican News, CNBB, Leste 2, site da Diocese, ACI Digital, Canção Nova, Aleteia, Agência Ecclesia) e, se marcado, os posts do Instagram das paróquias dos últimos 7 dias.
- Só notícias: cerca de 1 minuto. Com Instagram: de 10 a 15 minutos. A página acompanha sozinha e mostra o resultado.
- A coleta só reúne. Classificação, pautas e rascunhos saem quando o Claude monta a próxima versão.
- Se o token não tiver a permissão Actions, o botão avisa. Crie o token de novo com as duas permissões.
