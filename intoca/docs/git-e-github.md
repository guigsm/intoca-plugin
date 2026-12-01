# Git e GitHub, em linguagem de empresa

Texto de apoio do `/intoca:comecar`. Explica; os únicos comandos são os de instalar o Git (que o Claude roda com a sua autorização, ou que você
digita, se preferir) e os da seção fechada no fim.
**O plugin ainda não faz o envio ao GitHub**, nem a conferência automática de segredos antes de um envio. O Claude instala programas com a sua autorização, mas nunca cria
conta nem digita senha ou código por você.

## O que são

- **Git** é o livro de registro do escritório: guarda cada versão de cada arquivo e permite voltar atrás.
- **Repositório** é uma pasta que tem esse livro de registro dentro dela. Cada projeto é um repositório; a
  sede também é um (só das regras e da governança).
- **GitHub** é um arquivo central na internet, como um cofre de documentos do escritório. Serve de cópia de
  segurança e para trabalhar em dois computadores. Precisa de uma conta sua.
- **Commit** é "fechar uma página do livro": uma foto das mudanças, com uma frase dizendo o que mudou.

## Por que usar o Git

Você não precisa dele para começar, mas ele traz seis ganhos, todos em linguagem de escritório:

- **Voltar atrás.** O Git guarda cada versão de cada arquivo. Errou, ou o Claude mudou o que não devia: dá para ver o que mudou e
  recuperar uma versão anterior, como o "histórico de versões" de um documento, mas para a pasta inteira. Só voltam as versões que
  foram registradas; o histórico começa quando alguém passa a registrar.
- **Cópia de segurança e dois computadores.** Com uma conta no GitHub (o cofre online), a sede e os projetos podem ter uma cópia fora do
  computador e ser retomados em outra máquina. O plugin ainda não faz esse envio: ele fica com você e com o app.
- **Cada tarefa na sua mesa.** O app dá a cada tarefa entregue à IA uma cópia da pasta só para ela, para duas tarefas no mesmo projeto não
  se atropelarem. Isso só existe quando a pasta do projeto tem histórico (é um repositório, como definido acima).
- **Conferência de segredos antes do envio.** Com o histórico, dá para conferir senhas e chaves antes de qualquer cópia sair do
  computador. O plugin ainda não faz essa conferência automática; hoje vale a regra de o `.env` ficar fora do Git.
- **Trabalho com outra pessoa.** Quem você convidar vê o mesmo histórico e as mesmas regras.
- **Passagem entre chats.** O que ficou registrado (fila, ordens, relatórios) é o que um chat novo lê para continuar de onde o outro parou.

## Sem Git: o que funciona e o que não

**Funciona:** a sede inteira (cargos, ordens de serviço, fila, relatórios, rigor das permissões e a InToca Sala), os projetos como
pastas comuns e o `.env` fora do que se compartilha. **Não funciona**, e a lista é esta:

1. **Voltar atrás por versão.** Sobra a lixeira do sistema e as cópias que você mesmo fizer.
2. **Cópia de segurança pelo GitHub e dois computadores.** A cópia fica por sua conta (a nuvem de arquivos do seu computador, por exemplo).
3. **Executor em cópia isolada.** Cada tarefa trabalha na própria pasta do projeto; dois pedidos ao mesmo tempo no mesmo projeto podem
   sobrescrever um ao outro. Por isso, sem Git, dê um pedido de cada vez a cada projeto.
4. **A sala animada** (a versão do painel com escritório desenhado, opcional), que precisa do Git para ser baixada. A InToca Sala clássica funciona sem ele.
5. **A conferência de segredos antes do envio**, que só existe quando há envio.

Nada disso impede começar hoje, e o que você fez continua onde está se instalar o Git depois.

## Instalar o Git: o Claude faz com a sua autorização

O `/intoca:comecar` confere sozinho se o Git está no computador e **não pergunta se você o tem**. Se ele já está, o Claude segue. Se falta, o
Claude diz para que serve, pergunta "Posso instalar agora?" e, **com o seu "sim"**, roda o instalador do seu sistema e confere de novo. Sem o
"sim", nada é instalado e o InToca funciona sem ele, com as limitações acima. **O Claude instala programas com a sua autorização; conta e senha
são só suas.** Você também pode pedir ao Claude, a qualquer hora: "confira o Git e instale se faltar".

O comando que ele usa, por sistema (se preferir, digite você mesmo):

- **Windows:** no PowerShell, `winget install Git.Git`. O Windows pode abrir uma janela pedindo permissão: quem clica é você.
- **macOS:** com o Homebrew, `brew install git`; sem ele, `xcode-select --install` (abre uma janela do sistema; você confirma lá).
- **Linux:** o gerenciador da distribuição (no Debian e no Ubuntu, `sudo apt install -y git`). Comando com `sudo` pede a senha de administrador: o
  Claude não a digita; ele mostra o comando e você o roda no seu terminal.
- **Qualquer sistema, sem gerenciador:** baixe o instalador em `https://git-scm.com`.

Depois de instalar, feche e abra o Claude Code (ou o terminal) e rode `/intoca:comecar` de novo: a conversa que estava aberta não enxerga o que
foi instalado depois que ela abriu, e a nova reconhece o Git. O mesmo vale para o Node, que o InToca também precisa (versão 20 ou mais nova) e
que o Claude instala do mesmo jeito, com o seu "sim": no Windows, `winget install OpenJS.NodeJS.LTS`; no macOS, `brew install node`; no Linux,
`sudo apt install -y nodejs npm`, ou o instalador de `https://nodejs.org`.

**Conta no GitHub** (só se quiser o cofre online): crie em `https://github.com/signup`; é gratuita. Guarde o e-mail de recuperação, ative
a verificação em duas etapas (um segundo código, no celular, ao entrar) e deixe os repositórios privados. A senha e o código são só seus. O plugin ainda não
usa a conta: ele não faz o envio ao GitHub.

## O que vai e o que não vai

Vai: o regimento, o mapa, a fila, as ordens de serviço, os relatórios, as decisões e os modelos; e, em cada
projeto, o que é do próprio projeto. Não vai: senhas, chaves, arquivos `.env` e certificados; pastas de
dependências baixadas (`node_modules`); registros de erro e arquivos temporários. A sede já traz um
`.gitignore` que barra isso. Se um arquivo sensível entrar num envio, ele fica no histórico para sempre,
mesmo que seja apagado depois; por isso a conferência de segredos vem antes de qualquer envio.

## Privado por padrão

Todo repositório da sede é criado **privado**: só você e quem você convidar o enxerga. Tornar público é uma
decisão sua, por escrito, e é "produção" (algo que sai para o mundo).

## Limites de tamanho

O GitHub recusa arquivo com mais de 100 MB e se queixa de repositório com mais de 1 GB. Vídeos, bancos de
dados grandes e pastas de imagens pesadas não pertencem ao livro de registro: ficam em outro lugar (a nuvem de
arquivos do seu computador, por exemplo) e o projeto só anota onde estão.

## Dois computadores

Com o GitHub como cofre, o segundo computador baixa a sede e os projetos e trabalha na mesma situação do
primeiro. Os arquivos fora do Git (o que o `.gitignore` barra) não acompanham: são levados à mão ou por outro
meio. O ponteiro da sede (`.intoca/sede` na sua pasta pessoal) é de cada computador; no segundo, o
`/intoca:comecar` o cria.

## Se você perder a conta

A conta e a senha do GitHub são suas; o plugin não as guarda. Perdeu o acesso: use a recuperação do próprio
site, com o seu e-mail. Ative a verificação em duas etapas e guarde os códigos de recuperação fora do computador.
Enquanto isso, a sede continua funcionando por inteiro no seu computador: o GitHub é cópia, não o único lugar.

## Se você trocar o login do Claude

A sede é uma pasta de arquivos sua; ela não depende do login do Claude. Ao entrar com outra conta, instale o
plugin de novo e rode `/intoca:comecar`: ele acha a sede pelo ponteiro (ou pede a pasta) e mostra o estado, sem
criar nada em cima do que já existe. O histórico das conversas fica na conta antiga; o que importa, o estado do
trabalho, está nos arquivos.

## Retomar o cargo

O que se recupera de um chat que acabou não é a conversa, é o **cargo**. Um chat novo, com o título do cargo,
lê a carta, a fila e a última passagem e assume o cargo de onde o anterior parou. Para o gerente de um projeto,
isso é abrir um chat novo na pasta do projeto, com o título `Gerente · <projeto>`, e colar a primeira mensagem
que o `/intoca:comecar` deixou em `diretoria/os/`.

## Por perfil

**Nunca usei Git.** Você não precisa aprender nada agora. Pense no Git como o "histórico de versões" de um
documento do Word, mas para uma pasta inteira. O plugin vai conduzir cada passo, mostrando antes o que vai
fazer e pedindo o seu "sim". O que você precisa decidir é só isto: quer uma cópia na internet (GitHub) ou
prefere ficar só no computador? Os dois jeitos funcionam.

**Uso às vezes.** Você já fecha versões e envia para um repositório de vez em quando. O plugin segue as mesmas
regras: sede e projetos são repositórios separados; a sede só guarda governança; produto de cada projeto vive
no repositório do projeto; tudo privado por padrão.

**Desenvolvedor.** A sede é um meta-repositório de governança com `.gitignore` em lista de permissão (ignora
tudo e libera regimento, mapa, manifesto, `diretoria/` e `.claude/`); cada projeto é um repositório próprio,
ignorado pela sede. O manifesto (`sede.yaml`) é a camada local e pode ter caminhos da sua máquina, por isso
fica fora do que se compartilha com terceiros. Segredos fora do Git; nenhum `--no-verify`.

<!-- fechado-ate-varredura-de-segredos -->
## Passos do primeiro envio (o plugin ainda não os faz)

Esta seção está **fechada**: o texto existe só como referência; o plugin não faz a conferência de segredos, não
oferece nem executa estes passos, e nenhum chat deve conduzi-los. A ordem seria: instalar o
Git e o GitHub CLI; `git init` na pasta; rodar a varredura de segredos; `git add` e `git commit` do que passou;
`gh auth login` (feito pela própria pessoa, no navegador); `gh repo create` com a opção de repositório privado; e
`git push`. A conta, a senha e o código de verificação são sempre digitados pela pessoa.

Regras de perguntar do envio (desde a 1.8.1 o porteiro não decide nenhum `git push`; sem decisão dele, o app pode
perguntar ou aprovar sozinho, conforme o modo e as suas regras): para ter certeza da pergunta, ponha
`Bash(git push*)` e `PowerShell(git push*)` na lista `ask` das suas configurações. Os modelos de permissão do plugin
(o arquivo que o `/intoca:rigor` grava nas pastas da sede) já trazem as duas, no arquivo gravado a partir da 1.12.0; numa
pasta que já tinha o arquivo, o `/intoca:rigor` as mostra como faltando, e você as acrescenta.
<!-- /fechado-ate-varredura-de-segredos -->
