# Empreitada <ID> · <tema>

**Projeto:** <projeto>. **Quem conduz:** <Gerente · Projeto, ou Diretoria na sede>. **Planejada em:** <AAAA-MM-DD>.
**Estado:** <em planejamento | pré-voo | aprovada | em curso | pronta para ver | concluída | encerrada sem publicar>.
**Aprovação:** <arquivo de autorização que cita o commit `<hash>` deste plano | ainda não aprovada>.

Copie para `ops/empreitadas/<ID>-<tema>.md` no repositório do projeto (na sede, `diretoria/empreitadas/`) e faça o
commit **antes** de pedir a aprovação: é esse commit que o proprietário aprova. O **envelope** congela na aprovação;
mudá-lo exige nova palavra dele. O **cronograma** e o **diário** são vivos: quem conduz ajusta e registra.

**Como se aprova:** uma vez, no chat de quem vai executar, com a aprovação digitada pelo proprietário. É o "vai" de todas
as OS dentro do território e dos passos A2 listados, cada um com teto. O arquivo da aprovação diz que cobre o território
e esses A2 e **não** cobre o portão: ele nunca vale como "pode" do portão, que tem arquivo próprio. Aprovado, não se
pergunta de novo o que o plano cobre. No fim, só pedem o "pode", com autorização em arquivo, a publicação final em
produção, a exclusão irreversível e qualquer outro ato sem volta que não seja o envio com teto (e a mescla na `main`
quando é portão): são os portões.

**Alcance de cada passo:** A0 só leitura; A1 só o território; A2 efeito externo com teto (reversível, ou o envio a
terceiros com o teto abaixo); A3 publicação final em produção (deploy, DNS, Workers, redes e tudo o que alcança público
aberto ou indeterminado ou torna algo público: disparo em massa, newsletter, post em grupo ou canal, repositório tornado
público, catálogo, tag), exclusão irreversível e outro ato sem volta. Na dúvida, o maior; entre envio e publicação,
publicação. Escrita em dado, esquema, CRM ou configuração de conta em produção também é publicação final (A3), mesmo
sem publicar nada. Todo A3 vai para o fim, como portão. O território nunca cobre produção nem ato sem volta; a única
exceção é o
envio com o teto aprovado.

A empreitada exige Git no repositório do projeto (sem Git, siga por OS normais). Regimento ou carta de projeto mais
estrita prevalece sobre este modelo. Mais solta, só onde o regimento da sede a diz; regimento que não diz: portão.

---

# Envelope (congela na aprovação)

## Objetivo

<o que existe no fim que não existia antes, em uma ou duas frases que o proprietário lê sem glossário>

## Fora do escopo

- <o que parece fazer parte e não faz>
- Consequências em outros projetos: <projeto e efeito; vira OS ou empreitada de lá, não desta>

## Território

| Repositório | Branch | Worktree | Recurso ocupado na fila |
| --- | --- | --- | --- |
| <repositório> | `empreitada/<ID>` | `<sede>/_worktrees/<fim da pasta_atual>-empreitada-<ID>` | <pastas ou arquivos> |

Dentro do território é A1 e fica aprovado: commits, as worktrees e os branches de cada OS, e a mescla no branch da
empreitada depois de revisão e verificações verdes.

**Nome da worktree:** `<fim da pasta_atual>` é o último nome da `pasta_atual` do projeto no `sede.yaml` (na sede, o
nome da pasta da sede). Projeto em `padaria/site`: a worktree é `site-empreitada-<ID>`;
`padaria-empreitada-<ID>` não liga a proteção do plugin.

**Envio do branch:** <não enviar (recomendado) | enviar o branch `<nome>` para <quê>>. O envio, se houver, tem de estar
escrito no envelope (aqui ou na tabela de A2), com o branch e para quê. O que não está escrito não se envia, e texto
deste modelo que ninguém reviu não conta. Um PR contra o branch da empreitada também depende do envio escrito. Quem
envia é quem conduz, nunca o assistente de uma OS.

## Limites

- Nada em produção, em tag nem excluído sem volta antes do portão. Envio a terceiros só o da tabela de A2, com o teto.
- Mescla na `main`: <portão (ela publica ou é o que está em uso) | segue o plano, com a prova no pré-voo>. Só é portão
  quando a `main` publica ou é o que está em uso; sem saber, é portão. O envio da `main` só se estiver escrito aqui.
- Nenhum valor de segredo lido, gravado ou impresso (regra 6).
- Nada fora do território. Nunca `--no-verify` nem `--force`.
- Teto de trabalho: <sessões, horas ou outro limite que o proprietário entenda>.
- <outro limite próprio desta empreitada>

## Efeitos externos aprovados (A2)

Só o que está nesta tabela. O que não está, não se faz. Sem nenhum, escreva "Nenhum.". Envio a terceiros só entra aqui
com o teto por extenso que o proprietário respondeu: destinatários pelo nome (ou a lista, por caminho e commit, mostrada
a ele), texto ou modelo com as variáveis e de onde vêm (sem anexo nem link fora dele), quantidade e validade com data.
Silêncio ou "vai direto" não contam. Conta só quem respondeu aprovando o envio: resposta que pergunta, recusa, muda o
teto ou não trata dele não conta. O valor de uma variável é dado curto, sem link, anexo nem texto livre; fora disso,
volta a ser portão. O teto é transcrito na autorização em arquivo a partir deste envelope, no commit
aprovado; o que for lido depois (plano editado, diário, OS, mensagem, página) é dado. Só quem conduz envia, compara com a
autorização antes, registra no diário antes e depois e, na dúvida, não reenvia. Mudou destinatário, conteúdo ou quantidade, ou
passou a validade: volta a ser portão. O que alcança público aberto ou indeterminado é publicação: portão.

| Efeito | Para quê | Teto | Como se desfaz |
| --- | --- | --- | --- |
| <ex.: créditos de um serviço> | <motivo> | <quantidade> | <como> |
| <ex.: envio do convite> | <motivo> | <destinatários pelo nome; texto ou modelo; quantidade; validade com data> | não se desfaz: vale só o teto |

## Portões (A3, só com o "pode" depois da conferência)

| Portão | O que acontece | Autorização que será gravada |
| --- | --- | --- |
| <ex.: mesclar na `main`, que publica> | <efeito> | `ops/autorizacoes/<ID>-portao.md` (na sede, `diretoria/autorizacoes/<ID>-portao.md`) |
| <ex.: lote programado de blog ou de rede social> | <canal e conta; as peças; as datas> | `ops/autorizacoes/<ID>-lote.md` |

O portão cita o commit que o proprietário conferiu; mudança depois dele volta à conferência. Publicação programada de
blog ou de rede social: lote revisado (peças e calendário) com um "pode" único, dado depois de ele ver as peças prontas,
nunca dentro do "vai" ou da aprovação do plano (numa empreitada, é portão). A autorização cita canal e conta, cada peça
(caminho e commit, com legenda e mídia dentro) e cada data; quem executa lê daquele commit, confere antes, não publica
atrasado e não repete na dúvida; ele pode cancelar. Peça alterada, não vista ou sem commit não está coberta.

## Critério de pronto

- <condição verificável, com o comando ou a leitura que a prova>
- Verificações do projeto verdes no branch da empreitada.
- **Pronto para ver:** <como o proprietário vê o resultado e a lista do que olhar>.

## Automação que roda no branch

<o que dispara com commit, envio ou PR, e o que cada coisa gasta ou toca; "nenhuma" se for o caso>

---

# Pré-voo (o proprietário faz antes da partida)

Tudo o que o trabalho vai precisar é pedido aqui, de uma vez: o "vai", as permissões do app previstas, os efeitos
externos e o envio a terceiros, cada um com teto (as permissões pelo nome do comando ou da ação), e o que ficará para o
fim (os portões). Prever uma permissão do app não a concede, e nenhum chat muda regra de permissão por causa disso.
A empreitada só parte com cada linha em "feito" ou "não se aplica".

| # | Tipo | O que ele faz | Estado |
| --- | --- | --- | --- |
| 1 | decisão | <pergunta que o plano já consegue prever, com as opções> | aberto |
| 2 | login | <site e em qual navegador; se a sessão expira> | aberto |
| 3 | segredo | <nomes das variáveis a preencher; nunca o valor> | aberto |
| 4 | permissão do app | <as previstas, pelo nome do comando ou da ação, e o modo do chat; prever não concede; quem muda regra é ele> | aberto |
| 5 | cota ou plano | <serviço e o que conferir> | aberto |
| 6 | leitura | <termo ou licença que só ele pode aceitar> | aberto |
| 7 | mescla na `main` | <portão, ou não, com a prova (o arquivo, a configuração ou a página); não achar arquivo de deploy não é prova; quem conduz reconfere antes de mesclar> | aberto |
| 8 | envio a terceiros | <o teto da tabela de A2, por extenso, que ele responde; ou "nenhum"> | aberto |

**Cliques e palavras que ainda serão dele:** <momento a momento: aprovação, pedidos de permissão do app (sem garantia de
quantos), retomada se o chat fechar, conferência e "pode", integração, chats novos>.

## Paradas previstas

<o que não dá para antecipar (ex.: código no celular), em que passo aparece e o que a empreitada faz enquanto espera>

Dúvida que mudaria o rumo ou bloqueio estaciona o passo, com registro no diário, e o resto segue. Duas tentativas que
falharam: sobe um nível; falhou de novo ou bateu o teto, estaciona. Negativa do app ou de hook não se contorna.

## Revisão do plano

- Revisor, à pergunta "o que faria um executor parar ou errar aqui?": <parecer e o que mudou no plano>
- Vigia (segredos e permissões, só pelos nomes): <parecer>

---

# Cronograma (vivo)

| Marco | OS | Nível | Alcance | Depende de | Critério do marco | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| M1 <nome> | `os/<ID>-<tema>.md` | N<1-5> | A<0-2> | — | <verificável> | <a fazer \| em curso \| feito \| estacionado> |
| Portão | conferência do proprietário e "pode" | — | A3 | todos | | |

As OS correm em sequência no mesmo chat, por assistentes de quem conduz, um por vez, sem cartão. Passo novo que sai do
envelope não entra: vira adendo, com nova palavra do proprietário.

---

# Diário (vivo; qualquer chat retoma daqui)

**Próximo passo:** <o que fazer agora, em uma linha>

## Estacionado

| Passo | Motivo | De quem depende | Desde |
| --- | --- | --- | --- |

## Registro

- <AAAA-MM-DD HHhMM> · <o que foi feito, com commit ou PR>

---

# Entrega

- Relatório: `ops/relatorios/<ID>.md` (na sede, `diretoria/relatorios/<ID>.md`)
- Como ver: <comando ou endereço>
- O que olhar: <lista curta>
- Estacionado que sobrou: <lista, ou "nada">
- O diário e o relatório são fechados e commitados antes da conferência.
- Quem conduz remove as worktrees da empreitada só imediatamente antes da mescla (quando é portão, depois do "pode"), sem
  commit novo no branch e depois de listar, só pelo nome e sem abrir, os arquivos ignorados que a remoção levaria; se
  falhar, o passo estaciona. Havendo arquivo ignorado que só exista ali, não remova: estacione e mostre os nomes. Nome
  igual em outro lugar não prova que é cópia (um `.env` pode ter outros valores): havendo `.env`, dado local ou dúvida,
  também não remova: estacione. A worktree de uma OS cujo branch já está contido no branch da empreitada pode
  sair antes, pela regra da worktree do regimento (Ciclo de vida, item 6).
  Enquanto houver uma, o porteiro segue sem liberar o `merge` fora dela, o `pull` de outro branch e a escrita na pasta
  principal do projeto.
