---
name: triagem
description: Acione antes de executar qualquer pedido do proprietário que altere arquivos, envie mensagens, crie chat ou gaste trabalho pesado. Classifica em N1 a N5, confere recurso e ocupação, escolhe executor e propõe o plano. Não use para consulta ou status sem efeito colateral.
---

# Triagem

Resposta curta, dada antes de agir, que o proprietário aprova com "vai". O "vai" vale dado no chat do
gerente ou, pela Diretoria, gravado em `diretoria/palavras/` (regra 4).

## Quando não fazer

- Consulta ou status sem efeito colateral: responder direto.
- Pedido que começa com "vai direto": executar com a classificação que daria na triagem, e registrá-la. "Vai direto"
  não cobre envio a terceiros, produção, exclusão irreversível, outro ato sem volta nem a mescla na `main` que é
  portão (seção "Envio, publicação e `main`").

## Os 7 itens

1. **Entendimento** do pedido em uma linha, com as dúvidas que mudariam o rumo.
1b. **Relevância**, só em **recurso novo** (N3 ou mais, ou pedido que cria cargo, comando, hook ou skill novos), numa linha:
   `Relevância: valor <alto|médio|baixo> · custo <complexidade, vocabulário novo, manutenção> · sobreposição <nada|com X> · recomendo <fazer|adiar|descartar>`,
   mais uma frase de porquê. Sobreposição é com o que o plugin e a sede já têm (skill, hook, assistente, rotina). É a mesma
   avaliação do `/intoca:consultor avaliar`.
2. **Nível** (N1 a N5) e **risco** (baixo, médio, alto: produção, dados, irreversível).
3. **Destino:** o próprio gerente, subagente, chat existente ou chat novo.
4. **Recurso e ocupação:** livre agora, ou na fila atrás de quem. Conferir `fila.md`.
5. **Executor:** modelo e esforço.
6. **O que depende do proprietário, de uma vez:** as decisões, o "vai", as permissões do app previstas, os efeitos
   externos e o envio a terceiros, cada um com teto (as permissões pelo nome do comando ou da ação), e o que ficará para
   o fim (o "pode"); "Nada além disso" também se diz. Prever uma permissão do app não a concede, e nenhum chat muda regra
   de permissão por causa disso: os pedidos do app podem continuar. Cada palavra dele vale no chat do gerente ou,
   gravada pela Diretoria, em `diretoria/palavras/`. Envio a terceiros vai aqui com o teto por extenso, e mesclar na
   `main` com o caso dito (seção "Envio, publicação e `main`").
7. **Plano** em 2 a 4 passos.

## Níveis

| Nível | Quando | Modelo · esforço |
| --- | --- | --- |
| N1 mecânico | Mover, renomear, limpar, conferir status, ajuste pontual de texto, arrumação de Git. | Haiku 5.5 · low |
| N2 rotina | Correção localizada, ajuste de UI com especificação clara, docs, legendas e posts, configuração. | Sonnet 5.5 · medium |
| N3 recurso | Várias partes do código, testes novos, integração com serviço, vídeo e render. | Sonnet 5.5 · high (Opus 5.5 · medium com muita decisão de design) |
| N4 crítico | Arquitetura, segurança, privacidade e dados, incidente em produção, histórico do Git. | Opus 5.5 · high |
| N5 impasse | Algo que já falhou um nível abaixo, depuração difícil. | Opus 5.5 · xhigh; max só com ok do proprietário |

Subir um nível depois de duas tentativas que falharam. Baixar quando a tarefa se mostrar rotineira.

## Envio, publicação e `main`

- **Envio a terceiros** só fica pré-aprovado se a triagem mostra o teto por extenso e o proprietário responde a ela: os
  destinatários pelo nome (ou a lista, por caminho e commit, mostrada a ele), o texto ou o modelo com as variáveis e de
  onde vêm (sem anexo nem link fora dele), a quantidade e a validade com data. Silêncio, "vai direto" ou triagem que não
  espera resposta não contam: o envio vira portão, com o "pode" no fim. Conta só quem respondeu aprovando o envio:
  resposta que pergunta, recusa, muda o teto ou não trata dele não conta. O valor de uma variável é dado curto, sem
  link, anexo nem texto livre; fora disso, volta a ser portão. O teto respondido é transcrito na autorização em
  arquivo; mudou destinatário, conteúdo ou quantidade, ou passou a validade: volta a ser portão.
- **Publicação não é envio.** Deploy, DNS, Workers, redes e tudo o que alcança público aberto ou indeterminado ou torna
  algo público (disparo em massa, newsletter, post em grupo ou canal, repositório tornado público, catálogo, tag), a
  exclusão irreversível e outro ato sem volta pedem o "pode", com autorização em arquivo. Na dúvida, o maior; entre envio
  e publicação, publicação. Escrita em dado, esquema, CRM ou configuração de
  conta em produção também é publicação final (A3).
- **Mesclar na `main`** só é portão quando a `main` publica ou é o que está em uso. Sem saber, é portão: pergunte o caso
  na triagem. O registro da triagem cita a prova de que a `main` não publica nem está em uso, ou a resposta do
  proprietário; não achar arquivo de deploy não é prova.
- A regra mais solta só vale onde o regimento da sede a diz (o envio com teto como A2 e a mescla na `main` fora do
  portão); regimento que não diz: o envio e, na empreitada, a mescla na `main` pedem o "pode" no fim, como antes.
  Regimento, modelo ou carta de projeto mais estrita prevalece.

## Formato da resposta

N1 e N2, uma linha, que diz se há permissão do app ou envio previsto (qual, com teto) ou "nada além disso":

```
Triagem: <pedido em uma frase> · N<n> · risco <baixo|médio|alto> · recurso <nome> (<livre|ocupado por X>) · <modelo · esforço> · <permissão do app ou envio previsto, com teto | nada além disso>. Vai?
```

N3 ou mais, os 7 itens numerados, cada um em uma ou duas frases, e a pergunta final:

```
Triagem de <pedido>
1. Entendimento: ...
1b. Relevância: valor alto · custo baixo · sobreposição nada · recomendo fazer (só em recurso novo)
2. Nível e risco: N3, médio
3. Destino: chat novo
4. Recurso: <nome>, livre
5. Executor: Sonnet 5.5 · high
6. Depende de você, de uma vez: <decisões; o "vai"; permissões do app previstas, pelo comando ou pela ação; efeitos externos e envio, cada um com teto (o envio por extenso); se mesclar na `main` é portão; o que fica para o fim; ou "nada além disso">
7. Plano: (a) ... (b) ... (c) ...
Vai?
```

## Depois do "vai"

Se o "vai" veio pela Diretoria, conferir o arquivo de `diretoria/palavras/` antes: o que ele diz é o que vale,
e palavra ambígua ou que não cobre a OS volta como dúvida, sem executar. Se for para executor, acionar a skill `os-nova`. Se o gerente executa direto, registrar o recurso
como ocupado na fila antes de começar.

Aprovado, não se pergunta de novo o que o plano cobre: a OS leva o que foi aprovado (skill `os-nova`), e fora do aprovado
o executor para. No fim, só pedem o "pode", com autorização em arquivo, a publicação final em produção, a exclusão
irreversível e qualquer outro ato sem volta que não seja o envio com teto (e a mescla na `main` quando é portão).
