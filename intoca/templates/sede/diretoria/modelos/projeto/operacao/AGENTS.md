# <projeto> · carta do projeto (operação)

Leia antes: `<sede>/AGENTS.md` (regimento) e `<sede>/WORKSPACE.md` (mapa). Esta carta só
especializa o regimento para este projeto: pode ser mais estrita que ele, nunca mais solta; onde for mais
estrita, vale a carta; em qualquer outra divergência, o regimento.

## O que é

Operação recorrente: contas, agendas, filas e publicações. Canais: <canais>. Ferramenta:
<stack ou serviço>. Porte: <ocasional | pequeno | médio | grande>
(ver `<sede>/diretoria/modelos/projeto/porte.md`).

## Recursos e quem os ocupa

A ocupação vive em `ops/fila.md`. Recursos deste projeto: cada conta ou canal, as agendas e filas
de publicação e a produção. Um editor por recurso; leitura é livre.

## Regras do tipo

- **Tudo é produção.** Publicar, agendar, responder, enviar ou alterar conta é efeito externo e
  exige autorização registrada em arquivo, qualquer que seja o nível da tarefa. Aqui o envio a terceiros também é
  produção e pede o "pode" no fim: um teto aprovado no planejamento (triagem ou envelope) não vale como essa
  autorização. O lote programado é o caminho para a publicação agendada de blog ou de rede social.
- **Uma autorização por publicação (ou pelo lote programado).** O arquivo diz o quê, em que
  canal, em que janela e quem autorizou. O executor lê o arquivo antes de agir; sem arquivo,
  para e registra.
- **Lote programado** (só publicação de blog ou de rede social): lote revisado (peças e calendário) com um "pode"
  único, dado depois de o proprietário ver as peças prontas, com autorização própria em arquivo, nunca dentro do "vai"
  ou da aprovação do plano. A autorização cita canal e conta, cada peça (caminho e commit, com legenda e mídia dentro) e
  cada data. Quem executa lê daquele commit, confere antes, não publica atrasado e não repete na dúvida; o proprietário
  pode cancelar. Peça alterada, não vista ou sem commit não está coberta. Envio, resposta ou disparo agendados não entram no lote: cada um tem o seu "pode".
- **Rascunho não é publicação.** Preparar texto, imagem e agenda é trabalho livre; só o ato de
  publicar ou enviar exige autorização.
- **Exclusão e envio são irreversíveis.** Apagar publicação, conta ou contato, ou enviar a
  terceiros, só com autorização em arquivo do "pode" dado no fim, nunca com um teto pré-aprovado.
- **Credenciais fora do Git.** Senhas, tokens e chaves nunca entram em arquivo, OS ou
  relatório.

## Cargos do projeto

- **Gerente · <projeto>:** fila, triagem e recursos; prepara as autorizações para o "pode" do
  proprietário; contrata executores por OS.
- **Plantão · Publicação · <projeto>:** executa as publicações autorizadas, uma a uma, e registra
  o resultado.
- **Executor · <PREFIXO>-NN tema:** uma OS, um recurso; entrega, relatório e arquivamento.
- **Assistentes** (revisor, pesquisador): só leitura, chamados por um chat.
  Única exceção: dentro de uma empreitada aprovada, o assistente de uma OS escreve e faz commit, só na worktree
  que a ordem indicar. O revisor confere o
  conteúdo antes de cada publicação.

## Níveis e modelos

Os níveis N1 a N5, os modelos e os esforços são os do regimento (`<sede>/AGENTS.md`, "Cerimônia
proporcional"). A autorização em arquivo vale em qualquer nível.

## Documentação canônica

- Fila, OS e relatórios: `ops/`.
- Calendário e linha editorial: <arquivo>.
- Autorizações: `<projeto>/ops/autorizacoes/`.
