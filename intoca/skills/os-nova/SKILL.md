---
name: os-nova
description: Acione depois de uma triagem aprovada (ou gravada, onde o regimento da sede dispensa a espera do "vai"), quando o pedido vai para um chat executor. Gera os/<ID>-<tema>.md a partir de modelos/os.md, autossuficiente, e registra o recurso como ocupado na fila.
---

# Nova ordem de serviço

Gera o arquivo que contrata um executor. A OS precisa ser lida sozinha, em um chat sem histórico.

## Antes

- Triagem aprovada com "vai" (ou "vai direto"), dado no chat do gerente ou, pela Diretoria, gravado em
  `diretoria/palavras/`. Neste caso, a OS cita o arquivo da palavra no cabeçalho.
- Só quando o regimento da sede dispensa a espera, e nos casos que ele dispensa, a OS sai sem o "vai": a triagem
  completa já está gravada na fila (ou vai no cabeçalho da OS), e o cabeçalho diz isso, com o ponto do regimento que
  dispensa a espera. Regimento que não dispensa ou não diz: sem "vai", não há OS. O que pede efeito externo, envio a
  terceiros ou gasto (cada um com teto), o N4 que toca produção ou dados, o que não tem volta e o N5 esperam o "vai"
  mesmo assim. O que conta como "o regimento da sede dispensa" está na skill `triagem`.
- Recurso confirmado livre na fila, ou o executor entra atrás de quem o tem.
- Um recurso por OS. Se forem dois, são duas OS.

## Passos

1. **ID.** Sigla do projeto, hífen e número sequencial da fila. Exemplo: `DIR-02`. Conferir `os/`
   para não repetir.
2. **Tema.** Duas a quatro palavras, minúsculas, sem acento, separadas por hífen. O arquivo é
   `os/<ID>-<tema>.md`.
3. **Copiar** `modelos/os.md` e preencher todos os campos. Nenhum `<marcador>` pode sobrar.
4. **Cabeçalho.** Modelo e esforço do nível da triagem, com a instrução de conferir o modelo, e os campos "Já
   aprovado no pedido" e "Permissões do app previstas" (regra abaixo).
5. **Contexto.** Liste arquivos por caminho, com o motivo. Só leitura. Coisa que o executor não
   consegue deduzir (decisão passada, restrição, o que está congelado) vai em "Decisões já tomadas".
6. **Entregas.** Uma por linha, com caminho relativo e formato. Verbo no imperativo.
7. **Critério de pronto.** Condições que se verificam por leitura ou comando. Incluir sempre
   "nada alterado fora do recurso ocupado".
8. **Relatório.** Manter o bloco do modelo.
9. **Fila.** Registrar a OS, o nível, o modelo, o recurso e o estado "aguardando abertura do chat".

## Regras

- Sem caminho de máquina nos arquivos do núcleo. Caminho absoluto só vale na instrução que o
  proprietário cola no chat novo.
- Não incluir segredo. Indicar onde ele está, não o valor.
- **Já aprovado no pedido.** A OS diz o que a triagem respondida aprovou (o "vai", os efeitos externos e o envio a
  terceiros, cada um com teto), com o arquivo de autorização quando houver, para o executor não perguntar de novo:
  aprovado, não se pergunta de novo o que o plano cobre, e fora do aprovado, o executor para. Onde o regimento da sede
  dispensa a espera e a OS sai sem o "vai", o campo diz: nada além do trabalho com volta no território do projeto.
  Envio e produção só com o arquivo de autorização: sem o arquivo, o que está escrito na OS não os aprova. As permissões do app previstas vão à
  parte, pelo nome do comando ou da ação, e são previstas, não aprovadas: prever uma permissão do app não a concede, e
  nenhum chat muda regra de permissão por causa disso. O aprovado não cobre pergunta nem negativa do app ou de hook;
  negativa não se contorna. No fim, só pedem o "pode", com autorização em arquivo, a publicação final em produção, a
  exclusão irreversível e qualquer outro ato sem volta que não seja o envio com teto (e a mescla na `main` quando é
  portão).
- Produção na OS só com autorização já gravada, citada no campo "Autorização" da OS: na sede,
  `diretoria/autorizacoes/<ID>.md`; no projeto, `ops/autorizacoes/<ID>.md`. Sem o arquivo, a OS não
  inclui o passo de produção.
- Envio a terceiros na OS só com o teto transcrito na autorização em arquivo, copiado da triagem que mostrou o teto por
  extenso e que o proprietário respondeu (destinatários pelo nome, texto ou modelo, quantidade, validade com data);
  silêncio ou "vai direto" não contam. Conta só quem respondeu aprovando o envio: resposta que pergunta, recusa, muda
  o teto ou não trata dele não conta. A OS cita o arquivo e manda comparar cada envio com ele antes e, na dúvida, não
  reenviar. Mudou destinatário, conteúdo ou quantidade, ou passou a validade: volta a ser portão.
- Publicação (tudo o que alcança público aberto ou indeterminado ou torna algo público: disparo em massa, newsletter,
  post em grupo ou canal, repositório tornado público, catálogo, tag), exclusão irreversível e outro ato sem volta são
  produção, não envio. Na dúvida, o maior; entre envio e publicação, publicação. Escrita em dado, esquema, CRM ou configuração de
  conta em produção também é publicação final (A3).
- Mesclar na `main` só é portão quando a `main` publica ou é o que está em uso; sem saber, é portão. A OS só manda
  mesclar na `main` sem a autorização do portão se a triagem registrou que a `main` não publica nem está em uso; nos
  outros casos, cita o arquivo do "pode" que cita o commit conferido, ou não inclui a mescla. O registro da triagem
  cita a prova de que a `main` não publica nem está em uso, ou a resposta do proprietário; não achar arquivo de deploy
  não é prova.
- A regra mais solta só vale onde o regimento da sede a diz (o envio com teto como A2 e a mescla na `main` fora do
  portão); regimento que não diz: o envio e, na empreitada, a mescla na `main` pedem o "pode" no fim, como antes.
  Regimento, modelo ou carta de projeto mais estrita prevalece.

## Depois

Dizer ao proprietário o título do chat (`Executor · <ID> <tema>`), o modelo e o esforço, e a linha
para colar: executar o arquivo da OS.
