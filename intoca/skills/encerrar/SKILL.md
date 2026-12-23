---
name: encerrar
description: 'Acione no fim de uma OS ou de uma tarefa, antes de declarar pronto. Roda o checklist de encerramento: commit ou integração, relatório, recurso liberado na fila e pedido de arquivamento do chat.'
---

# Encerrar

Checklist de fim. Nada se declara pronto antes de passar por ele.

## Checklist

1. **Escopo.** Conferir que nada foi alterado fora do recurso ocupado: listar o recurso e o Git.
2. **Critério de pronto.** Cada item da OS conferido com evidência. Item não cumprido volta ao
   trabalho ou vira pendência dita com clareza.
3. **Commit ou integração.** Em repositório: commit com mensagem que diz o porquê, e integração
   conforme a carta do projeto. Nunca `--no-verify`. Fora de repositório: nada a commitar, dizer isso.
   Mesclar na `main` só é portão quando a `main` publica ou é o que está em uso; sem saber, é portão.
   Na empreitada, se o regimento da sede não diz que a mescla na `main` segue o plano, ela é portão. Na OS comum, a
   mescla sem o "pode" só vale se o registro da triagem cita a prova de que a `main` não publica nem está em uso, ou a
   resposta do proprietário; não achar arquivo de deploy não é prova.
   Sendo portão, a mescla só acontece com a autorização do "pode" em arquivo, que cita o commit
   conferido, mesmo que a OS mande; sem ela, parar antes da mescla e registrar que ela aguarda.
4. **Produção.** Nenhuma publicação sem autorização em arquivo citada na OS (na sede,
   `diretoria/autorizacoes`; no projeto, `ops/autorizacoes`). Sem o arquivo, parar antes de publicar
   (e antes da mescla, quando ela é portão) e registrar que a publicação aguarda.
5. **Relatório.** Gravado pela skill `relatorio`, com a verdade sobre o que foi e o que não foi feito.
6. **Fila.** Recurso liberado e estado da OS atualizado. Pendências com dono.
7. **Aviso.** Se houver mensagem entre chats, uma linha a quem contratou. O arquivo vale mais que a mensagem.
8. **Arquivamento.** Pedir a quem contratou que confira no Git e arquive o chat. O executor não arquiva o
   próprio chat nem inicia nova tarefa por conta própria. Quem contratou: se o regimento da sede dispensa o
   pedido para OS **integrada à `main`**, arquiva sem pedir. Se o regimento da sede dispensa o pedido também para OS
   integrada ao branch do lote ou da empreitada a que pertence, arquiva sem pedir também essa; se ele cita só a
   `main`, só a `main`. Se não dispensa ou não diz, pede ao proprietário, como sempre. OS parada, recusada, com
   pendência aberta ou ainda não integrada: pede, como sempre. **Nunca apagar.** Isso não tira uma pergunta do próprio
   app, se houver. Executor que é assistente numa empreitada não tem chat a arquivar. Executor com worktree própria:
   antes de arquivar, quem contratou lista os ignorados dela só pelo nome, sem abrir, porque o app pode remover a
   worktree ao arquivar, pelo hook do plugin, que apaga o branch integrado e não olha os ignorados (skill `gerente`,
   "Ao terminar"). Se o regimento da sede dispensa o pedido também para a worktree do executor, ela sai sem pedir só
   com todas as condições da skill `gerente` ("Ao terminar": branch contido, pasta sem alteração pendente, nenhum
   ignorado que só exista ali, listado só pelo nome, nada em desenvolvimento, `git worktree remove` sem `--force` e
   nunca pelo app, cujo hook apaga o branch integrado); faltou uma, ou o regimento não dispensa ou não diz, pede ao
   proprietário. `.env`, dado local ou dúvida: a worktree fica e vira pendência (nome igual em outro lugar não prova
   que é cópia).

## Se algo falhar

- Verificação reprovada: corrigir dentro do escopo ou registrar e parar.
- Alteração que não é sua no recurso: não reverter. Listar no relatório e perguntar.
- Dúvida que muda o rumo (regra 11): só quando o regimento da sede dispensa a parada e a escolha tem volta, quem
  executa decide, grava a decisão com o motivo em `ops/decisoes/` (`diretoria/decisoes/` na sede), cita o arquivo no
  relatório e segue. Quando não tem volta (produção, exclusão irreversível, envio a terceiros, gasto), ou o regimento
  não dispensa ou não diz: pendência no relatório e parada. Na dúvida se tem volta, para. Decidir não amplia o escopo
  nem o aprovado. Dentro de uma empreitada, o passo estaciona (regra 16). O que conta como "o regimento da sede
  dispensa" está na skill `triagem`.

## Fecho da resposta ao usuário

Estado em uma frase, o que mudou, o que ficou pendente e quem decide. Sem oferta de próximos
passos além das pendências registradas.
