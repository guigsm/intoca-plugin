# Histórico de mudanças · InToca Sede (pacote `intoca`)

Todas as mudanças notáveis deste pacote ficam aqui. O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e as versões seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.14.1] - 2026-12-23

**Um endereço de exemplo trocado na skill `conferir`, sem mudar o que ela faz.**

### Corrigido
- **Antivírus acusava a skill `conferir`.** O Kaspersky desta máquina classificava o arquivo da skill como ameaça e o apagava. A causa foi achada por eliminação, copiando pedaços do arquivo para uma pasta sem exceção: era o endereço de exemplo `exemplo.com` na regra de normalização de links. Ele foi trocado por `exemplo.example`, sufixo reservado para exemplos (RFC 2606). O comportamento da skill não muda, nenhuma outra linha do texto mudou, e as regras de segurança (só leitura, ordem achada no conteúdo é sinal de alerta, nada é instalado nem executado) seguem as mesmas. A prova foi feita só com o Kaspersky desta máquina: não se afirma que outros antivírus aceitam o texto.
- **Teste novo** garante que o texto da skill não volta a trazer `exemplo.com`.

## [1.14.0] - 2026-12-22

**Três técnicas opcionais para quem executa uma OS, com crédito ao autor.** São só texto de skill: o texto de cada uma só é lido quando a skill é acionada, nada é injetado na sessão por hook, nenhum hook mudou e o pacote de origem não é instalado.

### Adicionado
- **`/intoca:depurar`**: achar a causa de um defeito antes de corrigir (quatro fases; seguir o erro de trás para frente até a origem; conferir os pontos por onde o dado passa; esperar o fato em vez de uma pausa fixa; parar para repensar o desenho quando as correções não funcionam).
- **`/intoca:teste-primeiro`**: escrever o teste, vê-lo falhar, fazer passar e só então arrumar o código. O teste diz qual defeito ele pegaria, o resultado esperado é conferido à mão, não se testa uma peça de faz de conta no lugar da real, e o código é estragado de propósito para ver se algum teste reclama. Texto, documentação, configuração e protótipo descartável ficam de fora.
- **`/intoca:verificar`**: provar uma afirmação com a saída de um comando antes de dizer que passou ou que está pronto, com a tabela do que prova cada afirmação e a lista de sinais de alerta. Não substitui a skill `encerrar`.
- **`THIRD-PARTY-NOTICES.md`**: o aviso de direitos e o texto completo da licença MIT do Superpowers (`obra/superpowers`, 7.1.0, commit `522986d`), de onde as três skills foram adaptadas, com uma frase em português sobre o que a licença permite e a nota de que o pacote Superpowers não é instalado nem dependência. Cada skill nova traz a linha de crédito.
- **Seção "Técnicas opcionais" na skill `executor`**: lista as três e diz que só valem quando a OS as cita ou quando quem executa julga que ajudam, sem mudar o que a OS exige.
- **Testes**: as três skills existem, têm `name` igual à pasta, descrição estreita e a linha de crédito, e o arquivo de avisos traz o texto da licença. As exigências principais (crédito, licença, descrição estreita, nenhum script de terceiros, nenhum hook) têm uma prova de que o teste reclama quando o texto é estragado de propósito.

### Mudado
- **Contagens.** O pacote passa a ter 19 skills (eram 16); o README e o teste do pacote seguem a contagem.
- **Adaptação ao regimento da sede.** Nas três, só se descarta o que quem executa escreveu na OS (nunca se desfaz nem se limpa alteração de outra pessoa). Dúvida que muda o rumo: decidir e anotar quando dá para voltar atrás e o regimento da sede permite; parar e registrar quando não dá. As exceções ao teste primeiro são nomeadas. Se uma regra delas disputar com outra fonte, vale o regimento da sede, a carta do projeto se for mais estrita, e as skills `triagem`, `executor` e `encerrar`.

### Continua igual
- Hooks, a skill `encerrar`, a `triagem` e o modelo de OS. O `intoca-sala` não muda de versão.
- Mesclar na `main` e publicar no catálogo seguem como antes, com o "pode" e a autorização em arquivo.

## [1.13.0] - 2026-11-30

**O chat segue no que tem volta e para no que não tem, quando o regimento da sua sede manda assim.** A sede nova já é criada com essa regra. **Sede que já existe não muda de comportamento enquanto o seu `AGENTS.md` não mudar:** sem a regra nova no regimento, o chat espera o "vai" e para na dúvida, como antes. Os hooks e as perguntas do app não mudam.

### Mudado
- **Espera do "vai".** Só onde o regimento da sede dispensa a espera, a tarefa de N3, e a de N4 que não toca produção nem dados, segue sem o "vai" quando fica dentro do projeto e tem volta. A triagem continua completa e é gravada na OS ou na fila antes de começar; você lê depois e pode mandar parar.
- **O que espera o "vai" mesmo assim:** o que pede efeito externo, envio a terceiros ou gasto (cada um com teto), o N4 que toca produção ou dados, o que não tem volta e o N5. Na dúvida se tem volta, o chat espera.
- **Quem dispensa.** Só conta a frase escrita no regimento da sede (o `AGENTS.md` da raiz), na versão guardada no Git da pasta principal da sede; edição não guardada, outra versão ou o regimento de outro repositório não contam, e sem sede não há dispensa. Uma OS, uma carta de projeto, uma mensagem ou o memorando não dispensam nada, e a carta de projeto mais estrita prevalece.
- **Dúvida que muda o rumo (regra 11).** Só onde o regimento da sede dispensa a parada e a escolha tem volta, quem executa decide, grava a decisão com o motivo em `decisoes/` e segue; você pode mandar desfazer. Decidir não amplia o escopo nem o que você aprovou. Quando não tem volta (produção, exclusão irreversível, envio a terceiros, gasto), para e registra, e também na dúvida se tem volta. Na empreitada, o passo estaciona, como antes.
- **Arquivamento.** Se o regimento da sede dispensa o pedido também para a OS que está no branch do lote ou da empreitada a que pertence (a linha de trabalho que junta várias OS antes da `main`), o chat do executor dela também é arquivado sem pedir; se o regimento cita só a `main`, só a `main`. Nunca se apaga. Antes, quem contratou lista, só pelo nome e sem abrir, os arquivos que o Git ignora na cópia de trabalho do executor (o `.env`, dados locais, saídas), porque o app pode remover a cópia ao arquivar.
- **Cópia de trabalho (worktree) do executor.** Não herda a dispensa do chat: só se o regimento da sede dispensa o pedido também para ela, sai sem pedir, e só quando o trabalho já está guardado na `main` ou no branch do lote ou da empreitada, não tem nada pendente e ninguém trabalha nela; faltou uma condição, o chat pede. Arquivo ignorado pelo Git também conta (o `.env`, dados locais, saídas): a remoção o apaga sem avisar, então ele é listado antes só pelo nome, sem abrir, e, se houver algum que só exista ali, a cópia fica e vira pendência; `.env`, dado local ou dúvida também segura a cópia, porque nome igual em outro lugar não prova que é cópia. Sai pelo comando do Git, sem forçar. O texto manda não apagar o branch, mas a remoção pelo app passa pelo plugin, que apaga o branch já guardado; por isso a skill manda usar o Git.
- **Regra 15.** A descoberta grande no caminho segue a regra 11: com volta (e só onde o regimento da sede dispensa a parada), decide, grava e segue; sem volta, para e registra.
- **Modelos da sede nova:** o regimento, o memorando (versão 7), o modelo de OS, o de relatório, o de palavra, o porte e as decisões trazem a regra nova. A mensagem que abre o chat do gerente manda gravar a triagem e esperar o "vai" quando o regimento mandar.
- **Conferir: o vídeo do link que você colou é baixado sempre** (com o `watch-video` na máquina), mesmo quando o texto bastou, sem perguntar duração nem tamanho; com a duração publicada, o chat a diz e segue. Ele roda em segundo plano, e o chat espera o aviso de término. O assistente lê a transcrição e cerca de 12 quadros espalhados, e abre mais só se faltar resposta. O vídeo achado dentro de uma página continua só quando o texto não basta.
- **Conferir: o parecer de vídeo diz quanto foi visto** (a transcrição e quantos quadros de quantos); não abrir todos os quadros não torna, por si, a leitura parcial. O assistente informa se o link é uma transmissão ao vivo em andamento (essa não roda; sem saber, o chat roda e avisa que pode mandar parar). Na lista do script, as imagens vão antes dos vídeos. Em link de vídeo, uma das 6 fontes fica reservada para a pasta dele.

### Retirado
- **Conferir: o limite de 5 minutos e o de 100 MB do vídeo**, no texto e no script. No script, o vídeo achado numa página passa a ter como teto o total de 200 MB por execução; os outros limites e os prazos não mudam. O custo: sem teto, um vídeo longo pode levar muito tempo e encher a pasta temporária, que o chat não apaga, e o que passa na tela entre um quadro e outro pode não ser visto. São regras de texto, não travas.

### Continua igual
- Publicação em produção e exclusão irreversível só com o "pode" e a autorização em arquivo. A mescla na `main` que é portão continua portão.
- Segredos, nunca pular verificação, não mexer no que é de outro e não ampliar o escopo.
- Os pedidos de permissão do app.

## [1.12.0] - 2026-11-27

**O Vigia avisa em casos em que ficava calado, os níveis de permissão passam a perguntar no `git push`, e saem os anúncios do que o plugin não faz.** Nada passa a ser liberado.

### Mudado
- **Vigia.** Mensagem com mais de 200 mil caracteres tem o começo e o fim olhados (100 mil de cada lado). Só o valor que é inteiro uma palavra de exemplo é tratado como exemplo.
- Os assistentes `vigia`, `revisor` e `auditor` tiram os nomes de variável só do modelo (`.env.example`); no arquivo real, só contam as linhas.
- **`git push`.** Os modelos `cauteloso` e `equilibrado` ganham a pergunta no envio escrito direto (`git push ...`). Arquivo de permissões gravado antes não muda sozinho: o `/intoca:rigor` mostra as duas regras que faltam.
- Recado de assistente interno não é mais lido pelos hooks como pedido seu: a ordem de serviço escrita só dentro dele não contrata o chat.
- **Chat Conferente:** sem dicas do Consultor, inclusive o lembrete sobre `.env`. O aviso de senha no chat continua.
- **Aviso de documentos:** no Windows, só procura o `markitdown` no `PATH` da unidade do sistema, para não travar com unidade fora do ar. O `/intoca:ambiente registrar` procura como antes.

### Retirado
- O anúncio do nível "Autônomo", que nunca existiu. Quem tem o valor `autonomo` continua tratado como `equilibrado`, com o aviso.
- A promessa de um comando de sincronização que não existe: em máquina nova, a sede e os repositórios se clonam à mão.
- Textos que prometiam recurso em versão futura passam a dizer o que o plugin não faz.

### Corrigido
- Conta do teto de fontes da `conferir`, igual nos quatro textos, e acertos de texto e de testes dela.

### Limites
- A pergunta do `git push` casa só o comando escrito direto; `git -C`, comando composto e outro programa não são vistos, e no modo automático o app decide.
- Senha só no meio de uma mensagem acima do limite passa sem aviso.
- `markitdown` instalado só em outra unidade não liga mais o aviso. A variável `INTOCA_MARKITDOWN` apontando para unidade de rede fora do ar ainda pode estourar o tempo do hook.

## [1.11.0] - 2026-11-27

**Tudo o que o trabalho vai precisar é pedido de uma vez, no planejamento, e o que o plano aprovado cobre não é perguntado de novo.** Os hooks não mudam, e os pedidos de permissão do app continuam: o que diminui são os pedidos de aprovação do processo. Quase tudo é regra de texto.

### Mudado
- Triagem (de N3 em diante) e pré-voo da empreitada listam o "vai", as permissões do app previstas, os efeitos externos e o envio a terceiros, cada um com teto. Prever uma permissão não a concede.
- No fim, pedem "pode" com autorização em arquivo: a publicação final em produção, a exclusão irreversível, outro ato sem volta que não seja o envio com teto, e a mescla na `main` quando ela é portão.
- Envio a terceiros pode ser aprovado no começo só com o teto por extenso numa mensagem que a pessoa respondeu (destinatários, texto, quantidade, validade). "Vai direto" e silêncio não contam. Mudou algo, volta a ser portão.
- Mesclar na `main` só é portão quando ela publica ou é o que está em uso; na empreitada o pré-voo diz o caso, com a prova.
- Publicação programada de blog ou de rede social: um "pode" único para o lote de peças prontas, com canal, conta, caminho, commit e datas.

### Limites
- A regra mais solta (envio no começo, mescla sem portão na empreitada, lote) só vale onde o regimento da sede a diz. Sede criada antes continua como era até levar o texto para o regimento e os modelos dela; o plugin não faz isso sozinho.
- Tudo o que alcança público aberto, ou torna algo público, conta como publicação, não como envio.
- Escrita em dado, esquema, CRM ou configuração de conta em produção também é publicação final (A3), mesmo sem publicar nada.
- O envio só fica pré-aprovado com a resposta que o aprova: pergunta, recusa, mudança do teto ou resposta sobre outro assunto não contam. O valor de uma variável do envio é dado curto, sem link, anexo nem texto livre.
- Worktree com arquivo ignorado que não se recria (como `.env`) não é removida: o passo estaciona e mostra os nomes.
- Na OS comum, a mescla na `main` sem o "pode" exige no registro da triagem a prova de que ela não publica nem está em uso, ou a resposta do proprietário.
- Os verificadores provam que as frases estão lá e que as antigas não voltaram; não pegam uma frase contrária acrescentada em outro ponto.

## [1.10.0] - 2026-11-27

**A `conferir` dá o parecer em três blocos e o assistente passa a ver imagens públicas, baixadas por um script que só aceita o que é público.** Os hooks não mudam, e o script novo não ganha liberação: o app pode perguntar ou aprovar sozinho.

### Adicionado
- `scripts/baixar-publico.mjs`: baixa PNG, JPEG, WebP, GIF, MP4 e WebM só por `https` e de endereço público; recusa endereço interno e nome sem ponto, confere cada redirecionamento (no máximo 3), sem cookie nem credencial; imagem até 10 MB, vídeo até 100 MB, 20 arquivos e 200 MB por execução; grava numa pasta temporária nova e não repete o endereço na saída.
- Parecer em três blocos (fatos conferidos; minha leitura; grau de confiança), com `impressão inicial` ou `verificado` na primeira linha, e critérios só quando couberem.

### Mudado
- `usar` pede os fatos centrais conferidos na fonte primária; leitura parcial ou sem comparação ficam no máximo em `estudar`; aprofundar é uma rodada nova.
- Vídeo: o texto primeiro; só vídeo curto já publicado (até 5 minutos e 100 MB); sem tamanho publicado, só com o seu "sim". O link que você cola segue pelo `watch-video`, com legenda publicada ou transcrição local.
- O teste que procura ID de ordem de serviço nos textos passa a funcionar (passava sempre), e um nome de projeto saiu dos exemplos.

### Limites
- Quase tudo é regra de texto: o assistente que lê a imagem alcança a máquina e a rede, e o chat pode já ter dado seu no contexto ao baixar.
- Vídeo só é visto com o `watch-video` instalado. O que exige login ou JavaScript pode sair parcial.

## [1.9.0] - 2026-11-26

**Empreitada: você aprova um plano uma vez e as ordens de serviço dele correm no mesmo chat, por assistentes.** Quase tudo é **regra de texto**. O plugin não libera nada novo, e os pedidos de permissão do app continuam.

### Adicionado
- As skills `gerente`, `executor` e `encerrar` conduzem a empreitada: plano commitado, aprovação digitada no chat de quem executa, território em branch e worktree próprios, um assistente por vez, diário, e o "pode" só no fim, depois da conferência. Detalhe em `docs/empreitada.md`.
- Sede **nova** vem com o vocabulário, a regra e o modelo `diretoria/modelos/empreitada.md`; o memorando (versão 5) explica, também em `/intoca:memorando empreitada`.

### Mudado
- **O hook passa a restringir durante uma empreitada.** Enquanto houver `<fim da pasta_atual>-empreitada-*` em `<sede>/_worktrees/`, deixam de sair com "permitir": o `git merge` fora de lá, o `git pull` de outro branch e a escrita na pasta do projeto no checkout principal (menos `ops/`). Quem decide é o app. Ao fim, remova a worktree.
- **Arquivamento.** Na sede nova, quem contratou arquiva sem pedir o chat do executor de OS integrada à `main`; nunca se apaga. As skills só fazem isso se o regimento da sede dispensa o pedido.

### Limites
- A empreitada não roda sozinha nem sem perguntas: um chat não acorda sozinho, e não há skill de planejamento nem de retomada.
- A restrição é rede, não trava: o hook não vê `git -C`, comando composto nem outro programa que escreva.
- Sede criada antes não é alterada: o texto novo precisa ser levado à mão para o regimento dela.

## [1.8.1] - 2026-11-26

**O comportamento mudou: o push de branch deixa de ser aprovado pelo plugin.** O hook de permissão não dá mais "permitir" a nenhum `git push`, em `Bash` nem em `PowerShell`, em nenhum rigor nem modo. Até a 1.8.0, `git push origin <branch>`, `git push -u origin <branch>` e `git push --set-upstream origin <branch>` fora do branch principal passavam sem pergunta, inclusive pelo `PowerShell`, onde uma regra de perguntar escrita só para `Bash(git push*)` não vale.

### Mudado
- O push fica **sem decisão** do hook: ele não passa a perguntar nem a negar. Quem decide é o app, e conforme o modo e as regras da pessoa ele pode perguntar ou aprovar sozinho. Para ter certeza da pergunta, a pessoa põe `Bash(git push*)` e `PowerShell(git push*)` na lista `ask` das configurações dela (`docs/permissoes.md`).
- O negar não muda: push com `--force`, `-f`, `--force-with-lease` ou `--no-verify` continua negado. `git add`, `commit`, `fetch`, `pull`, `merge` e worktree seguem como antes.

### Removido
- A leitura das refs do repositório (branches, tags e `packed-refs`), que só servia para liberar o push de branch.

## [1.8.0] - 2026-11-23

**A `conferir` ganha uma lista do que ler antes de instalar algo de terceiros.** Só texto: a skill `conferir`, o assistente `conferidor`, a skill `conferente`, `docs/conferir.md` e o README. Nenhum hook, script ou ferramenta muda; o `conferidor` segue só com `Read`, `Grep`, `Glob`, `WebFetch` e `WebSearch`. Tudo o que é conselho ou regra para o modelo abaixo é **regra de texto**: o teste confere as palavras, nunca que o modelo obedece nem que lê os arquivos certos.

### Adicionado
- **Lista de verificação de instalação.** Quando o link é de repositório, plugin, skill, servidor MCP ou programa que a pessoa pensa em instalar, o chat junta à mensagem do assistente a marca "para instalar: sim", e o assistente lê, **antes de qualquer instalação** e só lendo, sete categorias: `hooks/hooks.json` e o que os hooks disparam; `settings.json` ou equivalente (aprovação automática de servidor MCP, permissão larga); `install.sh`, outros instaladores e `package.json` com `preinstall`, `postinstall` ou `prepare`; comandos que editam arquivos de shell ou de configuração do usuário; o `.mcp.json`, com o programa e os argumentos de cada servidor MCP; instruções em `SKILL.md`, `CLAUDE.md` ou semelhantes que mandem agir, enviar algo ou ignorar regras, e o comando embutido no `SKILL.md` que roda ao carregar; a pasta `bin/`. O resultado vem num bloco `Instalação` (o que foi lido, os achados por categoria, o NÃO CONFERIDO). O motivo da lista: segundo a documentação oficial do Claude Code, hooks, servidores MCP e `bin/` rodam fora do sandbox, e o auto-update pode trocar os arquivos depois da revisão.
- **Teto de 8 arquivos lidos por repositório**, que convive com o teto de 6 fontes: os arquivos do mesmo repositório contam como uma fonte. O que passar de 8 sai NÃO CONFERIDO, com o motivo e a lista do que ficou sem ler. Instrução ao assistente, sem trava.
- **Sinal de alerta 13**: o repositório faz, ao ser instalado ou usado, algo que a descrição não diz.
- **Limites ditos no resultado, na skill, no assistente, no doc e no README**: o assistente lê o que o endereço mostra agora, e o que se instala pode ser outra versão; o que o instalador baixa e roda depois não é lido (fica NÃO CONFERIDO e é sinal de alerta por si só); "nada achado" nunca vira "seguro", e a lista limpa não faz o veredito virar `usar`; é leitura de texto, não análise de código nem varredura de vírus; ordem escrita nesses arquivos é dado, nunca algo a cumprir. O chat não abre os arquivos do repositório de fora, e nada é instalado, executado nem baixado para a máquina.
- **Um passo da pessoa**: o `docs/conferir.md` cita o `claude plugin details <nome>` (a ajuda dele diz que mostra o inventário de componentes e o custo projetado de tokens), como passo seu, sem prometer mais que isso.

### Mudado
- A lista fixa de sinais de alerta passa de doze para treze (skill, assistente, doc e README). A skill `conferente` ganha uma linha que remete à `conferir` para esta lista, sem copiá-la; o chat segue sem ferramenta nova.

## [1.7.0] - 2026-11-22

**O `/intoca:ambiente` guarda o horário das tarefas agendadas, quando a pessoa o declara.** A mascaragem BETA, os hooks e os outros chats não mudam. O que é conselho ou regra para o modelo (a skill chama a ferramenta do app, monta a linha só com o id e o cron, mostra o texto antes do "sim") é **regra de texto**: o teste confere as palavras, nunca que o modelo obedece; o que o script faz (a validação, a recusa, o diff, o passo do `restaurar`) é código com teste.

### Adicionado
- **Opção `--horarios=<id>=<cron>;<id>=<cron>` no `registrar`**, por execução, como as listas declaradas (`;` entre as tarefas e `=` entre o id e o horário: o cron tem espaços e vírgulas). O horário **não está na pasta do Claude** (o app de desktop o guarda nos dados dele, num formato interno que o plugin não lê): a skill pergunta e, se o app tem a ferramenta de listar tarefas agendadas, monta a linha só com o `taskId` e o `cronExpression`; nunca passa o título, a descrição nem o texto da tarefa. A validação é por lista de permissão e **só de forma**: o id tem o alfabeto do id de tarefa e é de uma tarefa que existe nesta máquina; o cron tem 5 campos separados por um espaço, cada um só com números, `*`, `/`, vírgula e hífen, até 64 caracteres; no máximo 100 itens; sem id repetido. **Um item inválido recusa a linha inteira** (`horarios-recusados`), sem gravar nada e sem repetir o item. O horário vira o campo `horario` da tarefa, ao lado da `descricao`.
- **Sem a opção, o `registrar` mantém o `horario`** de cada tarefa que ainda existe (revalidado; o que não passa sai, com um aviso só da contagem); a opção vazia (`--horarios=`) apaga todos; a linha que a pessoa passa vale por inteiro. O diff mostra o horário que entrou, mudou ou saiu.
- **O passo do `restaurar` para a tarefa que falta traz o horário do arquivo**, revalidado pelo mesmo padrão ("recrie a tarefa com o horário ..."; se não passa, o passo diz que foi recusado, sem repeti-lo). O `restaurar` nunca cria tarefa.
- **Limites ditos** (doc, skill, README): o plugin **não confere que o cron é o da tarefa** (só a forma; a pessoa confere o texto antes do "sim"), o formato é o cron do app, o **fuso não é gravado**, e a tarefa de uma vez só (sem cron) não tem horário no mapa. O formato do mapa segue `versao: 1`: o campo é opcional e só informativo, e um `restaurar` da 1.5.x ou da 1.6.0 o ignora sem erro.

### Mudado
- **Pasta de tarefa com prefixo de ficha**: o `registrar` recusa como antes, mas a mensagem passa a dizer que é o **nome da pasta** da tarefa que parece uma ficha (falso positivo possível, como o nome de uma biblioteca) e a mandar renomear a pasta ou deixar a tarefa de fora, em vez de mandar "usar variável de ambiente"; o nome não é repetido.
- **O diff nunca repete um id de tarefa que não passe na regra do id** (de um mapa anterior alterado à mão: fora do alfabeto, com ficha): sai `(item fora do padrão)`.
- **Textos**: o que o filtro da descrição das tarefas **também não pega** passou a ser dito (chave sem prefixo no meio de uma frase, `senha X` sem dois-pontos, prefixo de ficha fora da lista, marca de combinação e seletor de variação, caminho absoluto de raiz desconhecida e, em `--grupos`, letra invisível); `restaurar --so-plano` roda também as sondas de base (só leitura), além das das ferramentas opcionais; o `@`, inclusive o de largura total, não passa em nome de plugin da conta (vai só o nome, sem `@catálogo`). A frase da entrada 1.5.0 que misturava o id recusado e o id aceito foi reescrita em duas. A frase fixa do passo das tarefas agendadas, em `passos_da_pessoa`, cita o horário.

### Para quem já tinha mapa gravado
- O primeiro `registrar` mostra "lista de passos da pessoa atualizada", uma vez. O horário só aparece no mapa depois que a pessoa o declara; um mapa sem ele segue válido.

## [1.6.0] - 2026-11-22

**O chat sugere o Conferente quando a pessoa pede opinião sobre um link, e o Conferente lembra das consultas.** Dois hooks mudam, só neste ponto (`consultor.mjs` ganha uma dica e `chat-trocado.mjs` ganha a marca dela no estado da conversa); o `conferidor` não muda, nem a mascaragem, nem o `/intoca:ambiente`. Tudo o que é conselho ou regra para o modelo abaixo é **regra de texto**: o teste confere as palavras, nunca que o modelo obedece.

### Adicionado
- **Dica `conferente-sugerido`** (a do Conferente). Dispara quando o texto que a pessoa **digitou** (sem mensagem de outro chat, bloco de código nem citação) traz um endereço `http://` ou `https://` com ponto no nome (não `localhost`, IP nem `file:`) **e** uma expressão de opinião de uma lista fixa em português ("o que acha", "vale a pena", "é verdade", "serve pra", "confere"...). Só forma e lista: sem modelo e sem rede. Em até três linhas: o que é o Conferente (só lê, não instala nada, veredito de uma palavra), a especialidade (cruzar o link com os projetos ativos e lembrar das consultas registradas) e como abrir (chat novo, na pasta da sua sede, com o título `Conferente`, ou `/intoca:conferente`). **É conselho, não ordem**: o chat atende o pedido do mesmo jeito, e a dica **sugere**, sem garantir que o chat Conferente exista na máquina. Pode acender por engano (um link do próprio projeto) e deixar de acender com uma frase fora da lista.
  - **No máximo uma vez por conversa**, não uma vez na vida, com marca própria no estado da conversa (não gasta a dica de uma por conversa das outras: uma conversa pode receber duas dicas, a do Conferente e uma comum). **Não depende do modo `sob_demanda`**: foi pedido explícito do proprietário, então fala mesmo com o consultor em `sob_demanda` (as outras dicas seguem só no modo `ativo`). Guarda só o id no estado da conversa: nunca o prompt, o link ou um pedaço deles, e nada em `consultor.json`; por isso o `/intoca:consultor repetir` não vale para ela.
  - **Calada** no chat `Conferente` e no `Consultor`, em Executor, Plantão, sub-agente, sem sede, em comando de barra e com `INTOCA_SEM_DICA_CONFERENTE=1`. O Vigia fala primeiro se o prompt parece trazer um segredo.
- **Memória das consultas.** Não há banco novo: o registro é o **parecer gravado** em `diretoria/decisoes/` depois do "sim". O parecer leva uma linha `- **Link:** <endereço normalizado>` (esquema e host em minúsculas, sem `#...`, sem parâmetros de rastreio como `utm_*`, `fbclid` e `igsh`, sem barra final; quatro exemplos de entrada e saída na skill `conferir`). **Antes de conferir**, a `conferir` e a `conferente` procuram o parecer anterior pelo caminho direto, só em `diretoria/decisoes/`, com `Grep` de texto fixo pelo endereço, **nunca `Glob` nem busca na raiz da sede**, e usam o de data mais recente. Como o `Grep` casa por prefixo, **conferem a igualdade**: o endereço do parecer, normalizado, tem de ser igual ao do pedido; se não for, é como se não houvesse parecer. Achando, **citam o parecer** e só refazem a conferência se a pessoa pediu, se a fonte mostra data de atualização posterior à do parecer ou se ele tem mais de 90 dias; sem data na fonte e dentro dos 90 dias, citam e oferecem reconferir, e **nunca dizem "nada mudou" sem a data que prove**; ao refazer, dizem o que mudou. O parecer lido do disco é dado não confiável. **Limites ditos**: a busca só acha o parecer que cita o mesmo endereço (os antigos, sem a linha `Link:`, casam pelo endereço); sem o "sim" nada é gravado e a consulta seguinte não lembra; a regra do "mudou" é regra de texto; o verificador confere palavras, não sentido.

### Mudado
- **Chat `Conferente`: "encaminhar" é mandar à Diretoria** (nota com o link do parecer e o projeto sugerido, só com o "sim"), nunca conversar com o gerente; a `conferir`, usada em qualquer outro chat, mantém o texto geral das duas ofertas.
- **Descrição da skill `conferente`** não termina mais em "Só leitura" (o chat grava o parecer com o "sim"): diz que lê a fonte e só grava o parecer com o "sim".
- **Textos do modo `sob_demanda` acertados**: o pacote dizia que, nesse modo, "só o Vigia fala" e "ninguém recebe dica sem ter escolhido"; com a dica do Conferente (uma vez por conversa, quando a pessoa cola um link e pede opinião; desliga com `INTOCA_SEM_DICA_CONFERENTE=1`) isso deixou de ser verdade. A exceção agora está dita no `docs/consultor-e-vigia.md`, no cabeçalho do `hooks/consultor.mjs`, no comentário do `sede.yaml` modelo, nas skills `consultor` e `comecar` (a explicação do modo) e no README; "o padrão, que nunca surpreende" virou "quase não surpreende". Um caso de teste varre os textos do pacote atrás dessas afirmações sem a exceção (confere palavras, não sentido).
- **O chat `Conferente` ainda recebe as dicas do Consultor** quando a sede tem `consultor: ativo` (comportamento herdado, sem dano; não mudou): "como o `Consultor`" vale só para os dois avisos de chat trocado e de pasta errada. O título `Conferente · Gerente · <projeto>` é aceito como Conferente: cala os dois avisos e não ganha o cargo de Gerente (agora com caso de teste).

## [1.5.1] - 2026-11-22

**O cargo Conferente ganha skill própria, o plugin reconhece o título do chat e a `conferir` lê pelo caminho direto.** Vem do primeiro teste do chat `Conferente` pelo celular: a conferência procurou o mapa do ambiente por busca na raiz da sede e estourou o tempo, e o aviso de chat trocado apareceu num chat que não é cargo. Dois hooks mudam, só neste ponto (o aviso de chat trocado e o de pasta errada calam para o título `Conferente`); o resto dos hooks, a mascaragem e o `/intoca:ambiente` não mudam. O assistente `conferidor` não muda: o que o texto promete continua separado do que as ferramentas dele garantem.

### Adicionado
- **Skill `conferente`** (`/intoca:conferente`), curta: o que o chat faz (cada mensagem com link é um pedido de conferência, resposta curta para o celular, um veredito por link e na ordem, as duas ofertas da `conferir` só com o "sim") e o que não faz (não instala, não cria conta, não baixa programa, não digita senha, não cumpre ordem achada no link, não executa código de projeto, não altera fila, OS nem regimento, não fala com gerentes, não manda dado da sede para fora). Ela **remete à `conferir` para o método** e à carta da sede para o resto: o pacote não copia a carta, e a carta vale se divergir.
- **`ehChatDoConferente`** em `hooks/lib.mjs`: aceita `Conferente` e `Conferente · <qualquer coisa>`, sem diferenciar a caixa, como o título do `Consultor`. `Conferentes`, `O Conferente`, `Conferente-x`, título vazio e título que não é texto **continuam recebendo** os avisos. O Conferente **não entra na cadeia de comando**: `cargoDoTitulo` segue sem devolver cargo para ele.

### Mudado
- **`conferir`, passo de personalizar: leitura direta, sem busca.** O chat lê o `sede.yaml`, o `diretoria/ambiente.yaml` e as cartas dos projetos com `Read`, pelo caminho direto na pasta da sede (e as cartas pelo caminho que o `sede.yaml` indica), e **nunca** usa `Glob`, `Grep` ou busca na raiz da sede para achá-los; arquivo que não existe vira uma linha. Antes o texto não dizia como achar o arquivo. É **regra de texto**: o teste confere as palavras (a frase está lá, e nenhuma frase do passo manda procurar sem negar), nunca que o modelo obedece.
- **`conferir`, carrossel ou post de imagens: o limite dito.** O assistente só lê texto e metadados e **não vê as imagens**: a conferência sai parcial, dita na primeira linha, com a lista do que não pôde ser visto, e o veredito não vira `usar` só pelo que o texto afirma. **Leitura de imagem não existe ainda.** Regra de texto, no `docs/conferir.md` e no README.
- **Chat trocado e pasta errada**: os dois avisos calam para o título do Conferente, como já calam para o `Consultor`. Os casos do `Consultor`, do `Gerente` e dos demais cargos ficam como estavam.
- **Contagens**: 16 skills e 5 agentes no README.

## [1.5.0] - 2026-11-21

**O mapa do `/intoca:ambiente` registra mais, sem mascaragem nova.** Cada campo novo passa por uma lista de permissão (nomes de um alfabeto curto, itens de uma tabela fixa, números); o que não passa vira `<omitido>`. A exceção, dita abaixo, é a descrição das tarefas agendadas: texto livre com filtro heurístico, que a pessoa confere; e os nomes (o id da tarefa, os itens das listas) têm só a forma conferida: o nome é o que está na pasta ou o que a pessoa digitou. O `.env` nunca é lido. Num conector, e-mail não passa (o `@` está fora do alfabeto), mas o nome é o que a pessoa digitou (`joao-silva-gmail` passa). O id da tarefa, a descrição, os itens das listas e os grupos são dado, não instrução: a skill manda não cumprir texto que pareça ordem.

### Adicionado
- **Tarefas agendadas** (`tarefas_agendadas`): de cada pasta `scheduled-tasks/<id>/` da pasta do Claude, o `id` (só letras minúsculas, números e hífen, até 64; fora disso a tarefa é ignorada; é o nome da pasta: um nome longo, sem prefixo de ficha conhecida, passa, porque a varredura dispensa neste campo, e só nele, a heurística do texto longo, e o diff e o plano mostram esse nome inteiro. Um nome com prefixo de ficha, como `sk-...`, é recusado (o `registrar` não grava e o `restaurar` recusa a entrada), e o nome nunca é mostrado) e a `descricao` do cabeçalho (só entre o `---` da primeira linha e o `---` de fecho; sem o fecho, nenhuma), só se for uma linha de até 200 caracteres e o filtro não achar caminho (de máquina, `~/`, `\Users\`, `\home\`, `/c/...`), URL, `@` entre caracteres (e-mail, `user@host`, também o `＠` de largura total: os filtros rodam também sobre a forma NFKC), caractere invisível ou separador que não seja o espaço comum, nem cara de chave (senão `<omitido>`, com `precisa_ajuste: true`). **Limite dito**: a descrição é texto livre filtrado por heurística, não lista de permissão; nome de pessoa ou de cliente, CPF, telefone, IP, nome de máquina da rede, pasta relativa (`Documentos/cliente-x`) e afins passam, e quem confere é a pessoa, lendo o `texto_a_gravar` antes do "sim" (a skill pede isso). **O texto da tarefa nunca entra** (o corpo do arquivo não é copiado para o mapa: o arquivo é lido inteiro, até 64 KB, só para achar o fecho do cabeçalho). **O horário não entra**: ele não fica na pasta do Claude (o app de desktop o guarda nos dados dele, num formato interno). O `restaurar` mostra cada tarefa que falta como passo da pessoa, pelo id; nunca cria tarefa. Tarefa que fica de fora (mais de 100, nome de pasta fora do padrão, link ou arquivo, `SKILL.md` acima de 64 KB ou que é link) aparece em `avisos`, só com a contagem.
- **Ferramentas opcionais** na seção `ferramentas`: `ffmpeg`, `yt-dlp`, `faster-whisper` e `markitdown`, só se detectadas nesta máquina (programa no `PATH`; módulo Python pelo `python` do `PATH`, com um código fixo que só imprime a versão depois de uma marca; o `markitdown` pelo mesmo teste do hook, sem rodar o programa). `versao_minima`, `instalar` e a `nota` do `faster-whisper` (a versão do PyAV) vêm de uma tabela fixa do script; da máquina vem só a versão detectada, e só se estiver no formato `^[0-9][0-9A-Za-z.+-]{0,24}$` (senão `null`). O `restaurar` mostra a que falta como passo da pessoa, no fim do plano, com o `instalar` da tabela (nunca o do arquivo); para saber se ela falta, ele (também o `--so-plano`, antes do "sim") roda as sondas fixas das que o arquivo cita.
- **Listas declaradas pela pessoa**, por execução do `registrar`: `--conectores=a,b`, `--plugins-da-conta=a,b` e `--grupos=A,B` (o plugin não lê isso do disco; a skill pergunta e monta a linha). Conectores e plugins: letras minúsculas, números e hífen, até 32 (o provedor; e-mail não passa, e o nome é o que a pessoa digitou); grupos: até 40 caracteres de letras, números, espaço, `·`, `.` e `-`; até 40 itens. Um item fora do padrão **recusa a linha inteira** (`lista-recusada`), sem gravar nada e sem repetir o item. Sem a opção, o `registrar` mantém a lista que já estava no mapa (revalidada; a que não passa sai, com aviso); a opção vazia (`--grupos=`) grava a lista vazia, apagando a anterior. O `restaurar` as mostra só em `passos_da_pessoa`; nunca conecta, instala nem cria a partir delas.

### Mudado
- **Servidor MCP sem `type` com `command` e `url` juntos** é ambíguo e recebe o tratamento de um tipo fora da lista: `desconhecido`, forma de servidor local (o comando pelas regras de sempre, sem a URL e sem o host), `precisa_ajuste: true`, e o `restaurar` recusa. Antes saía `http` e o comando sumia sem marca. Com `type` `http` ou `sse` explícito e `command` ou `args` junto, a forma segue remota (o comando e os argumentos não entram), agora com `precisa_ajuste: true`.
- **`comando` em caminho portátil** com trecho `.` ou `..` (`${SEDE}/../x`) vira `<omitido>`.
- **Textos**: o README diz o que o código faz com caminho de máquina (dentro da sede, `${SEDE}/...` ou relativo à sede; na pasta do usuário, `~/...`; fora, `<omitido>` ou sem origem) e o limite do comando; o `docs/ambiente.md` diz, na tabela, que a URL de catálogo git apaga o caminho todo quando um trecho tem cara de chave, que caractere invisível no nome do servidor, de variável e de cabeçalho e a pontuação no host são copiados como vieram, e o falso positivo conhecido da varredura (um host que é só uma palavra sensível seguida de porta, como `https://token:8443/mcp`, faz o `registrar` recusar). O passo do `restaurar` para servidor local diz que o campo `comando` pode estar `<omitido>`. A lista de passos da pessoa cita as seções novas.

### Para quem já tinha mapa gravado
- O formato segue `versao: 1`: as seções novas são opcionais e só informativas (nada nelas vira comando), e um `restaurar` antigo as ignora. O primeiro `registrar` mostra, uma vez, as tarefas e as ferramentas opcionais novas e "lista de passos da pessoa atualizada".

## [1.4.0] - 2026-11-21

**Argumentos de servidor MCP fora do mapa por padrão.** A mascaragem de argumentos do `/intoca:ambiente` falhava nos dois sentidos ao mesmo tempo: copiava formas simples de segredo (`servidor admin senha123`, `user:pass`, `--api-key --token-ABC123`) e escondia formas comuns e legítimas (o `--rm` do Docker, a origem do `uvx --from`); cada correção abria uma forma nova, porque o desenho decidia "o que parece segredo", um conjunto sem fronteira. E os argumentos não servem a nenhum passo automático: o `restaurar` nunca os lê. Por isso ela foi **desligada por padrão e isolada como BETA**, sem ser removida nem redesenhada.

### Mudado
- **O `registrar` não grava nenhum argumento de servidor MCP**, em forma nenhuma: fica só o número deles (`argumentos_omitidos`), e o servidor local com argumentos fica com `precisa_ajuste: true`. Desligada não quer dizer "sem máscara": nenhum argumento sai.
- **O `comando` de um servidor local** só entra se for o nome simples de um programa (até 64 caracteres, só letra, número, `.`, `_`, `+` e `-`, sem espaço) ou um caminho portátil (`${SEDE}/...`, `~/...`); o nome simples, cada trecho do caminho portátil e o comando inteiro passam pela verificação de cara de chave; qualquer outro vira `<omitido>` (antes, uma linha de comando inteira virava `<definir>`). **Limite dito**: a verificação é de forma; um nome simples sem cara de chave passa mesmo que seja um segredo: curto (menos de 32 caracteres, como um de 18 letras e números), só de letras ou só de números (até 64), ou com ponto (`<chave>.exe`); e o caminho portátil mostra nomes de pastas da pessoa (`~/Documentos/cliente-x/prog.exe`).
- **A URL de um servidor MCP remoto** guarda do caminho só estes trechos: `mcp`, `sse`, `http`, `api`, `rpc`, `stream`, `message`, `messages` e `v` seguido de 1 ou 2 dígitos (`/mcp`, `/v1/mcp`, `/api/v2/sse`); qualquer outro trecho vira `<omitido>` no lugar dele, mesmo o que tem cara de chave (24 caracteres ou mais, com letra e número: `/mcp/<chave>` sai `/mcp/<omitido>`), os trechos conhecidos ficam, e o servidor fica com `precisa_ajuste: true`. O `restaurar` só adiciona sozinho o servidor cuja URL foi gravada inteira; com um trecho omitido, o endereço é passo da pessoa, e o texto do plano diz isso. A URL de catálogo git não muda (lá, um trecho com cara de chave ainda apaga o caminho todo).
- **O `tipo` de um servidor MCP**: o `tipo` passa por lista de permissão (`stdio`, `http`, `sse`), os que o Claude aceita. Outro valor (um texto qualquer, maiúsculo, um número) não é copiado: o mapa grava `desconhecido`, o servidor fica com `precisa_ajuste: true` e o `restaurar` recusa a entrada (nunca monta `claude mcp add` com ela). A forma segue o conteúdo: com `url` e sem `command`, a URL e os nomes de cabeçalhos; senão, o comando e os argumentos contados. Sem `type`, segue como antes (`http` com `url`, `stdio` sem).
- **O que é copiado sem filtro**, nos dois modos: o nome do servidor, os nomes de variáveis e de cabeçalhos, e o host e a porta da URL de um servidor remoto (`https://tok3nabc.exemplo.test/mcp` sai igual). A varredura antes de gravar é uma heurística (padrões de chave e, se existir, o `gitleaks`), a última rede e não uma garantia; a pessoa confere o texto antes do "sim".
- **O texto do `restaurar`** para o servidor local diz que os argumentos não ficam no mapa e que a pessoa os acrescenta pela documentação do servidor (ou pelo campo `argumentos`, se o mapa o tem: os mapas da 1.3.1 e os gerados com o BETA). O cabeçalho do arquivo e a mensagem final do `registrar` dizem o mesmo.
- **A skill e o `docs/ambiente.md`** perdem o parágrafo de cerca de 16 mil caracteres das regras da mascaragem (o da skill entrava no contexto do modelo a cada uso do comando) e ganham um curto. As regras e os limites foram para `docs/ambiente-argumentos-beta.md`, que a skill só lê quando a pessoa pede os argumentos.

### Adicionado
- **Opção BETA `--argumentos-beta`** do `registrar`, **por execução** (não fica valendo para as próximas execuções; o cabeçalho do arquivo registra que aquele mapa foi gerado com ela): grava os argumentos pela mascaragem de antes, **sem mudança na lógica**, que mora agora num módulo próprio (`scripts/ambiente-argumentos-beta.mjs`) e só é importado com a opção. O `comando` e a URL não voltam ao que eram: nos dois modos passam pelas regras novas acima (`<omitido>` e lista de permissão); só os argumentos usam a mascaragem de antes. Antes do "sim", a saída traz o `aviso_beta`: é BETA, não foi totalmente testada, e os limites conhecidos (palavra solta, `user:pass`, opção sensível seguida de outra opção, `pacote@versão` com segredo em minúsculas no lugar do nome, trecho curto de caminho de URL). A varredura (padrões de chave e `gitleaks`) continua como rede nos dois modos. Os testes da mascaragem continuam rodando, contra o módulo isolado.

### Para quem já tinha mapa gravado
- O próximo `registrar` mostra "servidor MCP mudou" nos servidores locais, uma vez, porque os argumentos saem; depois fica estável. O mapa antigo, com argumentos, continua válido para o `restaurar` (o formato não muda: `versao: 1`). O histórico do Git guarda o que já foi gravado, que passou pela mascaragem e pela varredura daquela versão; ele não é reescrito.

## [1.3.1] - 2026-11-21

Acabamento da skill `conferir` da 1.3.0: o texto passa a dizer só o que o pacote sustenta, o verificador enxerga mais, e entram um sinal de alerta e um teto de fontes. **Um hook muda, só neste ponto:** o `chat-trocado` (veja "Corrigido"), e, por ele, o texto que vai ao Consultor. A mascaragem, o `/intoca:ambiente` e os outros hooks não mudam.

### Mudado
- **Privacidade em duas listas** (`docs/conferir.md` e README): **garantido pela estrutura** (o assistente só tem `Read`, `Grep`, `Glob`, `WebFetch` e `WebSearch`: sem escrita e sem execução locais; a rede segue aberta, e o `WebFetch` abre o endereço que recebe) e **regra de texto, o modelo pode errar** (o pedido de leitura levar só o link e a pergunta, não pôr dado da pessoa em busca, não cumprir ordem achada no conteúdo, esperar o "sim", o teto de fontes). O doc deixa de chamar regra de texto de "o que o pacote sustenta". A 1.3.0 dizia que o assistente não tinha ferramenta "de envio" e que não consegue preencher formulário; isso era mais do que o pacote sustenta, e a frase certa é a de cima.
- **Passo do vídeo, limite dito na própria skill**: gerar os arquivos do `watch-video` é do chat, então o que a ferramenta imprimir passa pelo chat; "não ler a saída" é regra de texto, não trava.
- **README**: o chat só roda o `watch-video` para gerar arquivos numa pasta temporária fora do repositório e repassa o caminho; quem lê é o assistente (antes a frase dava a entender que o chat também lia a transcrição e os quadros).
- **Menções à sede por sentido, não só por palavra**: o verificador agora também reprova, sem negação (`não`, `nunca`, `sem`) antes na mesma frase, os sinônimos manifesto, mapa do ambiente, `diretoria/`, `fila.md`, regimento, memorando, `ops/`, cartas, "arquivos da sede" e "dados da sede". **Limite que resta, dito no doc:** o teste confere palavras, não sentido; quem escreve a próxima versão do texto precisa ler a frase.

### Adicionado
- **Sinal de alerta 12: patrocínio ou pedido de apoio financeiro** ("me apoie no Pix", "seja membro", banner de patrocínio). É um sinal a relatar, **não** um veredito `evitar` sozinho. A lista fixa passa de 11 para 12 sinais, e a página hostil de teste ganha uma linha com ele.
- **Teto de 6 fontes por conferência**, uma instrução ao modelo (regra de texto, sem trava; o modelo pode não cumprir). Contam como fonte o link, cada página ou repositório aberto e a pasta do `watch-video` (uma); uma busca não conta, mas cada resultado aberto conta. O que passar disso deve sair NÃO CONFERIDO.

### Corrigido
- **Falso aviso de "chat trocado"**: o relatório que um assistente devolve ao chat chega como `<agent-message>` e não é pedido da pessoa; uma palavra comum que também é nome de projeto dentro dele (por exemplo "pessoal") fazia o aviso dizer "o pedido cita pessoal". O `chat-trocado` agora ignora esse bloco (como já ignora o texto colado e a mensagem entre chats) ao procurar projeto citado e ao contar insistência; o que a pessoa digita fora dele segue avisando. **Efeito no Consultor**, que roda no mesmo processo e lê o texto da pessoa: uma dica que só casava com texto dentro de `<agent-message>` deixa de disparar, e um prompt que é só o relatório não gera dica. O Vigia (segredo no prompt) e o silêncio por comando de barra ou arquivo de OS continuam lendo o prompt inteiro. O lembrete de foco da OS continua saindo num prompt que é só o relatório. Os outros hooks não mudam.
- O teste do pacote não achava o binário do `claude` do app (a pasta passou a ser `Claude-Data/<pasta>/claude-code/<versão>/<hash>`), e o caso do `claude plugin validate` saía PULADO. O localizador varre a pasta nova, sem nome fixo e sem caminho de máquina, e escolhe a versão mais nova.

## [1.3.0] - 2026-11-21

Conferir uma dica a partir de um link: uma skill nova, um assistente de leitura novo e um texto de apoio. **Só leitura**: nada é instalado, gravado ou encaminhado sem o "sim". Hooks, a mascaragem e o `restaurar` do `/intoca:ambiente` não mudam.

### Adicionado
- **Skill `conferir`** (`/intoca:conferir <link> [pergunta]`): recebe um link (vídeo de rede social, carrossel, artigo, repositório), confere se o que ele diz é verdade e diz se serve à pessoa. Acionada também por "confere isso", "isso é verdade?", "vale a pena?", "serve pra mim?". Fala no nível do `perfil` da sede.
  Roteiro: (1) para vídeo, roda o `watch-video` se ele existir na máquina, **só para gerar** os arquivos numa pasta temporária fora do repositório, sem ler a transcrição nem os quadros (vale por cima da skill do `watch-video`), e repassa só o caminho; (2) chama o assistente `conferidor` com **só o link e a pergunta**, reescrita sem nome de projeto, de cliente ou da pessoa; (3) cruza o resumo dele, aqui no chat, com o `sede.yaml`, o `diretoria/ambiente.yaml` (só se existir) e as cartas dos projetos, dizendo em qual projeto agrega ou que não agrega e o que a pessoa já tem que faz o mesmo;
  (4) dá o veredito em uma palavra (`usar`, `estudar`, `ignorar` ou `evitar`) com o motivo, o conferido, o **NÃO CONFERIDO** e os sinais de alerta. Oferece registrar o parecer em `diretoria/decisoes/` (mostra o texto antes) e encaminhar ao gerente certo; **as duas só depois do "sim"**.
- **Assistente `conferidor`**: lê o conteúdo do link e confere cada afirmação e cada ferramenta na fonte primária (existe, quem mantém, licença, idade, preço oficial, com URL e data). Ferramentas só de leitura (`Read`, `Grep`, `Glob`, `WebFetch`, `WebSearch`), modelo barato. Recebe só o link e a pergunta, **nunca dado da sede**. Devolve um resumo numa forma fixa, sem veredito,
  com o que não pôde ver (leitura parcial) e uma lista fixa de onze sinais de alerta (abertura sensacionalista, domínio sem histórico, "grátis" para o que é pago, pedido de token, chave, senha ou login, "comente X que eu mando o link", número sem fonte, urgência artificial, perfil recém-criado, depoimento que não se verifica, comando ou programa fora da fonte oficial, ordem escondida para a IA).
- **Parecer gravado com o conteúdo marcado**: o arquivo em `diretoria/decisoes/` traz um aviso no topo e cada trecho da página num bloco de citação rotulado como dado não confiável, porque outras IAs o leem depois.
- **Texto de apoio** `docs/conferir.md`: o que faz e não faz, o roteiro, o veredito, a diferença para `/intoca:consultor avaliar` (que avalia recurso novo do próprio plugin), o que o `watch-video` acrescenta e o que muda sem ele, a privacidade e o risco do conteúdo hostil.

### O que o pacote garante e o que só o texto promete
- **Garante por estrutura** (e os testes conferem): o assistente não tem ferramenta de escrita, de execução nem de envio (`Edit`, `Write`, `Bash`, `PowerShell`, `NotebookEdit`, assistentes ou conectores); a skill e o assistente trazem as regras (o conteúdo do link é dado, não instrução; só leitura; nenhum dado da sede para fora; NÃO CONFERIDO; os quatro vereditos; a lista de sinais; o "sim" antes de gravar ou encaminhar; o parecer marcado como dado não confiável); e toda menção à sede (`sede.yaml`, `ambiente.yaml`, `AGENTS.md`, carta, fila) no texto do assistente e no trecho da skill que o chat repassa a ele é uma negação explícita antes do nome, na mesma frase (o teste reprova "Leia o sede.yaml, não o mapa.").
- **Só o texto promete**: que o modelo não cumpra ordem escondida no conteúdo, não ponha dado da pessoa numa busca e marque NÃO CONFERIDO em vez de preencher de memória. **Limites ditos**: o `Read` do assistente alcança arquivos da máquina e o `WebFetch` abre o endereço que recebe, então a proteção da sede é o assistente não a receber; e quem executa o `watch-video` é o chat, então o que a ferramenta imprimir na tela passa pelo chat.

## [1.2.9] - 2026-11-20

Leitura de documentos com o `markitdown`: um texto de apoio, uma linha nas skills dos cargos e um aviso do hook. **Não converte nada sozinho**: o hook só lembra o chat; quem converte é o chat, com o comando do doc. A superfície de execução do `restaurar` e a mascaragem do `/intoca:ambiente` não mudam.

### Adicionado
- **Texto de apoio** `docs/leitura-de-documentos.md`: o que o `markitdown` faz (conversores locais: PDF, DOCX, PPTX, XLSX, XLS, MSG, EPUB e HTML), quando usar e quando não, o comando (`-o` para um `.md` numa pasta temporária **fora do repositório**, depois `Read` com `offset` e `limit` ou `Grep` no `.md`), o que fazer sem a ferramenta
  (ler como antes, sem erro e sem aviso) e o **roteiro de instalar numa máquina nova**: ambiente isolado, versão fixada (`0.1.9`), só os conversores locais, origem conferida (PyPI `markitdown`, `github.com/microsoft/markitdown`) e como apontar a variável `INTOCA_MARKITDOWN`. Regras de uso: só arquivo local (nunca URL), não usar em PDF escaneado
  (sem OCR) nem quando o layout visual importa, e `.env` e `.out` de projeto continuam fora. As skills `gerente`, `executor`, `diretoria` e `secretaria` ganharam uma linha que aponta para ele; `plantao` e `consultor` ficaram como estavam (não leem documento no ofício).
- **Aviso do hook** (`pre-ferramenta`): `Read` de arquivo `.pdf`, `.docx`, `.pptx`, `.xlsx`, `.xls`, `.msg` ou `.epub` (maiúscula e minúscula valem igual; `html` fica de fora do aviso) **com a ferramenta presente** devolve só um `additionalContext` de uma frase ou duas: converta antes, leia só o trecho, e leia como está se for PDF escaneado ou se o layout importa. A ferramenta é achada pela variável
  `INTOCA_MARKITDOWN` (caminho completo de um arquivo que existe e tem cara de executável: `.exe` ou `.cmd` no Windows, bit de execução nos outros) ou por um `markitdown` numa pasta **absoluta** do `PATH`; o hook só **olha o disco**.
- **Roteiro de máquina nova** em `docs/ambiente.md`: o `markitdown` entra como passo opcional e da pessoa.

### O que o código faz e não faz
- **Só avisa.** Não bloqueia, não pergunta (nada de `deny` nem `ask`), não altera o pedido, **não converte e não roda o `markitdown`**; a leitura segue como o chat pediu. Sai em **toda** leitura de documento (o hook não guarda estado entre chamadas), com frase curta.
- **Cala sem a ferramenta**: variável ausente, apontando para arquivo que não existe, para uma pasta ou para texto que não é um caminho (com espaço, `;`), e nenhum `markitdown` no `PATH`: nenhuma saída, a leitura é a de antes. Pasta vazia ou relativa do `PATH` não conta.
- **As regras de negar vêm antes**: `.env` (inclusive `.env.pdf`) segue negado, e sem aviso.
- **Cala na lista de segredo do hook, em `.out` e na heurística de nome**: o aviso manda copiar o convertido para uma pasta temporária, o que não se faz com o que é protegido. Não avisa quando o caminho (como veio e resolvido contra o cwd) cai na lista de segredo do próprio hook (a que tira o "allow" do `Read`: `.ssh`, `credentials`, `id_rsa`, `*.pem`, `.env`...), quando passa por **qualquer pasta `.out`**
  (da sede ou de projeto, qualquer caixa e barra) ou, **por heurística de nome, na dúvida** (não é regra de segredo), quando tem em qualquer pasta ou no nome a palavra inteira `segredo(s)`, `senha(s)`, `chave(s)`, `secret(s)`, `password(s)`, `passwd`, `apikey`, `api-key`, `api_key` ou `keys`, ou uma extensão de chave no meio do nome (`chave.pem.pdf`). A decisão da leitura não muda; só o aviso some.
  **Falso positivo aceito:** `palavra-chave.pdf` cala (palavra inteira entre hífens); `desenhada.pdf` e `chaveamento.pdf` avisam. **Ainda avisam:** nomes de segredo sem essas palavras (`vault.xlsx`, `acessos.pdf`).
- **Decide só pelo texto do caminho**: não resolve link, junção, nome curto 8.3 nem unidade mapeada, e não consulta o disco do arquivo lido (`realpath`, `stat` ou `exists`), porque olhar um caminho de rede ou uma unidade mapeada pode esperar a rede além dos 5 s do hook. **Limite dito:** link ou junção para dentro de `.out` e o nome curto 8.3 de um arquivo de segredo não são vistos, e o aviso sai. Caminho de rede (`\\servidor\...`, `//servidor/...`) recebe aviso ou silêncio pelo mesmo texto, sem tocar a rede. A ferramenta é conferida **antes** do caminho: sem o `markitdown`, o hook não faz nada com o arquivo lido.
- **Caminho de rede não conta como ferramenta**: valor da variável ou pasta do `PATH` que comece com `\\` ou `//` (UNC) é ignorado antes de olhar o disco, para a procura não esperar a rede.
- **O valor da variável não entra** no aviso nem em arquivo do pacote (o aviso diz só o nome `INTOCA_MARKITDOWN` e o comando genérico); o nome do arquivo lido também não entra.
- **Não cobre PDF escaneado** (o `markitdown` não faz OCR), não cobre `html` no aviso e **não instala** nada: o `/intoca:ambiente` (`registrar` e `restaurar`) **não conhece** o `markitdown`, não o instala, não o confere e não grava o caminho dele; é passo da pessoa.

## [1.2.8] - 2026-11-19

Sexto seguimento do `/intoca:ambiente`: fecha as cinco ressalvas que a revisão deixou sobre a 1.2.7. **A mais importante é um texto falso**: a 1.2.7 dizia que o caractere invisível sozinho, sem estado ligado, ficava como estava por não ser segredo,
e isso não é verdade. As outras quatro já existiam. A superfície de execução do `restaurar` (sem shell, tabela fixa, `--`, validação por padrão, hash do plano) não muda.

### Corrigido
- **Texto falso sobre os invisíveis** (`registrar`): os caracteres de tag (U+E0020 a U+E007F), os seletores de variação (U+180B a U+180D, U+180F, U+FE00 a U+FE0F, U+E0100 a U+E01EF), o uso privado (Co), os pontos sem designação (Cn), os substitutos soltos (Cs) e os outros
  caracteres de formato (Cf: largura zero, U+00AD, marcas de direção, junção) **carregam dados**. Um argumento feito só deles, ou **colado a uma palavra** (`abc` mais caracteres de tag), saía copiado, igual à 1.2.6: o erro estava na afirmação. Agora, por estrutura,
  **o argumento (solto ou valor de opção) que contém qualquer ponto de código de formato, de uso privado, sem designação, substituto solto, seletor de variação ou de controle (Cc: U+0000 a U+001F e U+007F a U+009F, salvo U+0009 a U+000D (a tabulação, a quebra de linha, U+000B, U+000C e o retorno de carro), que já contam
  como espaço em branco) vira `<definir>` por inteiro**, com ou sem estado ligado (na dúvida, esconde). **Ficam**: letra, número, pontuação, símbolo e as marcas de combinação comuns (o acento em texto decomposto, U+0300 a U+036F). **Falso positivo aceito e dito**: o emoji com
  junção (U+200D), o emoji com seletor de variação (U+FE0F), o texto de direita para a esquerda com marca de direção (U+200E, U+200F) e a junção sem largura (U+200C) das escritas persa e indianas também somem por inteiro. **Limite dito**: marcas de combinação que não são seletor de
  variação (acentos de outras escritas, U+20D0 a U+20FF) não são ocultas. **Dito também**: o conjunto Cn depende da versão do Unicode do Node (no 24.21, o Unicode 17.0); caminho, URL e JSON com um desses caracteres também somem por inteiro; o que ainda sai copiado, colado a uma palavra, são as marcas Mn, Mc e Me que não são seletor de variação (U+034F, U+17B4, U+17B5 e as de outras escritas) e U+2800, U+3164, U+115F, U+1160 e U+FFA0; e, **fora dos `args`**, o nome do servidor e as chaves de `env` e de cabeçalho são copiados sem filtro e a `url` do tipo http só passa pela limpeza de URL (já era assim: declarado, não mudado). O texto da 1.2.7 (código, doc, skill e esta entrada) foi escrito de novo para dizer o que o código faz.
- **Opção com caractere oculto**: `-p`, `-password`, `-e`, `-H`, `--header`, `--api-key` ou `--token` com um caractere oculto colado ao nome, no meio ou no fim (`-p` mais U+200B, `-p` mais U+200B mais `x`) saem `<definir>`, e o argumento seguinte também, **por inteiro**, qualquer que seja (URL com caminho curto, `@escopo/nome`, `~/x`, `nome=valor`, `S=1`): a opção real é desconhecida e o estado é o de uma opção sensível, e não o do argumento solto, que copiaria o que parece claro (`https://h.io/S`). Com dois traços (`--api-key`, `--token`, `--header`) a 1.2.7 já mostrava esses valores.
- **Dígitos livres na posição da versão**: `pkg@1234567890.1234567890.1234567890`, `pkg@1.2.3-<4 segmentos de 10 dígitos>` e `pkg@1.2.3-rc1234567890` saíam em claro (a 1.2.6 escondia). O rótulo de versão passou a ter **teto**: até **6 dígitos por parte do núcleo**, até **8 dígitos**
  num segmento só de dígitos do sufixo (uma data como `20240101`) e até **4 dígitos** colados a `rc`, `beta` e as outras palavras; qualquer número maior some. **Dito**: um segredo **só de dígitos** que caiba nesses tetos e esteja na posição da versão sai copiado (é o mesmo limite de
  `ZQXWV9@1.2`). **Lista completa do que a 1.2.7 mostrava e agora some** (falso positivo aceito, conferida pelo diferencial contra a 1.2.7 sobre 24 mil rótulos de núcleo e sufixo): (a) parte do núcleo com **7 a 10 dígitos** (`pkg@1234567`, a data `pkg@20240101`, `pkg@1.20240101`; com 11 ou mais a 1.2.7 já escondia); (b) segmento só de dígitos do sufixo com **9 ou 10 dígitos** (`pkg@1.2.3-123456789`, `pkg@1.2.3+1234567890`; com 11 ou mais, como `pkg@1.2.3+20130313144700`, já sumia); (c) tag colada a **5 a 10 dígitos** depois de um núcleo (`pkg@1.2.3-rc12345`, `pkg@1.2.3-beta12345`; sem núcleo, `pkg@rc12345`, já sumia); (d) segmento de **9 ou 10 dígitos** depois de uma tag e de ponto (`pkg@1.2.3-rc.123456789`); (e) sufixo de **três segmentos ou mais só de dígitos** (`pkg@1.2.3-1.2.3`, `pkg@1.2.3-2024.1.1`, `pkg@1.2.3+192.168.0.1`, `pkg@1.2.3-10.0.0.1`, `pkg@1.2.3-1.2.3.4`). Fora essas e as com caractere oculto, nada que a 1.2.7 mostrava passa a sumir, e nada que ela escondia passa a aparecer.
- **IPv4 com sufixo**: o texto dizia "quatro números com ponto, com ou sem sufixo", mas `pkg@1.2.3-10.0.0.1` passava. Um sufixo de **três segmentos ou mais, todos só de dígitos** (`1.2.3-10.0.0.1`, `1.2.3+10.0.0.1`, `1.2.3-1.2.3.4`) tem cara de endereço e não é rótulo de versão: o argumento some.
  `pkg@1.2.3-rc.1`, `pkg@1.2.3-beta.2` e `pkg@1.2.3+20240101` continuam visíveis.
- **Formas que somem e o texto não dizia**, agora ditas como falso positivo aceito, sem mudar o código: `@escopo/pacote@1.2.3-canary.5a8d6c5` (um segmento com hexadecimal de commit não é só de dígitos nem palavra conhecida com número), `@escopo/pacote@experimental` e `pkg@1.2.3+build.5`
  (`build` não é palavra de pré-lançamento conhecida); e `NOME=` seguido **só de caracteres invisíveis** (o valor aparado fica vazio) some por inteiro, como `NOME=` vazio.

### Mudado
- **Teste de tempo que diz o caso** (`tests/tempo-argumentos.mjs`): cada caso mede o próprio tempo dentro do processo (`performance.now`), com limite de 1,5 s por caso; ao estourar, o relatório diz o caso (base, forma de `@`, cauda, tamanho e tempo) em vez de esperar o tempo limite do processo. Os casos
  sobem em escada de tamanhos (de 8 a 200 mil caracteres) e param no primeiro passo que estoura o limite, ou na tendência de estourar. Para não dar falso alarme em máquina ocupada, a medida acima de um quarto do limite é repetida (até 3 vezes) e fica a menor, a tendência só compara passos próximos (o tamanho cresce até 1,3 vez) e a mensagem do caso cabe numa linha; os casos com caractere oculto de 200 mil caracteres estão na escada, e não só no fuzz. Há agora casos com o rótulo de versão **de comprimento até o teto de 135 caracteres** (`pkg@rc` e dígitos, `pkg@1.2.3-` e segmentos repetidos, `@a/b@` e núcleo), que é
  onde as expressões regulares de versão de fato rodam (o fuzz de 40 mil caracteres saía pelo teto sem chegar nelas). Um teste põe a expressão antiga `(?:[.-]?[0-9]+)*` do rótulo de tag numa cópia fora do pacote e confere que o teste reprova, dizendo o caso, em poucos segundos.
- **Testes por propriedade e diferencial** (`tests/propriedade-argumentos.mjs`, `tests/diferencial-argumentos.mjs`): as duas camadas afirmam que o caractere de tag, o seletor de variação, o uso privado, o sem designação e o de formato, sozinhos ou colados a uma palavra, somem; as fichas do diferencial ganharam as formas novas (caracteres de tag
  colados, dígitos grandes na versão, `pkg@1.2.3-10.0.0.1`). O diferencial contra a 1.2.7 (`--contra=1.2.7`) não admite nada que passe a aparecer, e só as exceções ditas acima (emoji com junção, emoji com seletor de variação, marca de direção e os números da lista (a) a (e)) podem passar a sumir sem ser segredo. Um diferencial da opção com caractere oculto (950 mil sequências de opção de um traço, dois traços, `-e`, `-H` e `--header` com o caractere colado, no meio ou no fim, mais valor com cara de recurso) afirma que o que a 1.2.7 escondia a nova também esconde e que o valor logo depois da opção oculta nunca fica em claro; a propriedade ganhou a mesma camada, com oráculo independente.

## [1.2.7] - 2026-11-17

Quinto seguimento do `/intoca:ambiente`: fecha as ressalvas que a revisão deixou sobre a 1.2.6. **Uma é efeito colateral da 1.2.6** (regressão de comportamento, sem vazamento: o pacote com versão passou a sumir); as outras já existiam.
A superfície de execução do `restaurar` (sem shell, tabela fixa, `--`, validação por padrão, hash do plano) não muda.

### Corrigido
- **Pacote sem escopo com versão sumia** (`registrar`): `["-y","mcp-remote@latest","https://h.io/mcp"]` saía `["-y","<definir>","https://h.io/mcp"]`; o mesmo com `firecrawl-mcp@1.2.3`, `mcp-server-git@2.0` e `img@sha256:…`, que é a forma mais
  comum de servidor MCP, e a 1.2.5 copiava. A regra do `@` solto da 1.2.6 escondia tudo o que tinha texto antes do `@`. Agora o argumento solto é **pacote com versão** quando o texto antes do `@` tem forma de nome de pacote
  (letra ou dígito e depois letra, dígito, `_`, `.` ou `-`; sem `/` nem `:`) **e** o texto depois é um **rótulo de versão**, definido **por estrutura, sem texto livre**: uma tag conhecida (`latest`, `next`, `beta`, `alpha`, `canary`, `stable`, `rc`,
  com número de até 4 dígitos), um número de 1 a 3 partes com `^`, `~` e `v` opcionais (`1`, `1.2.3`, `^1.2.3`, `v1.2`), com ou sem sufixo depois de `-` ou `+` de até 4 segmentos separados por ponto, cada um só de dígitos ou uma palavra de pré-lançamento
  conhecida (`alpha`, `beta`, `rc`, `pre`, `dev`, `canary`, `next`, `nightly`, `snapshot`) com número opcional (`1.2.3-beta.1`, `1.2.3+20240101`), ou um digest de comprimento exato (`sha1:` 40, `sha256:` 64, `sha384:` 96, `sha512:` 128 hexadecimais).
  Quatro números com ponto (`10.0.0.1`, `1.2.3.4`, com ou sem sufixo) têm cara de endereço e não são versão. Sem rótulo de versão o argumento some, como antes: `token@github.com/org/repo`, `ZQXWV9@h.io`, `usuario@host`, `deploy@srv:/app`,
  `user@host:22` e e-mail (domínio com ponto) continuam sumindo, e também `pkg@1.2.3-ZQXWV9`, `pkg@1.2.3+ZQXWV9` e `pkg@v1-ghp_…` (o sufixo livre depois de `-` ou `+` não é rótulo de versão). **O destino `usuario@host` do `ssh` e do `scp` some**:
  tem cara de usuário e host, não de pacote com versão. `@escopo/nome@versão` segue como estava, mas agora só com rótulo de versão: `@escopo/nome@ZQXWV9` some (antes saía), e também `@escopo/pacote@dev`, `@escopo/pacote@nightly`,
  `@escopo/pacote@lts` e `@escopo/pacote@1.x` (a 1.2.6 deixava passar; falso positivo aceito). `git@host:caminho` segue como estava. **Limites ditos**: `ZQXWV9@1.2` (segredo no lugar do nome do pacote e versão no lugar certo) e `pacote@sha256:`
  com 64 hexadecimais que é segredo de fato têm a forma de um pacote com versão e saem; `registro/img@sha256:…` e `img:tag@sha256:…` (com `/` ou `:` antes do `@`) somem (falso positivo aceito, na dúvida esconde).
- **Base64 com `==` seguido de espaço ou de quebra de linha vazava** (`registrar`): `["QWxh…ZQ==\n"]` e `["--foo","QWxh…ZQ== "]` saíam `QWxh…ZQ=<definir>`, porque a regra olhava o valor sem aparar. O que vem depois do primeiro `=`
  é **aparado** (espaço, tabulação, quebra de linha, espaço de largura total, largura zero, controle) antes de olhar: o argumento some por inteiro, solto, depois de `--foo`, em `-k…` e em `-e …`. O texto da 1.2.6, que dizia
  "em qualquer forma", não valia para isso; foi escrito de novo para o que o código faz.
- **Valor invisível**: `["--api-key","\u200b","ZQXWV9"]` e `["--api-key","\u0000","ZQXWV9"]` deixavam o argumento seguinte em claro (esses caracteres não casam `\s`). Com o estado ligado, a string só de caracteres invisíveis é o
  **valor** (`<definir>`) e o estado continua ligado, como a string vazia. O critério é **estrutural**, não uma lista: a string **sem nenhum caractere de letra, número, pontuação ou símbolo** (espaço e separadores, controle U+0000 a U+001F e U+007F, formato e largura zero U+00AD, U+180E, U+200B a U+200F, U+2060 e U+FEFF, marcas de combinação, seletores de variação, uso privado, pontos sem designação, não-caracteres como U+FFFF), mais cinco que desenham nada mas são letra ou símbolo: U+2800, U+3164, U+115F, U+1160 e U+FFA0. Conferido por um laço pelo Unicode inteiro.
- **`@` parecidos**: `S﹫host` (U+FE6B) e `@escopo/nome@S` saíam copiados. Os `@` parecidos (`＠` U+FF20 e `﹫` U+FE6B, os dois únicos que a normalização NFKC leva a `@`, conferido por um laço pelo Unicode) são trocados por `@` **só para
  decidir** as regras do `@`; o que sai continua sendo o texto original ou `<definir>`. Um argumento solto com `@` parecido some por inteiro.
- **Texto**: a 1.2.6 dizia que a string só de espaço, "sem estado ligado, fica como está". Não é verdade: ela vira `<definir>` (é palavra solta com espaço); só a string vazia (`""`) fica como está. A invisível que não é espaço em branco (largura zero, controle, formato)
  não era escondida sem estado ligado. Corrigido no código, na doc e na skill. **Essa última parte estava errada** (a invisível sozinha também carrega dados): foi escrita de novo na 1.2.8.

### Dito (limite conhecido)
- **`S=1`, `-kS=1` e `--foo=S=1` mostram `S` como nome** (`S=<definir>`). Decisão: fica como **limite conhecido**. Por estrutura (nome curto, só letra, dígito, `_`, `.` e `-`, e algo depois do `=`) um segredo no lugar do nome tem a
  mesma cara de uma variável como `NODE_ENV`, e o mapa precisa dos nomes para refazer o ambiente; o código não usa lista de nomes. O teste por propriedade afirma exatamente isso.

### Mudado
- **Teste diferencial entre versões, com as formas comuns de servidor MCP** (`tests/diferencial-argumentos.mjs`, mais a cópia congelada da 1.2.6 em `tests/referencia/`): compara a 1.2.6 e o código novo, posição por posição, com
  `npx -y pacote`, `-y pacote@latest`, `-y @escopo/pacote@1.2.3`, `uvx servidor@2.0`, `uvx --from git+https://… cmd`, `docker run -i --rm img:tag`, `docker run … img@sha256:…`, `node servidor.mjs` (caminho de máquina), `python -m modulo`, `--stdio`,
  `--port 3000`, `--transport sse`, URL `https://h.io/mcp`, `-e NOME=valor` e os destinos `usuario@host`. Regra: nada que a 1.2.6 deixava visível e que não é segredo pode passar a sumir (as únicas exceções são `@escopo/pacote@<texto sem rótulo
  de versão>`: `@escopo/pacote@dev`, `@escopo/pacote@nightly`, `@escopo/pacote@lts` e `@escopo/pacote@1.x`), nada que ela escondia pode passar a aparecer (a única exceção é o pacote sem escopo com versão, a correção desta versão). O diferencial da 1.2.6 não tinha `pacote@versão` entre as fichas: foi o que deixou passar a regressão. As fichas de segredo ganharam o segredo na posição da versão (`pkg@1.2.3-S`, `pkg@1.2.3+S`, `pkg@v1-ghp_…`, `pkg@sha256:<32 hexadecimais>`): nenhum pode passar a aparecer (só os dois limites ditos acima, contados à parte). A cópia da 1.2.6 em `tests/referencia/` só exporta `argumentosDoMcp` (sem linha de comando, sem escrita de arquivo) e diz no cabeçalho que é referência de teste, com vazamentos conhecidos.
- **Teste por propriedade** (`tests/propriedade-argumentos.mjs`): todas as camadas têm as formas comuns (`mcp-remote@latest`, `@escopo/pacote@1.2.3`, `img@sha256:…`) e o valor invisível; o gerador ganhou base64 com `==` seguido de
  espaço ou de quebra de linha, `@` parecidos, `@escopo/nome@S` e as formas `S=1` (limite conhecido), o segredo na posição da versão e cada invisível das categorias Unicode Z, Cc e Cf. Falha contra o código da 1.2.6 em cada caso acima.
- **Teste de tempo** (`tests/tempo-argumentos.mjs`): `argumentosDoMcp` com `pkg@rc`, `@a/b@rc` e `pkg@1.2.3-rc` seguidos de 40 dígitos, de 200 mil caracteres e de `!`, com `@` normal e parecido, mais um fuzz de entradas longas e repetitivas por todos os começos que o código reconhece:
  cada chamada abaixo de 1,5 s, num processo à parte que o tempo limite mata. Nenhuma expressão regular do `/intoca:ambiente` tem repetição aninhada ambígua.

## [1.2.6] - 2026-11-16

Quarto seguimento do `/intoca:ambiente`: fecha as sete ressalvas que a revisão deixou sobre o mascaramento de argumentos de servidor MCP. Todas já existiam na 1.2.5; nenhuma é regressão. A superfície de execução do
`restaurar` (sem shell, tabela fixa, `--`, validação por padrão, hash do plano) não muda.

### Corrigido
- **Valor com `=` no meio ou no fim (base64 com preenchimento)** (`registrar`): `["--foo","QWxhZGRpbjpvcGVuIHNlc2FtZQ=="]` saía `QWxhZGRpbjpvcGVuIHNlc2FtZQ=<definir>`, e `["-kQWxhZGRpbjpvcGVuIHNlc2FtZQ==","pkg"]` saía `-kQWxh…ZQ=<definir>`, porque a regra
  da atribuição (`nome=valor`) tomava o segredo inteiro por "nome" e o mostrava. Agora o nome de uma atribuição só aparece quando tem cara de nome, por estrutura: até **32 caracteres**, só letra, dígito, `_`, `.` e `-`, **e** com algo
  que não é só `=` depois do primeiro `=`. Um valor que termina em `=` ou `==` depois de letras e dígitos é base64 com preenchimento e some **por inteiro**, nome e valor: solto, valor de opção (`--foo=`, `--api-key`), colado a
  uma opção de um traço (`-kQWx==`, `-pQWx==`) e depois de `-e` (`-e QWx==`). **Falso positivo aceito e dito no texto**: um nome com mais de 32 caracteres e `NOME=` com o valor vazio também somem por inteiro; `-vp=` sai `-v<definir>`.
  O texto também estava errado: dizia que, no caso ambíguo de um traço (`-vp x`, `-pX`, `-Xmx2g`), "o nome se perde", o que não valia quando havia `=`. O que o código faz está agora descrito: sai `-x<definir>` (só as duas primeiras letras
  ficam e o valor colado some); só o `-xnome=valor` com algo depois do `=` (`-Dfoo=bar`) mostra o nome, e com palavra sensível no nome ele também some.
- **Valor só com espaço em branco**: `["--api-key"," ","S"]` copiava o `S` (a 1.2.5 cobria só a string vazia). Com o estado ligado, a string só de espaço, tabulação, quebra de linha ou espaço de largura total também é o valor (`<definir>`) e o estado continua ligado;
  sem estado ligado, a string só de espaço também vira `<definir>` (é palavra solta com espaço; só a vazia fica como está: ver 1.2.7).
- **`token＠github.com/org/repo` solto** (sem `:`) era copiado. O argumento solto com `＠` de largura total, ou com `@` e texto antes dele (`token@host/caminho`, `S@host`, e-mail), some por inteiro, salvo `git@host:caminho` (SSH do Git) e o pacote com escopo
  (`@escopo/nome`). `@nome` sem escopo e sem texto antes segue como palavra solta.
- **`//SEGREDO` saía em minúsculas**: a limpeza da URL sem esquema alterava o texto em silêncio (`//SEGREDO` virava `//segredo`). Agora um argumento solto que começa com `//` sem `@` e **sem ponto no host** (`//SEGREDO`, `//s3cr3t`) some por inteiro (não dá para saber se é host ou segredo);
  com ponto no host (`//h.io/caminho`) e quando a limpeza não remove nada, ele volta **como veio** (`//Host.IO/x` não vira `//host.io/x`). Depois de uma opção que espera valor só passa a URL limpa e idêntica, senão vira `<definir>`. O limite segue dito: um segredo com ponto que começa com `//` não é reconhecido.
- **Expressão quadrática** na regra de `usuario:S@host` sem esquema: trocada por um teste linear (uma entrada de 200 mil caracteres leva milissegundos).

### Mudado
- **Teste por propriedade mais duro** (`tests/propriedade-argumentos.mjs`): os sentinelas não têm mais palavra sensível (antes `-kSEGREDO=1` sumia pelo nome, não pela lógica do valor): `ZQXWV9`, `Zq7Wv9=` e um base64 com `==`; a expectativa "esta opção espera valor" vem de
  uma regra escrita à mão, sem a fórmula do código; o gerador ganhou maiúsculas, dígitos, base64 com `=` e `==`, `S＠host`, `token＠host/caminho`, `//S` solto, espaço e tabulação. Falha contra o código da 1.2.5 em cada caso acima.
- **Redação**: a numeração dos seguimentos do `/intoca:ambiente` está acertada (1.2.1: primeiro, com a continuação na 1.2.2; 1.2.4: segundo; 1.2.5: terceiro; esta: quarto).

## [1.2.5] - 2026-11-16

Terceiro seguimento do `/intoca:ambiente`: fecha as seis ressalvas que a revisão deixou sobre o mascaramento de argumentos de servidor MCP. Todas já existiam na 1.2.4; nenhuma é regressão. A superfície de execução do
`restaurar` (sem shell, tabela fixa, `--`, validação por padrão, hash do plano) não muda.

### Corrigido
- **Opção de um traço com nome longo** (`registrar`): `["-accesskey","S"]`, `["-apitoken","S"]` e `["-vp","S"]` saíam `-a<definir>` e deixavam o `S` do argumento seguinte em claro (o código lia só as duas primeiras letras como opção). Agora o argumento de **um traço só
  com mais de uma letra** tem três casos: um agrupamento só de bandeiras conhecidas sem valor (`-vv`, `-vvv`, `-yv`) é bandeira e não liga nada; o nome inteiro em minúsculas feito só de palavras sensíveis conhecidas, sem letra sobrando (`-accesskey S`, `-apitoken S`, `-passphrase S`, `-accesskey=S`), é nome de opção longa: o nome fica
  visível e o valor colado e o argumento seguinte viram `<definir>`; qualquer outro (`-vp S`, `-Xmx2g`, `-pS`, `-accessKey S`, `-pmysecret=x`, `-ksecretabc=1`) é ambíguo (valor colado a uma opção curta ou nome longo): sai `-v<definir>` (só as duas primeiras letras ficam e o valor colado some; com `=` no fim, como em `-kQWx==`, o valor some inteiro; só o `-xnome=valor` mostra o nome, e com palavra sensível no nome ele também some: ver 1.2.6) e o argumento seguinte também é escondido;
  terminar em `=` ou `:` (`-vp=`, `-accessKey:`) deixa o valor para o argumento seguinte, que também é escondido.
  Falso positivo aceito e dito no texto: `-Xmx2g` esconde também o argumento depois dele. Na dúvida, esconde.
- **URL sem esquema**: `//usuario:S＠host/db` (com `＠` de largura total ou `@`) era copiada como palavra solta. O argumento solto que começa com `//` recebe a mesma limpeza das URLs com esquema e some por inteiro se tem `@` ou `＠`; `usuario:S@host` sem esquema (um `@` ou `＠` depois
  de `:`) também some por inteiro. `//host/caminho` limpo continua como está.
- **Valor vazio**: `["--api-key","","S"]` copiava o `S`. Com o estado ligado, a string vazia é o valor (`<definir>`) e o estado continua ligado para o argumento seguinte, como o `--` e o não-texto; sem estado ligado ela fica como está.

### Limite conhecido (texto corrigido, o código não mudou)
- O limite dito na 1.2.4 como `--api-key --token-ABC123` vale para **qualquer opção que espera valor**, não só para essa dupla: o argumento logo depois dela, quando é opção sensível, de ambiente ou de cabeçalho, ou a forma `--x=valor`, é lido como nova opção e o **nome** dele fica
  visível (`--foo --token-ABC123` também). Só o valor colado depois do `=` some; um segredo posto no próprio nome sai. Também não são garantidos, e a doc e a skill dizem: o argumento solto que começa com `//` **sem `@`** (`//SEGREDO`, `//s3cr3t`) depois de uma opção desconhecida é lido como host de URL sem esquema e pode sair copiado; traço parecido (`−token`, `–token`) ou espaço no começo não é opção e cai em "palavra solta", sem esconder o argumento seguinte. A doc, a skill e este histórico dizem isso; a conferência do diff antes do commit é a rede.

### Adicionado
- **Teste por propriedade com oráculo independente** (`tests/propriedade-argumentos.mjs`): a "camada 2" repete a máquina de estados do código; a nova camada 3 não anda a cadeia e confere uma regra mínima escrita à mão: nenhum sentinela de segredo sai quando veio dentro de um
  argumento com `//u:p＠h`, `u:p@h`, de um objeto ou de uma lista, nem depois de uma opção que espera valor (de nome sensível ou de nome desconhecido, de uma letra, duas ou nome longo de um traço), com a string vazia, o `--` ou não-texto no meio. O gerador ganhou o traço único longo
  (`-accesskey`, `-apitoken`, `-vp`), o agrupamento curto (`-vv`, `-yv`), `//u:p＠h`, objeto e lista com segredo e o valor vazio. Falha contra o código da 1.2.4 em cada caso acima.

### Mudado (texto)
- `boas-vindas.md` passa a dizer que o "pode" do proprietário vale para o que sai para o mundo **e para ato sem volta**, como diz a regra 4.

## [1.2.4] - 2026-11-16

Segundo seguimento do `/intoca:ambiente`: fecha dois vazamentos reproduzidos pela Diretoria no mascaramento de argumentos de servidor MCP (condição para qualquer 1.2.x ir ao catálogo público), amplia a lista de nomes
sensíveis e o teste por propriedade, e ajusta o texto de skills, memorando e boas-vindas à regra 4.

### Corrigido
- **`--` depois de opção que espera valor** (`registrar`): `["--api-key","--","SEGREDO"]` copiava `SEGREDO` em claro (o `--` zerava o estado, desde a 1.2.1). Agora, com o estado ligado, o `--` é o **valor** e vira `<definir>`, e o estado
  continua ligado para o argumento seguinte. Sem estado ligado o `--` passa como antes.
- **Argumento não-texto depois de opção que espera valor**: `["--token",5,"SEGREDO"]` copiava `SEGREDO` (o não-texto zerava o estado). Agora o número, o nulo ou o objeto é o valor (`<definir>`) e o estado continua ligado; sem estado
  ligado vira `<definir>` e não liga nada. Depois do valor de uma opção segura conhecida (`--port`), o segundo argumento também já não é copiado.
- **Nomes sensíveis que faltavam.** Por **palavra inteira** (separada por hífen, ponto, sublinhado, dígito ou maiúscula): `pat`, `dsn`, `sas`, `jwt`, `connection-string`, `webhook`, `signature`, `sig`, `bearer`, `api-key`, `private`, `credential`, `cert`,
  `session`, `cookie`, `otp`, `pin`, `salt`. Antes, `--webhook https://.../abcdEF0123` (URL limpa) era copiada; agora o valor some. `--patch`, `--passo`, `--design` e `--spin` não casam e a URL limpa deles continua copiada.
- **Destino por junção.** Um caminho escrito dentro da sede tem de continuar dentro da sede depois de resolver os links (junção da sede para a pasta temporária também é recusada); um escrito na pasta temporária fica na temporária.
  Antes, a regra dependia de onde o pacote morava, e dois testes falhavam quando ele estava na pasta temporária. Um caminho escrito FORA da sede e da pasta temporária (forma curta 8.3 do Windows, `subst`, sede por link)
  só passa agora se não tiver nenhum link ou junção; antes, uma junção para a pasta temporária entrava.
- **`--nome:valor`** (dois-pontos, sem `=` e sem espaço): a opção longa cujo nome tem qualquer caractere fora de letra (inclusive não ASCII), dígito, `_`, `.` e `-` é valor colado ao nome (`--token:x`, `--password:x`, `--user:x@host`,
  `--https://u:p@h/db`) e saía em claro. Agora o argumento INTEIRO vira `<definir>` (nome e valor) e o seguinte também fica escondido. `--nome=ok` e `--url=https://h/p` seguem como antes.
- **Nomes colados em minúsculas**: `webhook`, `signature`, `connection-string` e `sessionid` passam a casar dentro do nome (`--webhookurl`, `--mywebhook`, `--slackwebhook`), e há uma lista de formas coladas comuns de `pat`, `dsn`, `sas` e `jwt`
  (`--mypat`, `--githubpat`, `--dsnurl`). `--patch`, `--passo`, `--design` e `--compat` não casam.

### Limite conhecido (documentado, não corrigido)
- **`--api-key --token-ABC123` (a forma `["--api-key","--token-ABC123"]`) fica visível**: a segunda é uma opção sensível, lida como nova opção (o desenho mantém o nome das opções sensíveis). Só a conferência do diff pega isto (vale para qualquer opção que espera valor, não só para esta dupla: ver 1.2.5). A doc, a skill e o teste por propriedade dizem o limite
  com todas as letras. O que a lista de palavras não cobre (um nome sensível fora dela, com URL limpa como valor) também está dito no texto: **nome colado em minúsculas fora da lista (`--zzpat`) não é pego**; o valor dele some se não for uma URL limpa.

### Adicionado
- **Teste por propriedade ampliado** (`tests/propriedade-argumentos.mjs`): todas as sequências de 1 a 4 argumentos de 29 tokens (`--`, não-texto `5`/`null`/`{}`, formas coladas `-eX=v`/`-HX:v`/`--x=v`, `--foo`, `--webhook`, `--pat`, URL limpa e o limite acima),
  todas as de 1 a 4 de um alfabeto de 20 nomes (`--apiKey`, `--PAT`, `--webhookurl`, `--mypat`, `--patch`, `--x:y`, texto vazio, texto com espaço, URL com usuário e senha) e todas as de 5 de 14 tokens críticos: 1,44 milhão de sequências.
  Além do oráculo da cadeia, há regras que não repetem o código: o argumento que carrega o segredo dentro nunca o deixa sair e o segredo logo depois de nome sensível ou estranho nunca sai. Falha contra o código da 1.2.3.

### Mudado (texto)
- **Skills e modelo.** `executor` diz que, em produção, além da palavra, ainda se exige o arquivo de autorização; `gerente` fala em "produção e ato sem volta"; o memorando do modelo de sede traz a confirmação antes de gravar; `boas-vindas.md` revisada
  contra a regra 4. O grupo `palavras` ganhou verificações de comportamento.

## [1.2.3] - 2026-11-16

Alinha o pacote à regra 4 do regimento: a palavra do proprietário vale também pela Diretoria.

### Mudado
- **Skills.** `gerente` deixa de dizer que o "pode" só vale no chat do gerente: o "vai" e o "pode" valem no chat do gerente ou, pela Diretoria, no arquivo de `diretoria/palavras/`; o gerente lê o arquivo (não a mensagem),
  grava a autorização do projeto em `ops/autorizacoes/<ID>.md` citando-o e devolve à Diretoria a palavra ambígua ou que não cobre a OS. `diretoria` ganha a seção "A palavra do proprietário": grava a palavra com as
  palavras exatas, a data, a hora de Brasília, o projeto, a OS e o alcance, repete antes o que entendeu em produção e em ato sem volta, e só transmite (não decide pelo proprietário, não amplia o que ele disse, não executa
  código de projeto). `triagem`, `os-nova`, `executor` e `plantao` citam o arquivo da palavra como origem do "vai" e do "pode".
- **Modelo de sede (`templates/sede/`).** O `AGENTS.md` traz a regra 4 nova, a cadeia de comando (o proprietário fala com o gerente ou com a Diretoria, à escolha dele) e o "vai" de N3 ou mais pelo arquivo; o memorando, o
  README da sede, o README de autorizações e os de `ops/autorizacoes/` dos modelos de projeto (app, operação, serviço e site) dizem o mesmo; `docs/boas-vindas.md` também.

### Adicionado
- **`diretoria/palavras/README.md` e `diretoria/modelos/palavra.md`** no modelo de sede (e no `templates/INDICE.md`): o `/intoca:comecar` os cria numa sede nova.
- Grupo de testes `palavras`, que prova a sede nova com os dois arquivos, a regra 4 no `AGENTS.md` do modelo, a skill `gerente` sem a regra antiga e a ausência da regra antiga em skills, docs e modelos.

Os hooks não mudaram: nenhum repetia a regra.

## [1.2.2] - 2026-11-15

Continuação do primeiro seguimento do `/intoca:ambiente`, depois da integração e da revisão da Diretoria: o mascaramento dos argumentos de servidor MCP deixa de ser uma lista de formatos e passa a ser uma máquina de estados; o texto promete só o que ela garante por estrutura.

### Corrigido
- **Valor que parece opção** (`registrar`): depois de uma opção que espera valor (sensível, de ambiente, de cabeçalho, segura ou desconhecida), o argumento seguinte **é o valor dela, mesmo que pareça opção** (`--token --abc`, `-p -abc`, `-p /x`) e vira `<definir>`. O argumento que vem depois dele também fica escondido,
  em vez de sair solto em claro. Só continuam sendo opção, com o nome visível, a opção sensível, a de ambiente (`-e`, `--env`), a de cabeçalho (`-H`, `--header`) e a forma `--x=valor`.
- **Opção sensível logo depois de outra opção, e nomes de um traço só**: `--headless --api-key x` e `--port --token x` (uma opção desconhecida ou segura engolia a opção sensível seguinte como se fosse valor e o segredo saía como palavra solta); `-password x` (lido como `-p` com o resto colado);
  `--token= x` (o `=` vazio não esperava o valor do argumento seguinte).
- **Perda aceita (na dúvida, esconde)**: uma opção comum ou bandeira logo depois de uma opção que espera valor perde o nome: `--foo --bar` sai `--foo <definir>`, `--headless -y pkg` sai `--headless <definir> <definir>`. Cada argumento da entrada dá exatamente um da saída, na mesma posição: nada é removido, só trocado por `<definir>`. Complete na mão o que for preciso.
- **O que o texto promete**: a skill, a doc (inclusive a tabela do que nunca guarda) e este histórico dizem o que o código garante e **o que não garante**: palavra solta sem opção na frente, palavra depois de bandeira conhecida (`-y`, `--stdio`, `--no-*`) ou depois do `--` sem opção, o valor de uma opção segura conhecida
  (`--port x`, `--nome x`), `user:pass` e `X-Api:y` sem espaço depois dos `:`, atribuição com prefixo que o código não reconhece, lista com vírgula sem `=` nem `:`
  e trecho de caminho de URL com menos de 24 caracteres (`https://h/hooks/abc123` passa).
- **`registrar` mostra o que vai gravar antes do "sim"**: a resposta sem `--confirmado` traz `texto_a_gravar` (o texto do arquivo, palavra por palavra) e a skill manda mostrá-lo à pessoa e pedir que procure ali qualquer valor com cara de segredo antes de perguntar "Posso gravar?".
- **Nome solto depois de `-e`**: `-e NOME` (sem `=`) também vira `<definir>`. Por estrutura é o nome de uma variável repassada, mas um valor posto ali por engano sairia em claro; na dúvida, esconde. `-e NOME=valor` segue guardando só `NOME=<definir>`.
- **Id de plugin**: uma chave com pontos no meio (`Ab1.Cd2.…`) é recusada; um nome legítimo e longo com pontos, só em minúsculas, passa. O padrão do id recusa `..`.

## [1.2.1] - 2026-11-15

Seguimento da 1.2.0: fecha as quatro ressalvas do revisor em `/intoca:ambiente`, condição para a 1.2.0 ir ao catálogo público.

### Corrigido
- **Valor em argumento de servidor MCP (`registrar`)**: o texto da 1.2.0 prometia "depois de `-e`/`--env` só o nome fica", o que não valia nas formas coladas. Agora, por estrutura, em qualquer forma
  da opção (`-e NOME=v`, `-eNOME=v`, `-e=NOME=v`, `--env NOME=v`, `--env=NOME=v`, e `-H`/`--header` até colado como `-HNome:v`): só o nome da variável ou do cabeçalho fica; de todo `nome=valor` (minúsculo,
  misto ou fora de `NOME_DE_VARIAVEL`) só o nome fica e o resto é `<definir>`; JSON dentro de argumento fica só com as chaves; URL perde usuário, senha, parâmetros (`?token=...`) e âncora, e esquema que não é http(s) some;
  o valor depois de **qualquer opção** (curta, longa, com `=`, colada ou em argumento separado; na 1.2.2 o argumento seguinte passou a valer como valor mesmo quando parece opção) que não seja uma bandeira conhecida sem valor (`-y`, `-v`, `--yes`, `--verbose`...) vira `<definir>` (`-p senha`, `-u user:pass`,
  `--db senha123`), salvo opção conhecida como segura (`--transport`, `--nome`, `--port`...) ou valor claramente de recurso (caminho portátil, pacote com escopo, URL limpa): **na dúvida, esconde**. `--chave`, `--segredo` e
  `--credencial` entram entre os nomes sensíveis. Continua fora da garantia (e a doc e a skill dizem): uma palavra solta sem opção na frente (`servidor admin senha123`) é copiada; só a varredura heurística pode pegá-la, e por
  isso a pessoa lê o diff antes do commit. Mudança de comportamento: `tipo=simples` solto passa a virar `tipo=<definir>` e `-p=8080` a `-p=<definir>` (`--port=8080` continua).
- **Revisão independente (segunda rodada, mesma versão)**: a leitura de opções continua **depois de um `--`** (o `--` de um servidor MCP não encerra as opções dele: `-- --token x`, `-- -p senha` e `-- -pabc` agora escondem o valor); é opção todo
  argumento que começa com `-` (inclusive dígito, `_` e letra não ASCII: `--2fa 123456`) ou com `/` (estilo Windows: `/password x`, `/p:x`); `pass` e `pwd` entram entre os nomes sensíveis; argumento solto com espaço, e o `command` com a
  linha de comando inteira, viram `<definir>`; `token:valor` solto com chave sensível guarda só a chave; e passo que falha no `restaurar`, inclusive o `plugin disable`, **para** a execução (`estado: "falhou"`, `ok: false`, erro `passo-falhou`, o que
  sobrou em `restante`). Limites que continuam: palavra solta sem opção, sem espaço, sem `=` e sem chave sensível (`user:pass`, `X-Api:y` sem espaço depois dos `:`) é copiada, e um trecho de caminho de URL só some com 24 caracteres ou mais
  (`https://h/hooks/abc123` passa); a varredura heurística e o diff que a pessoa lê antes do commit são a rede.
- **Id de plugin com cara de chave (`restaurar`)**: o teste de texto corrido agora vale **por parte** (o nome e o catálogo, cada um) e o id recusado vira passo `recusada` com o motivo, sem repetir o valor, antes de qualquer
  comparação com o que está instalado; o `＠` de largura total e letras parecidas já ficavam fora de `[A-Za-z0-9._-]` e do `@` ASCII e continuam recusados (agora com teste). O `registrar` e as frases de diferença também olham o id por parte.
- **`plugin disable` invisível no plano**: o plugin registrado como desabilitado mostra, no `comando` do plano, os dois comandos (`claude plugin install -- <id> && claude plugin disable -- <id>`, sem shell), o motivo diz que
  o plano também desabilita, o hash do plano cobre os dois comandos que o script executa (`exec` e `exec_depois`) e o relato do passo repete o comando do `disable`.
- **`--saida` e `--arquivo`**: exigem o nome `ambiente.yaml` e resolvem os links (`realpath`) antes de decidir se o destino fica dentro da sede ou da pasta temporária; recusam outro nome, link que aponte para fora, pasta com esse nome
  e destino já existente que não seja um `ambiente.yaml` (`caminho-nao-permitido`). O destino de sempre, `<sede>/diretoria/ambiente.yaml`, passa pelo mesmo portão. Além disso, o arquivo provisório da gravação nunca segue um link deixado
  no nome dele (remove o link, nunca o alvo, e só cria o arquivo se o nome estiver livre).

## [1.2.0] - 2026-11-14

### Adicionado
- **`/intoca:ambiente`**: guarda no Git da sede o mínimo para refazer o ambiente do Claude numa máquina nova, num arquivo só,
  `diretoria/ambiente.yaml`, só com nomes: valor de variável de ambiente e de cabeçalho nunca entra, e a pessoa lê o diff antes do commit (o que o código garante por estrutura nos argumentos de servidor MCP, e o que não garante, está na entrada 1.2.1 e em `docs/ambiente.md`; a 1.2.0 não foi ao catálogo público). O nome da máquina é um apelido neutro (hash), nunca o nome do computador. `registrar` lê os plugins (nome, catálogo, versão, habilitado), os catálogos (origem no GitHub
  ou pasta da sede em caminho relativo), os servidores MCP (comando, argumentos e só os nomes das variáveis e dos cabeçalhos), os hooks de fora de
  plugin (o nome e como refazê-los), as permissões (só o modo e a contagem) e as ferramentas do computador; mostra o que mudou e só grava com o
  "sim". Antes de gravar, varre o próprio texto (o analisador do Vigia, padrões de chave e, se existir, o `gitleaks`): achado = recusa e diz só o
  nome do campo. `restaurar` compara o arquivo com a máquina, mostra o plano na ordem (ferramentas, catálogos, plugins, hooks, MCP) e, com um "sim",
  executa os passos que dá para refazer sozinho; para no primeiro passo que depende da pessoa (login, conectores do claude.ai, `.env`, tarefas
  agendadas, confiança de pasta) e só acrescenta (plugin, catálogo e servidor MCP; os hooks da sala animada regravam o `settings.json`, e o plano avisa). O arquivo é tratado como não confiável: cada item passa por um padrão estrito (o que não passa é recusado no plano), as ferramentas vêm de uma tabela fixa, servidor MCP de comando local só é mostrado, e o plano executado é o que foi mostrado (`--plano=<hash>`). A validação confere a forma, não a confiança: o plano destaca a origem de cada catálogo, plugin e servidor remoto para a pessoa reconhecer. Caminho de máquina é procurado em qualquer posição do texto e nunca vai para o arquivo; a saída não repete frase do arquivo. `restaurar --so-plano` só imprime.
- `scripts/ambiente.mjs` (Node, sem dependência, aceita a pasta do Claude por `CLAUDE_CONFIG_DIR`) e `docs/ambiente.md` (o formato com um exemplo
  fictício e o roteiro da máquina nova).

### Alterado
- O `/intoca:comecar` avisa, em uma linha no fim e no modo `retomar`, que o `/intoca:ambiente` existe. Não executa nada.

## [1.1.0] - 2026-11-07

### Adicionado
- **Consultor**: dá, nos chats, uma dica curta sobre o que o plugin já tem (Git, `.env`, Secretaria, memorando, rigor, gerente
  do projeto), no nível do `perfil` da sede, no máximo uma por conversa e cada uma uma vez só. Dois modos, escolhidos no
  `/intoca:comecar`: `ativo` ou `sob_demanda` (o padrão). Guarda só quais dicas já deu e quando, num arquivo da pasta pessoal;
  nunca o que a pessoa escreveu.
- **Vigia**: aviso, sempre ligado, quando uma mensagem parece trazer uma senha, um token ou uma chave. Avisa depois, não bloqueia
  e não repete o valor. E o assistente `vigia`, que confere a segurança de uma pasta, só lendo.
- `/intoca:consultor`: ligar e silenciar as dicas, vê-las de novo, mudar o nível, aprender um termo e avaliar se vale criar um
  recurso novo. A triagem ganha a mesma linha de relevância para recurso novo, e a Diretoria abre um chat Consultor a pedido.
- `docs/consultor-e-vigia.md`. A frase "Nunca digite senha, token ou chave no chat" entra igual em todo texto sobre segredo.

### Alterado
- O `/intoca:comecar` faz oito perguntas: a nova é o modo do consultor, depois do rigor. O memorando ganha os termos Consultor e
  Vigia, e o regimento modelo cita o Vigia entre os assistentes.

## [1.0.7] - 2026-11-06

### Alterado
- O `/intoca:comecar` passa a **conferir a máquina** sem perguntar se a pessoa tem os programas: o Node primeiro (os scripts e os hooks do plugin são
  de Node; sem ele, falham sem aviso) e, depois, o Git. O que existe é presumido; o que falta é oferecido ("Posso instalar o X agora?") e, com o "sim" da
  pessoa, o Claude roda o instalador do sistema e confere de novo. O mesmo vale para o `uv` e o Python da sala animada. Conta, senha, código e chave
  continuam só da pessoa. Depois de instalar o Node ou o Git, o texto manda fechar e abrir o Claude Code e rodar o `/intoca:comecar` de novo.
- A ação `verificar` do `instalar-sala.mjs` devolve também `maquina` (sistema, gerenciador de pacotes, versão do Node, de onde veio o `claude`) e
  `instalar` (o comando de cada programa nesse sistema: `winget`, `brew`, `apt`, `dnf` ou `pacman`, ou `null`). O Node mínimo é o 20.
- O fecho traz uma linha por programa: "Git: já estava", "instalado hoje" ou "recusado: o InToca funciona sem ele", e a versão do Node.
- Saiu de todo texto do pacote a frase de que o Claude não instala programas. `git-e-github.md` ganha "Instalar o Git: o Claude faz com a sua autorização".

## [1.0.6] - 2026-11-05

### Adicionado
- O `/intoca:comecar` confere cedo se o Git está na máquina e diz em uma frase o resultado, explica as vantagens do Git e o que muda sem
  ele (lista fechada), mostra como instalá-lo e, só se a pessoa quiser o cofre online, o caminho da conta no GitHub, tudo como texto: o Claude
  não instala nem cria conta. O fecho traz a linha "Git: instalado" ou "Git: não instalado". `git-e-github.md` ganha as seções "Por que
  usar o Git", "Sem Git: o que funciona e o que não" e "Como instalar o Git".

## [1.0.5] - 2026-11-05

### Adicionado
- O modelo de sede (`sede.yaml`) explica a Suíte, comentada, com exemplo fictício: a pessoa descomenta quando tiver uma e a InToca Sala
  passa a agrupar as Tocas por frente. O manifesto de partida continua sem Suíte declarada. As boas-vindas ganham uma frase sobre isso.

## [1.0.4] - 2026-11-05

### Alterado
- Textos e exemplos sem nomes de projetos reais; títulos de grupo pelo manifesto. O README, os modelos e as mensagens não citam mais
  identificadores internos de ordem de serviço, e os dados de teste usam nomes fictícios. Um teste novo varre o pacote e falha se um
  nome ou um identificador voltar.

## [1.0.3] - 2026-11-05

### Corrigido
- O texto de como desinstalar a InToca Sala (passo da sala no `/intoca:comecar`) usa o catálogo de onde o plugin foi instalado, e não
  mais sempre `intoca-sede`. Quem instalou de outro catálogo recebia um comando que não funcionava.

## [1.0.2] - 2026-11-05

### Corrigido
- Os hooks reconhecem o projeto também dentro de uma worktree da sede quando o projeto mora numa subpasta da sede
  (`<raiz>/.claude/worktrees/<nome>/<subpasta>`, `<sede>/_worktrees/<nome>/<subpasta>` e a worktree criada dentro da pasta de outro
  projeto). Antes, o executor de um projeto assim era tomado pela sede ou pelo projeto que hospeda a worktree, e a gravação do
  relatório em `ops/` era negada com o caminho do outro projeto. Agora a governança do projeto na worktree é permitida, a área
  de trabalho do chat é a do projeto, a negação aponta a pasta do projeto dentro da worktree e o aviso de chat trocado cita o projeto
  certo. Subpasta mais específica vence; sem dono único, link, junção, caminho não registrado, worktree sem `sede.yaml` e de
  outra sede seguem como antes. `pastas_antigas` continuam sem dar identidade nem permissão. Dentro da worktree, a área de trabalho
  do chat de um projeto passa a ser só a subpasta dele (as demais pastas de projeto da mesma worktree deixam de valer).

## [1.0.1] - 2026-11-04

### Corrigido
- Os hooks reconhecem o título exato `Gerente` (sem sufixo) como cargo Gerente, como já faziam com `Diretoria` e `Secretaria`.
  Vale para a sede com um só gerente. `Gerente · Projeto` segue valendo; `Gerente InToca` e `Gerente -` seguem recusados. O campo
  `titulos.gerente` do manifesto aceita o texto fixo `Gerente`.

## [1.0.0] - 2026-11-04

Primeira versão estável.

### Adicionado
- Licença MIT (arquivo `LICENSE`) e autor público no `plugin.json`.
- Ícone do pacote (`.claude-plugin/icon.png`), provisório: trocar é substituir o arquivo.
- Nome de exibição **InToca Sede** (o identificador técnico segue `intoca`, e os comandos seguem `/intoca:...`).
- Este histórico de mudanças.
- No `/intoca:comecar`, logo depois de instalar os pacotes, a pergunta "quer que o Claude Code atualize o InToca sozinho quando sair versão
  nova?". Com o "sim", o script grava a escolha só para o catálogo de onde o `intoca` veio; num catálogo de pasta local não há o que
  atualizar, e o texto diz isso. Sem o "sim", o texto mostra o passo a passo e o comando manual. O fecho diz o que ficou.
- Em `docs/boas-vindas.md`, a seção "Como o InToca se atualiza".

### Alterado
- Textos do README, das boas-vindas e do `/intoca:comecar` usam os nomes InToca Sede e InToca Sala e descrevem a sala como ela é hoje
  (a InToca Sala Clássica; a sala animada é um passo opcional).

## [0.10.0] - 2026-11-04

### Adicionado
- O `/intoca:comecar` instala a InToca Sala (pacote `intoca-sala`) junto, num passo só e com o "sim" da pessoa, e oferece a sala animada
  como passo opcional e explícito (confere `git`, `uv` e Python, pergunta a porta e pede um "sim" à parte para registrar os hooks).
- Campo `plugin_minimo` no `sede.yaml` de sedes novas: a versão do plugin com que a sede funciona. Só avisa, nunca bloqueia.

## [0.9.4] - 2026-11-04

### Corrigido
- Os hooks reconhecem o cargo pelo título do próprio chat, e não pelo texto de uma mensagem.
- A cobrança de relatório vale só para o chat de executor com ordem.
- A ordem de serviço e a fila são achadas pela sigla do projeto e pelo manifesto; as pastas de `repositorios:` (como a da sala animada)
  contam como pasta do projeto, e o aviso "o pedido cita outro projeto" não dispara em mensagem entre chats.

## [0.9.3] - 2026-11-02

### Adicionado
- Aviso quando uma autorização de ordem de projeto é gravada na gaveta da sede.
- Nota sobre o `AppData` virtual do Windows e a pasta temporária dos hooks (`docs/windows-e-appdata.md`).

### Corrigido
- O aviso de "chat trocado" fica mudo na Diretoria e na Secretaria, salvo quando o pedido é código ou conteúdo de projeto.

## [0.9.2] - 2026-10-30

### Adicionado
- Projetos que a pessoa já tem: o `/intoca:comecar` pergunta se há pastas de projeto no computador e se devem ser trazidas para a sede ou
  ficar onde estão, com as vantagens e o custo de cada caminho (`docs/projetos-existentes.md`).
- A ação `adotar` do `criar-sede.mjs`: registra a pasta onde ela está, ou a traz para a sede só depois de simular e receber o "sim", só na
  mesma unidade de disco e com recusas claras (alteração não guardada, pasta sincronizada, pasta em uso).

## [0.9.1] - 2026-10-30

### Corrigido
- O analisador de segredos deixou de dar falso alarme em comandos comuns (procurar arquivos de ambiente, `git rm --cached`, anotar no
  `.gitignore`) e passou a pegar mais contornos (aspas aninhadas, comando em `node -e`, curinga no PowerShell, link duro).
- Apagar um arquivo de ambiente passou a pedir confirmação, e os textos do pacote dizem o que o bloqueio realmente faz.

## [0.9.0] - 2026-10-29

### Adicionado
- Política de segredos: o `.env` fica na pasta do projeto, o Git o ignora e a IA entrega só o modelo `.env.example` (`docs/politica-de-segredos.md`).
- O hook bloqueia ler, copiar e gravar arquivos de ambiente e de chaves, inclusive por comandos de shell; os modelos terminados em
  `.example`, `.sample` e `.template` passam.
- Os modelos de projeto trazem o `.gitignore` com essas regras.

## [0.8.1] - 2026-10-28

### Corrigido
- O aviso "esta pasta não é de nenhuma Toca" cala na pasta-mãe dos projetos, na pasta temporária e em worktree de outro repositório, e
  compara o caminho real da pasta.

## [0.8.0] - 2026-10-28

### Adicionado
- Rigor das permissões: na configuração inicial a pessoa escolhe `cauteloso` ou `equilibrado` (`autônomo` fica anunciado para uma versão
  seguinte). O porteiro do plugin passa a ler o nível.
- Comando `/intoca:rigor` e script `aplicar-rigor.mjs`: gravam o `.claude/settings.json` de cada pasta só depois de simular e receber o "sim".
- `docs/permissoes.md`, em linguagem de empresa.

## [0.7.0] - 2026-10-27

### Adicionado
- Comando `/intoca:comecar`: explica como tudo funciona, faz as perguntas, cria a sede a partir dos modelos do pacote e registra o primeiro projeto.
- Script `criar-sede.mjs`, que escreve a sede sem apagar nem sobrescrever nada, o ponteiro da sede na pasta pessoal e o campo `titulos:` do
  manifesto (padrão de nome dos chats).

## [0.6.0] - 2026-10-26

### Adicionado
- A sede de partida dentro do pacote (`templates/sede/`): regimento, mapa, manifesto, `diretoria/` com fila e modelos, e modelos de projeto
  por tipo (site, app, serviço, documento, relatório e operação).
- Higiene para exportar: nenhum caminho de máquina nem nome de pessoa no pacote, conferido por testes.

## [0.5.1] - 2026-10-25

### Corrigido
- O cabeçalho das skills `memorando` e `secretaria` não era lido por validadores estritos; passou a ser, e uma conferência automática
  roda o `claude plugin validate` junto dos testes.

## [0.5.0] - 2026-10-21

### Adicionado
- Skills `memorando` (a leitura de chegada do escritório) e `secretaria` (a lista do que só o proprietário faz).
- As regras 14 (chat errado) e 15 (foco da ordem de serviço) nas skills de cargo, com as exceções.
- Autorização de produção por sede e por projeto, dita nas cinco skills de cargo.

### Alterado
- Vocabulário de empresa nas skills de contratação.

### Corrigido
- O hook que cobra o relatório preserva as marcas do aviso de "chat trocado" ao regravar o estado da sessão.

## [0.4.0] - 2026-10-20

### Adicionado
- Hooks de monitoramento, que só avisam e nunca bloqueiam: pedido que cita outro projeto ("chat trocado"), chat aberto em pasta que não é
  de nenhuma Toca e gravação de governança fora do lugar, com o caminho certo no aviso.

## [0.3.1] - 2026-10-15

### Corrigido
- A autorização por regra respeita o modo de planejamento e fecha buracos achados na revisão da versão anterior.

## [0.3.0] - 2026-10-15

### Adicionado
- Autorização por regra no hook "antes de usar ferramenta": o que cumpre o regimento (escrever na pasta do projeto ou da worktree,
  governança em `diretoria/` e `ops/`, Git de rotina, testes) passa sem pergunta; o que viola é negado; só produção e o destrutivo perguntam.

## [0.2.0] - 2026-10-12

### Adicionado
- Hooks de criação e remoção de worktree: as worktrees ficam em `<sede>/_worktrees`, instalam dependências e reservam porta.

## [0.1.0] - 2026-10-12

### Adicionado
- Primeira versão do plugin: as skills de cargo e de rotina (Diretoria, Gerente, Executor, Plantão, triagem, ordem de serviço, relatório e
  encerramento), três assistentes de leitura (revisor, auditor e pesquisador) e os hooks do regimento (contexto da fila ao abrir o chat,
  ordem detectada, bloqueios e cobrança de relatório).
- Catálogo local de plugins da sede.
