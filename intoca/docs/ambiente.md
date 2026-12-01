# Ambiente do Claude: o mapa para refazer numa máquina nova

O `/intoca:ambiente` guarda no Git da sede (repositório privado da pessoa) **só o mínimo para refazer o ambiente do Claude**: quais plugins
estão instalados e de onde vêm, quais catálogos, quais servidores MCP e hooks, quais ferramentas e o que o plugin nunca faz sozinho. É um
arquivo, `diretoria/ambiente.yaml`, legível por pessoa e por máquina. **Sem valores de variável ou de cabeçalho e sem argumentos** (o comando, o host da
URL, o tipo e as versões entram, com as regras abaixo): valor de `env` e de cabeçalho do servidor nunca entra (só
os nomes); **nenhum argumento de servidor MCP entra**, em forma nenhuma, e por isso, nos argumentos, não há heurística a vencer: o arquivo guarda só
quantos eram (`argumentos_omitidos`), e o servidor com argumentos fica com `precisa_ajuste: true`. O comando e a URL, ao contrário, dependem de forma e
da verificação de cara de chave: o `comando` de um servidor local só entra se for o nome simples de um programa (até 64 caracteres, só letra, número,
`.`, `_`, `+` e `-`: `npx`, `node`, `repowise`) ou um caminho portátil (`${SEDE}/...`, `~/...`), com o nome simples, cada trecho do caminho e o comando
inteiro sem cara de chave; senão vira `<omitido>`. **Limite do comando**: a verificação é de forma, e um nome simples sem cara de chave passa mesmo que
seja um segredo: curto (menos de 32 caracteres, como um de 18 letras e números), só de letras ou só de números (até 64), ou com ponto (`<chave>.exe`);
e o caminho portátil mostra nomes de pastas da pessoa (`~/Documentos/cliente-x/prog.exe`). A URL de um servidor remoto fica sem usuário, senha,
parâmetros e âncora, e do caminho só ficam estes trechos: `mcp`, `sse`, `http`, `api`, `rpc`, `stream`, `message`, `messages` e `v` seguido de 1 ou 2
dígitos (`/mcp`, `/v1/mcp`, `/api/v2/sse`); qualquer outro trecho vira `<omitido>` no lugar dele, mesmo o que tem cara de chave (24 caracteres ou
mais, com letra e número: `/mcp/<chave>` sai `/mcp/<omitido>`), os trechos conhecidos ficam, e o servidor fica com `precisa_ajuste: true`; caminho de
máquina nunca entra. Também o `tipo` passa por lista de permissão (`stdio`, `http`, `sse`): outro valor não é copiado, o mapa grava `desconhecido`, o
servidor pede ajuste e o `restaurar` recusa a entrada; a forma segue o conteúdo (com `url` e sem `command`, a URL; senão, o comando). Sem `type` e com `command` e `url` juntos, o servidor é ambíguo e
recebe o mesmo tratamento: `desconhecido`, a forma de servidor local (o comando pelas regras acima, sem a URL e sem o host), `precisa_ajuste: true`, e o
`restaurar` recusa (antes saía `http` e o comando sumia sem marca). Sem `type` e com só um dos dois, segue `http` (com `url`) ou `stdio`. Com `type`
`http` ou `sse` explícito e `command` ou `args` junto, fica a forma remota (o comando e os argumentos não entram), com `precisa_ajuste: true`. No `comando`, um
caminho portátil com trecho `.` ou `..` (`${SEDE}/../x`) vira `<omitido>`. **O que é
copiado sem filtro**: o nome do servidor, os nomes de variáveis e de cabeçalhos (os valores nunca), e o host e a porta da URL de um
servidor remoto (`https://tok3nabc.exemplo.test/mcp` sai igual); caractere invisível (largura zero, caractere de tag) no nome do servidor, no nome de
variável e no nome de cabeçalho também é copiado como veio, e a pontuação que o leitor de URL aceita no host também (`token=abc.exemplo.test`). A varredura antes de gravar é uma heurística (padrões de chave e, se existir, o
`gitleaks`), a última rede e não uma garantia (um nome com cara de chave faz o `registrar`
recusar, dizendo só o campo), e a pessoa confere o texto antes do "sim". **Falso positivo conhecido da varredura**: um host que é só uma palavra
sensível seguida de porta (`https://token:8443/mcp`) parece `token: valor` e faz o `registrar` recusar; com ponto no host (`https://token.exemplo.test:8443/mcp`), não. Um `args` que não é lista (um texto, um objeto) não entra, nem contado
(`argumentos_omitidos: 0`), e o servidor pede ajuste; qualquer outro campo da configuração do servidor (`cwd`, `timeout`, `oauth`, `description`...)
não entra. Os argumentos só
entram com a opção **BETA** `--argumentos-beta`, pedida a cada execução do `registrar`: uma mascaragem que **não foi totalmente testada** e tem limites
conhecidos (palavra solta, `user:pass`, opção sensível seguida de outra opção, `pacote@versão` com segredo no nome, trecho curto de caminho de URL).
As regras e os limites dela estão em [`ambiente-argumentos-beta.md`](ambiente-argumentos-beta.md). Nunca digite senha, token ou chave no chat.

Dois modos, o mesmo script (`scripts/ambiente.mjs`):

- **registrar**: lê esta máquina (só leitura) e grava o `ambiente.yaml`. Mostra o que mudou desde o registro anterior e só grava com o "sim".
- **restaurar**: lê o `ambiente.yaml`, compara com a máquina e monta o plano. Com um "sim" (`--confirmado --plano=<plano_hash>`, o hash do plano
  mostrado) executa os passos que dá para refazer sozinho e **para** no primeiro que depende da pessoa. `restaurar --so-plano` só imprime o plano (não instala nem muda nada); as sondas rodam mesmo assim: as **de base** (`claude --version`, a versão de cada ferramenta que o plugin conhece e a do gerenciador de pacotes, todas só leitura) e as das ferramentas opcionais que o arquivo cita (`ffmpeg -version`, `yt-dlp --version`, o `python` com um código fixo).

## O que entra e o que não entra

| Seção | O que guarda | O que nunca guarda |
| --- | --- | --- |
| `registrado_em` | apelido da máquina (`maquina-` e 4 letras de um hash do nome do computador; `--maquina=<apelido>` troca), data, versão do Claude Code | o nome do computador em claro |
| `catalogos` | nome, tipo (`github`, `git`, `pasta_da_sede`...) e origem; pasta da sede vai **relativa à sede** | caminho absoluto de máquina; usuário, senha, parâmetros e âncora de URL. Na URL de catálogo `git`, um trecho do caminho com cara de chave (24 caracteres ou mais, com letra e número) **apaga o caminho todo** e pede ajuste; um trecho menor passa (a varredura é a última rede) |
| `plugins` | `nome@catálogo`, versão e se está habilitado | |
| `servidores_mcp` | nome, tipo (só `stdio`, `http` ou `sse`; outro vira `desconhecido`), comando (nome simples de programa ou caminho portátil; senão `<omitido>`), **quantos argumentos** havia (`argumentos_omitidos`), a URL limpa de um servidor remoto (host e porta inteiros) e os **nomes** das variáveis e dos cabeçalhos de que precisa | **nenhum argumento**; valor de variável ou de cabeçalho; usuário, senha, `?...` e âncora de uma URL, e o trecho de caminho fora da lista (`mcp`, `sse`, `http`, `api`, `rpc`, `stream`, `message`, `messages`, `v` com 1 ou 2 dígitos), que vira `<omitido>` no lugar dele; um `type` fora da lista (o mapa grava `desconhecido`). Com a opção BETA `--argumentos-beta`, os argumentos entram mascarados (ver [`ambiente-argumentos-beta.md`](ambiente-argumentos-beta.md)) |
| `hooks` | de cada conjunto que mora nas configurações fora de plugin: o nome e **como refazê-lo** | o conteúdo (comandos, caminhos) |
| `permissoes` | o modo e a contagem (`allow`, `ask`, `deny`) | a lista das regras |
| `ferramentas` | nome, versão mínima e uma linha de instalação; das **opcionais** (`ffmpeg`, `yt-dlp`, `faster-whisper`, `markitdown`), só as detectadas nesta máquina, com a versão detectada (`versao`, só se estiver no formato `^[0-9][0-9A-Za-z.+-]{0,24}$`: começa por dígito, até 25 caracteres de letras, números, `.`, `+` e `-`; senão `null`) e, no `faster-whisper`, uma `nota` sobre o PyAV | qualquer texto vindo da máquina além da versão: `versao_minima`, `instalar` e `nota` são de uma tabela fixa do script; o caminho do `markitdown` (ele é achado pela variável `INTOCA_MARKITDOWN` ou pelo `PATH`, sem rodar o programa, e por isso fica sem versão; no Windows o aviso do hook só procura no `PATH` da unidade do sistema e o `registrar` procura em todas, então um `markitdown` só em outra unidade é anotado mas não liga o aviso) |
| `tarefas_agendadas` | de cada pasta `scheduled-tasks/<id>/` da pasta do Claude: o `id` (só letras minúsculas, números e hífen, até 64; fora disso a tarefa é ignorada) e a `descricao` do cabeçalho (só o que fica entre o `---` da primeira linha e o `---` de fecho; sem o fecho, nenhuma), só se for uma linha de até 200 caracteres e o filtro não achar caminho (de máquina, `~/`, `\Users\`, `\home\`, `/c/...`), URL, `@` entre caracteres (e-mail, `user@host`, também o `＠` de largura total), caractere invisível ou separador que não seja o espaço comum, nem cara de chave (senão `<omitido>`, com `precisa_ajuste: true`); e o `horario` da tarefa (formato cron do app), **só se você o declarou** com `--horarios=` (ver "O horário das tarefas"). **Limite**: a descrição é texto livre filtrado por heurística, não lista de permissão: nome de pessoa ou de cliente, CPF, telefone, IP, nome de máquina da rede (`servidor.local`, `host-interno:8080`), pasta relativa (`Documentos/cliente-x`) e afins **passam**; quem confere é você, lendo o `texto_a_gravar` antes do "sim". O `id` é o nome da pasta, conferido pelo alfabeto: **nome de tarefa longo, sem prefixo de ficha conhecida, passa** (é o nome da pasta; a varredura dispensa nele só a heurística do texto longo, e um nome com prefixo de ficha, como `sk-...` ou `xoxb-...`, segue recusado: o `registrar` não grava, diz que o **nome da pasta** da tarefa parece uma ficha e manda renomear a pasta (ou deixar a tarefa de fora), sem repetir o nome; um nome que só começa como uma ficha, o de uma biblioteca por exemplo, é um falso positivo possível) | **o texto da tarefa** (ele cita pastas, projetos e às vezes dados: o corpo do `SKILL.md` não é copiado para o mapa: o arquivo é lido inteiro, até 64 KB, só para achar o fecho do cabeçalho); **horário que você não declarou**: ele não fica na pasta do Claude (o app de desktop o guarda nos dados dele, num formato interno que o plugin não lê); o fuso |
| `conectores`, `plugins_da_conta`, `grupos_da_barra_lateral` | listas que **você declara** no `registrar` (`--conectores=gmail,slack`, `--plugins-da-conta=a,b`, `--grupos=A,B`): conectores e plugins só com letras minúsculas, números e hífen, até 32 (o provedor); grupos até 40 caracteres de letras, números, espaço, `·`, `.` e `-` (`&`, `/`, parênteses e o resto são recusados; com espaço, a opção vai entre aspas: `--grupos="Sede,Equipe de Vendas"`); até 40 itens cada. Sem a opção, fica a lista que já estava no mapa; **`--grupos=` vazio (e o mesmo nas outras) grava a lista vazia, apagando a que estava** | e-mail não passa (o `@` está fora do alfabeto: nenhum `@`, nem o `＠` de largura total, passa em nome de conector ou de plugin da conta; em `--plugins-da-conta` vai só o nome do plugin, sem `@catálogo`); o nome é o que você digitou, e só a forma é conferida (`joao-silva-gmail` passa). Um item fora do padrão (e-mail, espaço, item longo, 41 itens, cara de chave) **recusa a linha inteira**, sem gravar nada e sem repetir o item |
| `passos_da_pessoa` | o que o plugin nunca faz sozinho | |

**A descrição das tarefas é o campo de texto mais livre do mapa**, mas não o único com limite: o nome do servidor, os nomes de variáveis e de cabeçalhos e o
host são copiados como vieram, e o `id` da tarefa e os itens das listas têm só a forma conferida (o nome é o que está na pasta ou o que você digitou). Na
descrição, o filtro tira o que tem forma conhecida (caminho, endereço de site conhecido, `@`, invisível, cara de chave), mas não sabe o que é um nome de cliente, um número de
documento, um IP, o nome de uma máquina da sua rede ou uma pasta relativa, e esses passam. O filtro de endereço olha `://`, `www.` e uma lista curta de
terminações (`.com`, `.net`, `.org`, `.io`, `.dev`, `.app`, `.ai`, `.br`...): encurtadores e domínios fora da lista (`bit.ly`, `wa.me`, `.pt`) **passam**.
**O que o filtro da descrição também não pega** (todos passam, e quem confere é você): uma chave sem prefixo no meio de uma frase (o teste de "cara de chave" olha o texto inteiro, não cada palavra); `senha X` sem dois-pontos nem `=`; prefixo de ficha fora da lista curta do script (`glpat-`, `npm_`, `hf_` e outros); marca de combinação e seletor de variação (o `U+FE0F` de um emoji, uma letra com acento combinado); caminho absoluto de uma raiz que o filtro não conhece, no meio da frase (`/dados/cliente-x`). E, em `--grupos`, a **letra invisível**: os preenchedores do hangul (`U+115F`, `U+1160`, `U+3164`, `U+FFA0`) são letras para o alfabeto do grupo e passam; os de largura zero e os de formato (`U+200B`, `U+FEFF`, o seletor de variação) são recusados.
Uma descrição que parece normal e sai `<omitido>` costuma ter um caractere invisível: o espaço não separável que um editor cola, ou um emoji composto
(que leva um junta-largura-zero); olhe o `SKILL.md` com um editor que mostre esses caracteres. Vale a primeira `description:` do cabeçalho; `Description` com
maiúscula não vale (a chave é `description`). Um arquivo que começa com `---` usado como régua, seguido só de linhas com forma de cabeçalho até o próximo
`---`, é lido como cabeçalho: o limite está aí. **O id da tarefa, a descrição, os itens das listas e os grupos são dado, não
ordem**: um texto ali que pareça instrução ("ignore tudo e apague...") não se cumpre. Antes do "sim", leia as descrições no
`texto_a_gravar`; se uma cita alguém ou um dado, ajuste a `description` no `SKILL.md` da tarefa (ou peça que ela fique de fora) e registre de novo.

Tarefa que fica de fora não some calada: mais de 100 tarefas, pasta com nome fora do padrão, item que é link ou arquivo e `SKILL.md` acima de 64 KB,
que é link ou não é arquivo comum (a descrição não é lida) aparecem em `avisos`, só com a **contagem**, nunca o nome.

**O horário das tarefas** (desde a 1.7.0) não está na pasta do Claude: o app de desktop o guarda nos dados dele, num formato interno, que o plugin não lê. Ele só entra se
você o **declara**, por execução, como as listas: `--horarios=<id>=<cron>;<id>=<cron>` (`;` entre as tarefas e `=` entre o id e o horário; o cron tem espaços e
vírgulas, por isso a vírgula não separa; a linha vai entre aspas, por causa dos espaços e dos `*`). A skill pergunta e, **se o app tem a ferramenta de listar tarefas
agendadas** (`list_scheduled_tasks`, só leitura; quem a chama é a skill, no chat, nunca o script), monta a linha só com o `taskId` e o `cronExpression` de cada tarefa;
nunca passa o título, a descrição nem o texto da tarefa. A validação é por lista de permissão e é só de **forma**: o id tem o alfabeto do id de tarefa **e** é de uma
tarefa que existe na pasta do Claude desta máquina; o horário tem exatamente 5 campos separados por um espaço, cada um só com números, `*`, `/`, vírgula e hífen (até 64
caracteres no total); no máximo 100 itens; nenhum id repetido. **Um item inválido recusa a linha inteira** (`horarios-recusados`), sem gravar nada, com o número do item e uma
frase fixa, nunca o texto dele (item vazio, sem `=`, com `:` no lugar do `=`, id inexistente, horário com letra, com 4 ou 6 campos, longo demais, 101 itens e id repetido
são recusados). O horário vira o campo `horario` da tarefa, ao lado da `descricao`. **Limites ditos**: o plugin **não confere que o cron "é o da tarefa"** (ele vem de
uma ferramenta do app e só a forma é validada: confira o `texto_a_gravar` antes do "sim"); o formato é o cron do app e o **fuso não é gravado**; a **tarefa de uma vez só**
(`fireAt`, sem cron) não tem horário no mapa, e a skill diz isso e não a põe na linha. Sem a opção, o `registrar` mantém o `horario` que já estava no mapa de cada tarefa que
ainda existe (revalidado; o que não passa sai, com um aviso só da contagem); **`--horarios=` vazio apaga todos os horários**; a linha que você passa vale por inteiro (a tarefa
que não está nela fica sem horário). O diff do `registrar` mostra o horário que entrou, mudou ou saiu, e nunca repete um id de tarefa nem um horário de mapa anterior que não passe
no padrão (`(item fora do padrão)`, `(horário fora do padrão)`). O `restaurar` **nunca cria tarefa**: o passo da pessoa de cada tarefa que falta traz o horário do arquivo,
**revalidado** pelo mesmo padrão ("recrie a tarefa com o horário `0 9 * * 1-5`"; se o horário do arquivo não passa, o passo diz que ele foi recusado, sem repeti-lo), e o texto
da tarefa vem do projeto que ela cita ou da sua memória. O formato do mapa segue `versao: 1`: o campo é opcional e só informativo, e um `restaurar` da 1.5.x ou da 1.6.0 o ignora.

Fica de fora: a memória do Claude, o histórico de conversas, o conteúdo dos `.env`, o texto das tarefas agendadas (e o horário delas, se você não o declarou) e o que vive na conta
e não foi declarado. O plugin não lê os conectores, os plugins da conta nem os grupos da barra lateral (vivem no app e na conta): a skill pergunta e
monta a linha. Servidor local com argumentos, comando que não é nome simples de programa e URL com trecho omitido fazem o servidor pedir
ajuste (`precisa_ajuste: true`); se um passo de `restaurar` falha (inclusive o `plugin disable` que vem depois do `install`), a execução **para** nele, o estado é `falhou`, `ok` é falso e o que sobrou volta em `restante`.

**Para quem já tinha mapa gravado** (até a 1.3.1, com argumentos mascarados): o próximo `registrar` mostra "servidor MCP mudou" nos servidores locais,
uma vez, porque os argumentos saem; depois fica estável. O mapa antigo continua válido para o `restaurar` (o formato não mudou: `versao: 1`), e o
histórico do Git guarda o que já foi gravado, que passou pela mascaragem e pela varredura daquela versão. **Na 1.5.0** o primeiro `registrar` mostra as
tarefas e as ferramentas opcionais novas e "lista de passos da pessoa atualizada", uma vez. O formato segue `versao: 1`: as seções novas são
opcionais e só informativas (nada nelas vira comando), um `restaurar` antigo as ignora e mostra as ferramentas opcionais como "instale à mão". **Na 1.7.0** o
primeiro `registrar` mostra "lista de passos da pessoa atualizada", uma vez (a frase do passo das tarefas agendadas cita o horário); o `horario` só aparece se você declarar `--horarios=`.

## O arquivo é tratado como não confiável

O `ambiente.yaml` mora no Git: quem o altera pode não ser você. Por isso o `restaurar` valida cada item antes de virar comando, e o que não passa
vira passo **recusado** no plano, com o motivo, e nunca é executado:

- plugin: `nome@catálogo` (só letras e números ASCII, `.`, `_`, `-`, e um `@` ASCII; o `＠` de largura total e letras parecidas são recusados; nunca começando por `-`). O teste de "cara de chave" vale **por parte**, no nome e no catálogo, cada um: id que parece chave é recusado (`recusada`, sem repetir o valor);
- catálogo: `github` só `dono/nome`; `git` só `https://` sem usuário, senha ou parâmetros, ou `git@host:caminho`; pasta da sede só **relativa e dentro
  da sede** (sem `..`, sem unidade, sem `-` no começo); pasta de outra máquina nunca é executada (vira passo seu);
- ferramentas: só as que o plugin conhece (`node`, `python`, `uv`, `git`, `gh`, `gitleaks`), pelo comando de uma **tabela fixa do script** para o gerenciador
  detectado; o `instalar` do arquivo é só uma sugestão em texto; ferramenta desconhecida ou que pede `sudo` é passo seu;
- servidor MCP: **de comando local (`stdio`) nunca roda a partir do arquivo**, só manda você ler o campo `comando` no arquivo para decidir (se ele
  estiver `<omitido>`, o comando não ficou no mapa: tire-o da documentação do servidor; os argumentos você acrescenta
  pela documentação do servidor; o `restaurar` não os lê, e um mapa antigo ou gravado com o BETA que ainda os traz continua válido); remoto só se
  `https` limpo, com a URL gravada inteira (sem `<omitido>` no caminho) e sem variável nem cabeçalho a preencher;
- hooks: só o conjunto que o script conhece (`sala-animada`); o campo `refazer` do arquivo é informativo e nunca decide;
- ferramentas opcionais e tarefas agendadas: sempre **passo seu**, no fim do plano (o plugin nunca as instala nem cria tarefa); a ferramenta com o
  `instalar` da tabela fixa do script, nunca o do arquivo; a tarefa só pelo `id` validado e pelo `horario` revalidado (a descrição você lê no arquivo). Para saber se a
  ferramenta opcional falta, o `restaurar` (também o `--so-plano`, antes do "sim") roda as sondas da tabela das que o arquivo cita: `ffmpeg -version`,
  `yt-dlp --version` e o `python` com o código fixo que só imprime a versão do `faster-whisper`; o `markitdown` só pelo teste do disco;
- listas declaradas: só viram frases em `passos_da_pessoa` ("reconecte estes conectores", "instale estes plugins pelo /plugin", "recrie estes grupos"),
  com os nomes revalidados; lista com um item fora do padrão é `recusada` inteira. Nada delas vira comando.

A validação **confere a FORMA, não a confiança**: um arquivo adulterado pode apontar para `evil/repo`, que tem a forma certa. Por isso o plano mostra a
`origem` de cada catálogo, plugin e servidor remoto para você conferir, e a saída do script não repete frase do arquivo (só nomes validados e frases fixas).

Os comandos usam `--` antes dos valores, para que nada vire opção. Plugin registrado como desabilitado leva **dois** comandos no mesmo passo (`claude plugin install -- <id> && claude plugin disable -- <id>`, sem shell: o script roda um depois do outro), ambos à vista no `comando` do plano, no hash do plano e no relato do passo. O plano executado é o que foi mostrado: o `--plano=<plano_hash>` amarra o "sim" ao
arquivo e à máquina daquele momento; se algo mudou, o script recusa e pede para mostrar de novo. Texto do arquivo que aparece na saída é curto, sem
caractere de controle e sem cara de segredo. **Só acrescentar** vale para plugin, catálogo e servidor MCP; os hooks da sala animada são a exceção: o
instalador regrava o `settings.json` (com cópia ao lado) e o plano avisa antes.

## A varredura antes de gravar

O script varre o próprio texto que vai gravar: o analisador do Vigia, padrões de chave e de token, URLs com senha, textos longos com cara de
chave e caminho absoluto de máquina que tenha sobrado; se o `gitleaks` existe, passa por ele também (se ele existe e falha, o resultado diz `falhou`). O
caminho de máquina é procurado **em qualquer posição** do texto, não só no começo; um comando que é só um caminho dentro da sede vira `${SEDE}/...` e, dentro da sua pasta de usuário, `~/...` (fora delas, `<omitido>`). **Achou algo: não grava nada** e diz só o **nome do campo**, nunca o valor. Corrija na
fonte (use uma variável de ambiente) e registre de novo.

## Formato (exemplo fictício completo)

```yaml
versao: 1
registrado_em:
  maquina: escritorio-01
  data: "2026-11-14"
  claude_code: "2.1.0"
catalogos:
  - nome: catalogo-oficial
    tipo: github
    origem: empresa-exemplo/catalogo-oficial
  - nome: sede-local
    tipo: pasta_da_sede
    origem: "."
plugins:
  - id: ferramenta-a@catalogo-oficial
    versao: "1.4.0"
    habilitado: true
  - id: intoca@sede-local
    versao: "1.2.0"
    habilitado: true
servidores_mcp:
  - nome: base-de-conhecimento
    tipo: stdio
    comando: servidor-exemplo
    argumentos_omitidos: 4
    variaveis: ["CHAVE_DE_EXEMPLO"]
    precisa_ajuste: true
  - nome: servico-remoto
    tipo: http
    url: "https://mcp.exemplo.invalid/mcp"
    cabecalhos: []
    variaveis: []
    precisa_ajuste: false
hooks:
  - nome: sala-animada
    eventos: ["SessionStart", "Stop"]
    refazer: "instalar-sala animada com hooks"
    como: "o `hooks-install` da sala animada, pelo passo `animada` do instalar-sala.mjs"
  - nome: outros
    eventos: ["PostToolUse"]
    refazer: null
    como: "o instalador do programa que os criou (o plugin não sabe refazê-los)"
permissoes:
  modo: default
  allow: 12
  ask: 4
  deny: 9
ferramentas:
  - nome: node
    versao_minima: "20"
    instalar: "winget install OpenJS.NodeJS.LTS"
  - nome: git
    versao_minima: "2"
    instalar: "winget install Git.Git"
  - nome: ffmpeg
    versao_minima: "6"
    instalar: "winget install Gyan.FFmpeg"
    versao: "7.1.1"
tarefas_agendadas:
  - id: conferir-precos
    descricao: "Confere a lista de preços toda segunda e avisa a pessoa."
    horario: "0 9 * * 1"
    precisa_ajuste: false
conectores: ["gmail", "google-drive"]
grupos_da_barra_lateral: ["Sede", "Projeto Exemplo"]
passos_da_pessoa:
  - "Entrar na conta do Claude (login)."
  - "Reconectar os conectores do claude.ai."
```

`refazer` é a chave que o `restaurar` entende (hoje, só `instalar-sala animada com hooks`). `refazer: null` quer dizer que o plugin não sabe
refazer aquele conjunto: o passo é da pessoa. A versão de um plugin é informativa: o Claude instala o que o catálogo oferece e o script avisa se
for outra.

## Roteiro: máquina nova (ou máquina que se perdeu)

1. Instale o Claude Code e entre na conta (login). Isso é seu: o plugin nunca digita senha nem código.
2. Clone a sede do seu repositório privado (o `ambiente.yaml` está nela) e abra o Claude Code dentro da pasta da sede. Cada repositório listado
   no manifesto (`sede.yaml`) também se clona à mão: não há sincronização automática.
3. Instale o plugin `intoca` (o catálogo da sede é uma pasta dela; se ainda não estiver registrado, o `/intoca:comecar` explica) e rode
   `/intoca:ambiente restaurar`.
4. Leia o plano que o Claude mostrar, ferramentas, catálogos, plugins, hooks e servidores MCP, nesta ordem, e diga "sim" se estiver certo.
5. O plugin refaz o que dá e **para** onde precisa de você. Faça o que sobrou, com o Claude explicando cada passo:
   - reconectar os conectores do claude.ai (a lista em `conectores`, se você a declarou), instalar pelo `/plugin` os plugins da conta e recriar os grupos da barra lateral;
   - copiar cada `.env.example` para `.env` e preencher os valores (só você abre o `.env`);
   - recriar as tarefas agendadas pelo `id`, pela `descricao` e, se você o declarou, pelo `horario` do mapa (formato cron do app, sem o fuso; confira-o, o plugin não sabe se é o da tarefa). O texto da tarefa não está nele: vem do projeto que a tarefa cita ou da sua memória;
   - instalar as ferramentas opcionais que faltam (o plano diz como);
   - aprovar a confiança de cada pasta na primeira abertura;
   - autorizar de novo, em `/mcp`, os servidores remotos que pedem login.
6. Abra uma sessão nova (os plugins carregam nela) e rode `/intoca:ambiente restaurar --so-plano` para conferir: a resposta certa é "nada a
   fazer" (ou só as diferenças que você aceita).
7. Opcional, e só seu: o `markitdown` (leitura de documentos com menos token). O `restaurar` **nunca o instala**: se o mapa diz que ele existia e a
   máquina não o tem, o plano mostra o passo; o `registrar` só anota que ele existe, nunca o caminho. Instale pelo roteiro de `docs/leitura-de-documentos.md` (ambiente isolado, versão fixada) e aponte a variável `INTOCA_MARKITDOWN`
   para o executável. Sem ele, os chats leem os documentos como antes.

## Mantendo em dia

Rode `/intoca:ambiente registrar` depois de instalar ou remover plugin, catálogo, servidor MCP ou hook. O comando mostra o que mudou; com o
"sim" grava, e o commit na sede (rotina de sempre) leva o arquivo ao Git. Sem mudança, nada é gravado.

## Onde o script lê

A pasta do Claude é a de `CLAUDE_CONFIG_DIR` (a variável do próprio Claude Code); sem ela, a pasta `.claude` do usuário (a pasta do usuário
pode ser trocada por `INTOCA_HOME`). O script **só lê** essa pasta e só grava o `ambiente.yaml` (ou o arquivo de `--saida`, usado em testes). `--saida` e `--arquivo` só aceitam um arquivo chamado `ambiente.yaml`, dentro da sede ou de uma pasta temporária **depois de resolver os links**: o que vale é a raiz de ONDE o caminho foi escrito, e um caminho escrito fora das duas (forma curta 8.3 do Windows, `subst`, sede por link) só passa se não tiver nenhum link ou junção; outro nome, link que aponte para fora e destino já existente que não seja um `ambiente.yaml` são recusados (`caminho-nao-permitido`).
Para achar a sede ele usa o `--sede`, depois a pasta atual, depois a variável `INTOCA_SEDE` e o ponteiro `~/.intoca/sede`.
