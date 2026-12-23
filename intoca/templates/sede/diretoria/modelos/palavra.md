# Palavra do proprietário · <ID da OS ou do pedido>

Modelo da sede para a palavra do proprietário dada no chat da Diretoria sobre um projeto (regra 4 do regimento).
A Diretoria copia este arquivo para `diretoria/palavras/<AAAA-MM-DD>-<ID>.md`, preenche
tudo e envia ao GitHub antes de avisar o gerente. O gerente lê **este arquivo**, não a mensagem entre chats.

| Campo | Valor |
| --- | --- |
| Projeto | |
| OS ou pedido a que se refere | |
| Tipo | "vai" (executar OS que espera o "vai" pela Cerimônia proporcional do regimento) · "pode" (publicação final em produção, exclusão irreversível, outro ato sem volta ou mescla na `main` que é portão) · envio a terceiros com teto · lote programado (blog ou rede social) · decisão · pedido novo |
| Data e hora (Brasília) | |
| Onde foi dada | chat da Diretoria |

## Palavras exatas do proprietário

> (copiar a frase inteira, sem resumir nem corrigir)

## O que a Diretoria entendeu

Uma ou duas frases: o que será feito, em que recurso e até onde vai.

## Teto do envio (só para envio a terceiros)

Só vale se o proprietário respondeu a uma mensagem que mostrava o teto por extenso; silêncio ou "vai direto" não
contam. Conta só quem respondeu aprovando o envio: resposta que pergunta, recusa, muda o teto ou não trata dele não
conta.

| Campo | Valor |
| --- | --- |
| Destinatários (pelo nome, ou a lista por caminho e commit, mostrada a ele) | |
| Texto ou modelo (com as variáveis e de onde vêm; sem anexo nem link fora dele) | |
| Quantidade | |
| Validade (data) | |

O que alcança público aberto ou indeterminado ou torna algo público (disparo em massa, newsletter, post em grupo ou
canal, repositório tornado público, catálogo, tag) é publicação, não envio: vai como "pode". Entre envio e publicação,
publicação.

## Lote programado (só publicação de blog ou de rede social)

Lote revisado (peças e calendário) com um "pode" único: o da publicação, dado depois de o proprietário ver as peças
prontas, nunca dentro do "vai" ou da aprovação do plano, e com a confirmação repetida.

| Campo | Valor |
| --- | --- |
| Canal e conta | |
| Peças (caminho e commit, com legenda e mídia dentro) | |
| Datas | |

A autorização do projeto cita canal e conta, cada peça (caminho e commit, com legenda e mídia dentro) e cada data. Quem
executa lê daquele commit, confere antes, não publica atrasado e não repete na dúvida; o proprietário pode cancelar.
Peça alterada, não vista ou sem commit não está coberta.

## Confirmação (obrigatória para "pode" de produção, para ato sem volta e para envio a terceiros com teto)

A Diretoria repetiu ao proprietário o que entendeu, com o alcance, o teto e o que não tem volta, e ele confirmou (a
confirmação repetida):

> (copiar a confirmação e a hora; sem confirmação, o arquivo não vale para produção nem para o envio)

## Limites

- O que esta palavra **não** cobre.
- Validade (data), quando houver.
- Regimento ou carta de projeto mais estrita prevalece: esta palavra não amplia o que eles restringem. Mais solta, só
  onde o regimento da sede a diz; regimento que não diz: portão.

## O que o gerente faz com isto

- "vai": grava a OS e abre o executor, citando este arquivo.
- "pode" de produção: grava a autorização do projeto em `<projeto>/ops/autorizacoes/<ID>.md`, citando este
  arquivo, e só então a produção anda. Se a palavra não cobrir o que a OS pede, ou parecer ambígua, o gerente
  não executa: devolve a dúvida à Diretoria, que pergunta ao proprietário.
- Envio a terceiros com teto: grava o teto, como está aqui, transcrito na autorização em arquivo do projeto; quem envia
  compara cada envio com ela antes e, na dúvida, não reenvia. Mudou destinatário, conteúdo ou quantidade, ou passou a
  validade: volta a ser portão.
- Mescla na `main`: só é portão quando a `main` publica ou é o que está em uso; sem saber, é portão, e o "pode" cita o
  commit que o proprietário conferiu.
