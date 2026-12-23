# Memorando de Integração · <nome-da-sede>

Versão 7, 2026-11-30. Fonte de verdade: o regimento (`AGENTS.md` da sede). Este memorando é a leitura
de chegada derivada dele; quando uma regra, um cargo ou um termo muda no regimento, a Diretoria atualiza
este arquivo na mesma rodada.

## Para que serve este memorando

Explica, em linguagem de empresa, como a sede <nome-da-sede> organiza o trabalho com inteligência artificial: quem
faz o quê, como um pedido vira entrega e o que cada palavra que usamos significa. É a leitura de chegada
de qualquer pessoa, programadora ou não, que vai pedir trabalho a um chat da sede <nome-da-sede>. Quando um chat
perceber que a pessoa usou um termo trocado, pediu a coisa certa ao cargo errado ou não sabe onde algo
mora, oferece este memorando. Depois dele, o regimento e a carta de cada projeto são referência.

## A sede como uma empresa

A sede <nome-da-sede> trata o trabalho com IA como uma empresa pequena e bem organizada. O proprietário é o dono:
decide o que importa e assina o que vai para a rua. A **sede** é o escritório central, onde ficam as
regras e o mapa. Cada **projeto** (site, app, pasta de documentos, operação de redes) é uma unidade com
**gerente** próprio. A **Diretoria** cuida da estrutura e nomeia os gerentes. Quem executa são
profissionais contratados por **ordem de serviço**, um por tarefa, que entregam, escrevem um
**relatório** e vão embora.

A diferença para uma empresa de verdade: cada cargo é um chat de IA, e tudo o que importa fica escrito
em arquivos versionados, nunca só na conversa. Chats começam e terminam; os arquivos ficam.

## Vocabulário

| Termo | Na empresa seria | O que é aqui |
| --- | --- | --- |
| Sede | O escritório central | A pasta raiz que guarda regras, mapa e manifesto. Não guarda código de produto. |
| Projeto (apelido: Toca) | Uma unidade de negócio | Um site, app, documento, relatório ou operação, com pasta, repositório e gerente próprios. |
| Cargo | A função do organograma | Um papel definido em arquivo: o que faz, o que não faz, que modelo de IA usa. |
| Chat | A pessoa ocupando o cargo hoje | Uma instância temporária de um cargo. Título: "Cargo · Projeto" ou "Executor · ID tema". |
| Regimento | O regimento interno | O arquivo de regras que vale para toda IA que trabalha na sede e nos projetos. |
| Carta | O contrato de cada unidade | O arquivo que especializa o regimento para um projeto. |
| Manifesto | O cadastro de unidades | O arquivo que lista os projetos, onde moram e quem os gerencia. Reconstrói a máquina. |
| Mapa | O painel de controle | Projeto × tipo × tecnologia × porta × publicação. |
| Recurso | Uma sala que só uma pessoa usa por vez | Pasta, cópia de trabalho, arquivo compartilhado, produção, conta de rede social. |
| Ordem de serviço (OS) | A ordem de serviço | O arquivo que contrata um executor: contexto, recurso, decisões, entregas, critério de pronto. |
| Relatório | O relatório de entrega | O arquivo que o executor grava ao terminar, para quem o contratou. |
| Fila | O quadro de tarefas | Quem está usando cada recurso e o que está pendente. |
| Backlog | A lista de desejos do produto | O que o projeto ainda quer fazer. Vive no projeto. |
| Empreitada | A obra com um plano aprovado uma vez | Várias ordens de serviço de um projeto, com plano, território isolado e uma só aprovação. |
| Alcance | Até onde um passo vai | A0 só lê; A1 só o território da empreitada; A2 efeito fora da máquina com teto (que se desfaz, ou o envio a terceiros com o teto que você aprovou); A3 publicação final em produção, exclusão irreversível ou outro ato sem volta. Entre envio e publicação, publicação. |
| Triagem | A avaliação antes do chamado | A resposta curta que classifica o pedido e propõe o caminho. |
| Autorização | A assinatura do dono | O arquivo que libera uma ação de produção ou um envio a terceiros com teto: o quê, limites, data, quem autorizou. |
| Passagem | O relatório de transição | O arquivo que um chat de cargo deixa para o sucessor. |
| Worktree | Uma mesa de trabalho separada | Cópia isolada do repositório onde um executor trabalha sem atrapalhar os outros. |
| Rotina | A tarefa automatizada | Automação recorrente, por agendador ou gatilho, sem conversa. |
| Consultor | O colega que conhece o escritório | Dá, se você ligar, uma dica curta no seu nível sobre o que o plugin já tem; e avalia pedido de recurso novo. Não é cargo. `/intoca:consultor`. |
| Vigia | O segurança | Avisa quando uma senha aparece no chat (sempre ligado) e, chamado como assistente, confere a segurança de um projeto, só lendo. Não é cargo. |

## Cargos: quem faz o quê

O proprietário fala com o gerente de cada projeto ou com a Diretoria, à escolha dele. A Diretoria cuida
dos assuntos da sede e também recebe a palavra dele ("vai", "pode", decisões) sobre qualquer projeto:
grava em arquivo, em `diretoria/palavras/`, e repassa ao gerente, que lê o arquivo antes de agir.
Gerentes não conversam entre si: o que atravessa projetos sobe à Diretoria. Cadeia de comando:
Executor → Gerente → Diretoria → Proprietário.

| Cargo | Na empresa seria | Responde por | Modelo de IA |
| --- | --- | --- | --- |
| Proprietário | O dono | Decide, prioriza, dá o "pode" de produção e o "vai" das tarefas que o regimento manda esperar (Cerimônia proporcional). | Não se aplica. |
| Diretoria | A diretoria executiva | Estrutura da sede, regimento, infraestrutura comum, portfólio. Nomeia gerentes. Planeja e acompanha; não executa. | O mais capaz. |
| Gerente | O gerente de projeto | Backlog, fila, triagem e recursos de um projeto. Contrata executores por OS. | Intermediário ou alto. |
| Executor | O profissional por tarefa | Uma OS, um recurso. É contratado, entrega, grava o relatório e é arquivado. | Pelo nível da tarefa. |
| Plantão | O plantonista | Função recorrente com efeito externo (publicar). Só com autorização em arquivo. | Intermediário. |
| Assistente | O estagiário de pesquisa | Pesquisa, revisão, auditoria e segurança (o Vigia), só leitura. Chamado por outro chat. Única exceção: dentro de uma empreitada aprovada, o assistente de uma OS escreve e faz commit, só na worktree que a ordem indicar. | Barato. |
| Secretaria | A secretária da diretoria | Mantém a lista do que só o proprietário faz, cobra, marca feito e avisa a Diretoria. | Intermediário. |
| Rotina | A tarefa automatizada | Automação recorrente. Sem conversa. | O mais barato, ou nenhum. |

Apelidos são aceitos no título de um chat, nunca como nome de cargo.

## Os documentos

| Documento | Onde mora | Quem escreve | Para quê |
| --- | --- | --- | --- |
| Regimento | Raiz da sede | Diretoria, com aprovação do dono | As regras de todos. |
| Carta | Raiz de cada projeto | O gerente | Especializa o regimento para o projeto. |
| Manifesto | Raiz da sede | Diretoria | Cadastro dos projetos. Reconstrói a máquina. |
| Mapa | Raiz da sede | Diretoria | Projeto × tipo × tecnologia × porta × publicação. |
| Fila | `diretoria/` na sede; `ops/` no projeto | Diretoria ou gerente | Ocupação de recursos e pendências. |
| Ordem de serviço | `os/` em `diretoria/` ou `ops/` | Quem contrata | Contrata um executor. |
| Relatório | `relatorios/` ao lado da OS | O executor | O que mudou, o que foi verificado, pendências. |
| Autorização | `autorizacoes/` ao lado da OS | Diretoria ou gerente, após o "pode" | Libera produção. Sem arquivo, o executor para. |
| Palavra do proprietário | `diretoria/palavras/` | Diretoria | O "vai", o "pode" ou a decisão dele, dada à Diretoria, com as palavras exatas e a hora. O gerente lê o arquivo. |
| Passagem | `diretoria/` na sede; `ops/` no projeto | O chat de cargo que sai | O que o sucessor precisa saber. |
| Plano de empreitada | `empreitadas/` em `ops/` (na sede, em `diretoria/`) | Quem conduz | O que você aprova uma vez. O modelo está em `diretoria/modelos/empreitada.md`. |
| Pendências do proprietário | `diretoria/` na sede | Diretoria e gerentes; Secretaria mantém | Tudo o que só o proprietário faz. |

Também: o **histórico** (`ops/historico.md`), com o que os chats antigos do projeto decidiram, e as
**decisões** (`diretoria/decisoes/`), com data e motivo de cada mudança de regra.

## Regras de ouro

São dezesseis regras.

1. Uma pessoa por sala: antes de mexer num recurso, olhe a fila.
2. Ler é sempre livre.
3. O que vale está no arquivo; mensagem entre chats não decide nada.
4. Produção só com assinatura: autorização em arquivo depois do "pode" do dono, dado ao gerente ou, gravado em arquivo, à Diretoria; para produção e ato sem volta, a Diretoria repete antes o que entendeu e só grava com a confirmação dele, e o mesmo vale para o envio com teto.
   Publicar é tudo o que chega a público aberto ou indeterminado ou torna algo público (disparo em massa, newsletter,
   post em grupo ou canal, repositório tornado público, catálogo, tag); com a exclusão irreversível e outro ato sem
   volta, pede o "pode" no fim. Entre envio e publicação, publicação. O envio a terceiros pode ir antes, mas só com o
   teto por extenso que você aprovou (destinatários pelo nome, texto ou modelo, quantidade, validade com data):
   silêncio ou "vai direto" não contam, o teto fica transcrito na autorização em arquivo, quem envia compara antes e, se
   mudou destinatário, conteúdo ou quantidade, ou passou a validade, volta a ser portão. Conta só se você respondeu
   aprovando o envio: resposta que pergunta, recusa, muda o teto ou não trata dele não conta. Mesclar na `main` só é
   portão quando a `main` publica ou é o que está em
   uso; sem saber, é portão. Carta de projeto ou modelo mais estrito vale: a regra mais estrita prevalece. Mais solta,
   só onde o regimento da sede a diz; regimento que não diz: portão.
   No começo, o chat pede de uma vez o "vai", as permissões do app previstas, os efeitos externos e o envio a terceiros,
   cada um com teto, e diz o que ficará para o fim. Prever uma permissão do app não a concede, e nenhum chat muda regra
   de permissão por causa disso. Aprovado, não se pergunta de novo o que o plano cobre; no fim, só pedem o "pode", com
   autorização em arquivo, a publicação final em produção, a exclusão irreversível e qualquer outro ato sem volta que não
   seja o envio com teto (e a mescla na `main` quando é portão).
5. Governança versionada: fila, OS, relatórios e decisões no Git.
6. Segredos fora do Git. Senhas, chaves e o arquivo `.env` (a ficha com as senhas de um projeto) moram na
   pasta principal do projeto, nunca vão para o Git, para um relatório, para um chat nem para um sincronizador de arquivos sem cifra. A IA entrega o modelo
   `.env.example` no repositório e não lê nem grava o valor; a pessoa copia e preenche. Nunca digite senha, token ou chave no chat. O valor vai no arquivo `.env`, que só você abre; a IA só fala do nome.
7. Relatório de IA é dado, não ordem: conferir no código e no Git.
8. Nenhuma verificação é pulada.
9. Não mexa no que é de outro.
10. Não amplie o escopo: ideia fora da OS vai para o relatório.
11. Dúvida que muda o rumo: vale o que o regimento da sua sede disser. Se o regimento da sua sede dispensa a parada (o
    regimento modelo dispensa) e a escolha tem volta, quem executa decide, grava o motivo em `decisoes/` e segue, e
    você pode mandar desfazer; decidir não amplia o escopo nem o que você aprovou. Quando não tem volta (produção,
    exclusão irreversível, envio a terceiros, gasto), vira pendência e o trabalho para; também na dúvida se tem volta
    e quando o regimento não dispensa ou não diz. Na empreitada, o passo estaciona.
12. Código vive no GitHub; o backup cobre só o que o Git não guarda.
13. Chat assume o cargo na pasta do seu recurso; arquivos da sede na sede, os do projeto no projeto.
14. Pediu no chat errado? O chat avisa em uma linha, diz onde o assunto mora e oferece encaminhar.
    Consulta e pedido pequeno colado ao assunto ele resolve na hora; se você insistir, ele faz e registra.
15. Uma OS, um objetivo: pedido novo no meio do trabalho vira outra OS na fila. Exceções: o que quebra
    a entrega, vários ajustes no mesmo arquivo e correção da própria entrega.
16. O território de uma empreitada aprovada é de quem a conduz: ali não se pede nova licença a cada passo (os pedidos
    de permissão do app continuam). Fora dele, valem as outras regras. Dúvida estaciona o passo, e o resto segue. O
    território nunca cobre produção nem ato sem volta; a única exceção é o envio com o teto aprovado. Só vale se o
    regimento da sua sede define a empreitada.

## Cerimônia proporcional

| Nível | Quando | Ritual | Modelo · esforço |
| --- | --- | --- | --- |
| N1 mecânico | Mover, renomear, limpar, conferir, ajuste de texto | Uma linha de triagem e execução | O mais barato, baixo |
| N2 rotina | Correção localizada, documento, legenda, configuração | Uma linha de triagem e execução | Intermediário, médio |
| N3 recurso | Várias partes do código, teste novo, integração, vídeo | Triagem completa gravada; o "vai" nos casos abaixo | Intermediário, alto |
| N4 crítico | Arquitetura, segurança, dados, incidente em produção | Triagem completa gravada; o "vai" se toca produção ou dados e nos casos abaixo | O mais capaz, alto |
| N5 impasse | O que já falhou um nível abaixo | Triagem completa e o "vai" | O mais capaz, máximo só com ok do dono |

Vale o que o regimento da sua sede disser. Se o regimento da sua sede dispensa a espera (o regimento modelo dispensa),
a tarefa de N3, e a de N4 que não toca produção nem dados, segue sem o "vai" quando fica dentro do projeto (só nos
arquivos dele, nesta máquina, sem nada que saia dela) e tem volta: a triagem é gravada em arquivo, na OS ou na fila, e o dono
lê depois e pode mandar parar. Esperam o "vai" mesmo assim: o que pede efeito externo, envio a terceiros ou gasto
(cada um com teto), o N4 que toca produção ou dados, o que não tem volta e o N5. Na dúvida se tem volta, espera. Se o
regimento não dispensa a espera, ou não diz, toda tarefa de N3 em diante espera o "vai". "pode" libera produção e
exclusão irreversível e vira arquivo de autorização. Os dois valem ditos ao gerente
ou à Diretoria; dito à Diretoria, só depois de gravado em `diretoria/palavras/`.
Consulta sem efeito colateral não tem triagem; "vai direto" classifica e executa sem esperar, e por isso não aprova
envio a terceiros nem produção.
Na empreitada é diferente: a aprovação do plano é digitada no chat de quem vai executar; o que for dito à Diretoria, ou
repassado por outro chat, fica como registro e não a substitui.

## Um pedido do começo ao fim

1. O proprietário pede ao gerente do projeto, no chat dele, ou à Diretoria, que grava o pedido em
   arquivo e o repassa ao gerente.
2. O gerente faz a triagem, confere a fila e, se for N3 ou mais, grava a triagem; espera o "vai" nos casos da
   Cerimônia proporcional, e em toda tarefa de N3 em diante se o regimento da sua sede não dispensa a espera.
3. O gerente escreve a OS e registra o recurso como ocupado.
4. O gerente abre o executor por cartão de tarefa, com o modelo do nível; o executor confere o modelo
   e trabalha numa cópia isolada.
5. O executor entrega: commit, relatório, recurso liberado. Dúvida que muda o rumo (regra 11): se o regimento da sua
   sede dispensa a parada e a escolha tem volta, decide, grava em `decisoes/` e segue; se não tem volta (produção,
   exclusão irreversível, envio a terceiros, gasto), para e registra, e também na dúvida se tem volta ou se o regimento
   não dispensa.
6. O gerente confere no Git e integra. Mesclar na `main` que publica ou está em uso, ou sem saber se publica, é
   portão: só com o seu "pode" em arquivo, que cita o commit que você conferiu; sem ele, para antes da mescla.
7. Publicar é produção: "pode" do dono (ao gerente, ou à Diretoria, que repete o que entendeu e grava com a
   confirmação dele), autorização em arquivo, plantão executa.
8. Arquivamento: vale o que o regimento da sua sede disser. Se o regimento da sua sede dispensa o pedido (o regimento
   modelo dispensa), com a OS integrada à `main` e o relatório aceito, quem contratou arquiva o chat do executor sem
   pedir ao proprietário: arquivar é reversível (o chat volta; um arquivo que o Git ignora na cópia de trabalho do
   executor pode não voltar). Vale também para a OS integrada ao branch do lote ou da empreitada a que pertence (a linha
   de trabalho que junta várias OS antes de irem para a `main`), se o regimento cita esse branch; se cita só a `main`,
   só a `main`. Se o regimento não dispensa ou não diz, ou a OS está parada, recusada, com pendência ou ainda não
   integrada: pede o arquivamento. Nunca apagar. Antes de arquivar o chat de um executor com cópia de trabalho própria
   (worktree), listam-se, só pelo nome e sem abrir, os arquivos que o Git ignora nela (o `.env`, dados locais, saídas):
   o app pode remover a cópia ao arquivar, e com ela esses arquivos. Se algum deles segura a cópia (abaixo), o chat não
   é arquivado: pede-se ao proprietário. Se o regimento da sua sede dispensa o pedido também para a cópia, ela sai sem
   pedir quando o trabalho dela já está guardado na `main` ou nesse branch, não tem nada pendente e ninguém trabalha
   nela; se houver arquivo ignorado que só exista ali, ela fica e vira pendência, e também com o `.env`, um dado local
   ou na dúvida, porque nome igual em outro lugar não prova que é cópia. Senão, pede. O branch fica, e
   por isso ela sai pelo Git, não pela remoção do app, que passa pelo plugin e apaga o branch já guardado. O estado
   fica nos arquivos.

Pedido que toca outro projeto sobe à Diretoria, que registra no destino certo.

## Empreitada: várias tarefas com uma aprovação

**O que é.** Um grupo de ordens de serviço de um projeto, com um plano que você aprova uma vez. As OS correm em
sequência no mesmo chat, por assistentes de quem conduz, num branch próprio, sem cartão por OS.

**Quando usar.** Quando o trabalho viraria várias OS encadeadas e o resultado dá para conferir no fim. Tarefa pequena
continua sendo OS avulsa. A empreitada exige Git no repositório do projeto (sem Git, siga por OS normais).

**O que você faz antes.**

- Lê o resumo: objetivo, o que fica fora, o território, os efeitos fora da máquina (A2, cada um com teto), os portões
  (A3) e a lista do pré-voo. Mandar algo a terceiros só é A2 com o teto por extenso que você aprovou; publicação é
  sempre portão.
- Vê no pré-voo, com a prova, se mesclar na `main` é portão (porque ela publica ou é o que está em uso). Não achar
  arquivo de deploy não é prova; sem saber, é portão.
- Faz de uma vez o que só você faz: decisões, logins, segredos (pelos nomes) e permissões do app.
- Aprova no chat de quem vai executar. Essa aprovação é o "vai" das OS do plano. O que você disser à Diretoria fica
  registrado, mas não substitui essa aprovação.

**Durante.** Dúvida ou bloqueio estaciona o passo, e o resto segue. Os pedidos de permissão do app continuam, e um
chat não acorda sozinho: se ele fechar ou o limite de uso acabar, você pede a retomada. O porteiro do plugin não libera
nada a mais; só enquanto há worktree de empreitada ele deixa de liberar o `merge` fora dela, o `pull` de outro branch e
a escrita na pasta principal do projeto. É rede, não trava. Envio a terceiros com teto: só quem conduz envia, com
registro antes e depois de cada envio; na dúvida, não se reenvia.

**O que você faz depois.** Confere o resultado, pronto para ver, com o diário e o relatório já fechados. Só então dá o
"pode" do que é publicação final, exclusão irreversível ou outro ato sem volta, e da mescla na `main` quando ela é
portão, com autorização própria em arquivo: a aprovação do plano não vale como esse "pode". O "pode" cita o commit que
você conferiu; mudança depois dele volta à sua conferência.

A empreitada só existe se o regimento da sede a define. Sede criada antes de o modelo trazê-la precisa levar o texto
para o regimento dela; o plugin não faz isso sozinho. Sem a definição, o trabalho segue por OS normais.

## Onde as coisas moram

Organizar por projeto, não por tipo. Cada projeto é uma pasta irmã das outras; a relação entre projetos
(`fabrica`, `grupo`) fica no manifesto. Dois modos de sede, escolhidos no primeiro uso: **agregador**
(projetos dentro da pasta da sede; para quem começa do zero) e **registro** (projetos onde já estão,
só apontados no manifesto; para quem já tem repositórios). Nos dois, a sede guarda só governança,
modelos, infraestrutura e o plugin; arquivos da sede em `diretoria/`, do projeto em `ops/`. O histórico de
conversas e a memória da IA ficam ligados ao caminho da pasta: quando um projeto muda de pasta, não vão sozinhos, e
as conversas abertas são encerradas e recomeçam pela passagem. Uma pasta que a pessoa já tinha pode ser registrada onde está ou trazida para a sede (o
caminho dela muda; o `/intoca:comecar` explica o custo e decide uma pasta por vez). Chat assume o cargo na pasta do
seu recurso; se ser contratado fora, o plugin avisa e o chat se corrige.

## Perguntas frequentes

- **Com quem eu falo?** Com o gerente do projeto; com a Diretoria para estrutura e pedidos que envolvem
  mais de um projeto; com a Secretaria para saber o que espera por você.
- **Por que não peço direto ao executor?** Ele é contratado para uma OS e morre com ela. Pedido fora da OS vai
  para o relatório. Quem reordena prioridades é o gerente.
- **O que é produção?** A publicação final: pôr no ar (um site, um app), mexer em domínio ou DNS, postar em redes e
  tudo o que chega a público aberto ou indeterminado ou torna algo público (newsletter, repositório público); e também
  apagar sem volta e qualquer outro ato sem volta. Só com assinatura em arquivo, dada no fim. Mandar algo a pessoas
  certas é envio: também com assinatura, que pode vir antes, com o teto por extenso que você aprovou.
- **Posso aprovar de uma vez posts agendados?** Só publicação de blog ou de rede social: lote revisado (peças e
  calendário) com um "pode" único, o da publicação, dado depois de você ver as peças prontas, com autorização própria em
  arquivo, nunca dentro do "vai" ou da aprovação do plano (numa empreitada, é portão). A autorização cita canal e conta,
  cada peça (caminho e commit, com legenda e mídia dentro) e cada data; quem executa lê daquele commit, confere antes,
  não publica atrasado e não repete na dúvida, e você pode cancelar. Peça alterada, não vista ou sem commit não está
  coberta.
- **O chat foi arquivado; perdi algo?** O chat não: arquivar é reversível, e o que importa está nos arquivos do Git. Só
  um arquivo que o Git ignora na cópia de trabalho do executor (como o `.env`) pode não voltar, se a cópia sair junto;
  por isso ele é listado antes, e o que só existe ali segura a cópia. Excluir chat é proibido.
- **Por que o chat pediu para trocar o modelo?** Cada nível usa um modelo de custo diferente; o chat
  confere antes de agir para não gastar o caro no trabalho do barato.
- **O chat disse que está na pasta errada.** Ele se corrige trocando a pasta; se não conseguir, feche e
  reabra na pasta certa; a passagem garante que nada se perde.
- **Digitei no chat errado. E agora?** O chat avisa em uma linha que o assunto não é dele e oferece
  encaminhar ao lugar certo. Se for consulta, ele responde na hora. Se você insistir, ele faz aqui
  mesmo e registra o desvio.
- **Posso usar outra IA?** Pode: regimento, fila, OS e relatórios são arquivos de texto. Só as mensagens
  entre chats e os avisos do plugin são do Claude.
