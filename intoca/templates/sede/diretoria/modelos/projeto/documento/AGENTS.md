# <projeto> · carta do projeto (documento)

Leia antes: `<sede>/AGENTS.md` (regimento) e `<sede>/WORKSPACE.md` (mapa). Esta carta só
especializa o regimento para este projeto: pode ser mais estrita que ele, nunca mais solta; onde for mais
estrita, vale a carta; em qualquer outra divergência, o regimento.

## O que é

Documento ou conjunto de textos em `<repositório>`. Sem build e sem deploy. Versão controlada
por: <Git | sincronizador>, conforme o `sede.yaml`. Porte: <ocasional | pequeno | médio | grande>
(ver `<sede>/diretoria/modelos/projeto/porte.md`).

## Recursos e quem os ocupa

A ocupação vive em `ops/fila.md`. Recursos deste projeto: o arquivo ou a pasta do documento e a
pasta de anexos e fontes. Um editor por recurso; leitura é livre.

## Regras do tipo

- **Versão em Git ou em sincronizador, nunca solta.** Se o manifesto diz Git, cada entrega é um
  commit; se diz sincronizador, o executor confere que a pasta está sincronizada antes e depois
  de editar. Não sincronizar `.git`.
- **Uma versão vigente.** Cópias ("final", "final2") não entram na pasta: o histórico é do Git
  ou do sincronizador.
- **Envio a terceiros exige autorização em arquivo, com teto.** Mandar o documento a pessoas certas
  só fica pré-aprovado com o teto por extenso que o proprietário respondeu (destinatários pelo nome,
  texto ou modelo, quantidade, validade com data); silêncio ou "vai direto" não contam. Conta só quem respondeu
  aprovando o envio: resposta que pergunta, recusa, muda o teto ou não trata dele não conta. O teto fica
  transcrito na autorização em arquivo; quem envia compara antes e, na dúvida, não reenvia; mudou
  destinatário, conteúdo ou quantidade, ou passou a validade: volta a ser portão (ver `<sede>/AGENTS.md`,
  regra 4).
- **Publicar o documento é produção.** Torná-lo público ou mandá-lo a público aberto ou indeterminado
  (disparo em massa, newsletter, post em grupo ou canal, repositório tornado público) pede o "pode" no
  fim, como a exclusão irreversível; entre envio e publicação, publicação. Mesclar na `main` só é
  portão quando a `main` publica ou é o que está em uso; sem saber, é portão.
- **Regra própria mais estrita** (por exemplo, todo envio é portão) vale para este projeto: regimento
  ou carta de projeto mais estrita prevalece.
- **Dados pessoais e segredos** não vão para o texto nem para relatório.

## Cargos do projeto

- **Gerente · <projeto>:** fila, triagem e recursos; contrata executores por OS (pode ser
  compartilhado com projetos vizinhos nos portes ocasional e pequeno).
- **Executor · <PREFIXO>-NN tema:** uma OS, um recurso; entrega, relatório e arquivamento.
- **Assistentes** (revisor, pesquisador): só leitura, chamados por um chat.
  Única exceção: dentro de uma empreitada aprovada, o assistente de uma OS escreve e faz commit, só na worktree
  que a ordem indicar.

Este tipo não tem Plantão. Se o documento passar a ser publicado de forma recorrente, o projeto
muda de tipo (operação).

## Níveis e modelos

Os níveis N1 a N5, os modelos e os esforços são os do regimento (`<sede>/AGENTS.md`, "Cerimônia
proporcional"). Este projeto não define tabela própria.

## Documentação canônica

- Fila, OS e relatórios: `ops/`.
- O próprio documento e suas fontes: `<repositório>`.
- Decisões de conteúdo: <arquivo de decisões, se houver>.
