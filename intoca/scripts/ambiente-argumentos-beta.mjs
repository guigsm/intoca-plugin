// /intoca:ambiente: mascaragem de argumentos de servidor MCP. FUNCIONALIDADE BETA, NÃO TOTALMENTE TESTADA, DESLIGADA POR PADRÃO.
//
// Este módulo só é carregado quando a pessoa pede, numa execução, `node ambiente.mjs registrar --argumentos-beta`. Sem a opção, o `registrar` grava
// nenhum argumento (só o número deles) e este arquivo nem é importado. O código abaixo é a mascaragem que existia no `ambiente.mjs` até a 1.3.1,
// movida para cá SEM MUDAR A LÓGICA (só a troca de lugar e o `import` do que ela usa do script). Os limites conhecidos estão em
// `docs/ambiente-argumentos-beta.md`; a varredura do `registrar` (padrões de chave e `gitleaks`) continua como rede.
import { MARCA_DEFINIR, ehObjeto, portatilizar, urlSegura, caminhoDeMaquina, gitSshOk } from './ambiente.mjs';

const NOME_SENSIVEL = /(?:key|token|secret|passw|passwd|senha|chave|segredo|auth|bearer|credencia|credential|cookie|webhook|signature|connection-?string|sessionid|(?:^|[^A-Za-z])(?:pass|pwd)(?:$|[^A-Za-z]))/i;
// PLG-37: formas coladas em minúsculas e comuns de `pat`, `dsn`, `sas` e `jwt` (`--mypat`, `--githubpat`, `--dsnurl`). É uma LISTA: nome colado fora dela (`--zzpat`) NÃO é pego. Não casa `patch`, `passo`, `design`, `compat`.
const PALAVRAS_COLADAS = /(?:^|[^A-Za-z])(?:(?:my|your|our|the|db|gh|git|github|gitlab|az|azure|sentry|app|user|admin|storage|slack|discord|teams|stripe|aws)(?:pat|dsn|sas|jwt)|(?:pat|dsn|sas|jwt)(?:value|val|str|string|url|uri|var|env))(?:$|[^A-Za-z])/i;
// PLG-37: nomes sensíveis por PALAVRA INTEIRA (separada por hífen, ponto, sublinhado, dígito ou fronteira de maiúscula: `--pat`, `--db-dsn`, `--webhookUrl`), para não pegar `--patch`, `--passo`, `--design`.
const PALAVRAS_SENSIVEIS = /(?:^|[^A-Za-z])(?:pat|dsn|sas|jwt|connection-?string|webhook|signature|sig|bearer|api-?key|private|credential|cert|session|cookie|otp|pin|salt)(?:$|[^A-Za-z])/i;
const nomeSensivel = (nome) => NOME_SENSIVEL.test(nome) || PALAVRAS_COLADAS.test(nome) || PALAVRAS_SENSIVEIS.test(nome.replace(/([a-z])([A-Z])/g, '$1-$2'));
const OPCOES_DE_ENV = new Set(['-e', '--env']);
const OPCOES_DE_CABECALHO = new Set(['-H', '--header']);
// Bandeiras conhecidas que NÃO levam valor (lista pequena e fixa; `--no-*` também é bandeira). Qualquer outra opção pode levar um valor.
const BANDEIRAS_SEM_VALOR = new Set(['-y', '-v', '-V', '-q', '-h', '--yes', '--verbose', '--quiet', '--silent', '--debug', '--help', '--version', '--stdio', '--no-install']);
// PLG-38: as letras das bandeiras curtas (`-y`, `-v`...): um argumento só com elas (`-vv`, `-yv`) é um agrupamento de bandeiras sem valor.
const LETRAS_DE_BANDEIRA = new Set([...BANDEIRAS_SEM_VALOR].filter((b) => /^-[^-]$/.test(b)).map((b) => b[1]));
// Opções conhecidas cujo valor não é segredo (lista pequena e fixa). O valor delas ainda passa pelos filtros de estrutura (caminho, atribuição, JSON, URL).
const OPCOES_SEGURAS = new Set(['--transport', '--nome', '--name', '--port', '--porta', '--mode', '--modo', '--type', '--tipo', '--log-level', '--directory', '--dir', '--cwd']);

// `-p` é a opção curta de senha mais comum (`mysql -p`, `-p senha`): estrita por nome, sem adivinhar nada.
const OPCOES_ESTRITAS_CURTAS = new Set(['-p']);
// Nomes COMPLETOS de uma opção com um traço só (`-password abc`): lista fixa. Qualquer outro `-xyz...` é lido como a opção curta `-x` com o valor colado (`-pSEGREDO`).
const NOMES_LONGOS_DE_UM_TRACO = new Set(['-password', '-passwd', '-pass', '-pwd', '-token', '-secret', '-key', '-apikey', '-api-key', '-senha', '-chave']);

// PLG-39: o NOME de uma atribuição `nome=valor` só é mostrado quando tem cara de nome, por estrutura: no máximo NOME_MAX caracteres, só os do formato `formato`, e DEPOIS do primeiro `=` há algo que não é
// só `=` (um valor que termina em `=` ou `==` depois de letras e dígitos é base64 com preenchimento: o argumento INTEIRO é segredo, não um nome). Devolve o nome, ou null (o chamador esconde tudo).
// PLG-40: o que vem depois do primeiro `=` é APARADO antes de olhar (só os caracteres invisíveis das pontas, os que não são letra, número, pontuação nem símbolo; ver `INVISIVEL`): `QWx==` seguido de espaço ou de
// quebra de linha também é base64 com preenchimento. Falso positivo aceito e dito no texto: nome com mais de NOME_MAX caracteres, `NOME=` com o valor vazio e `NOME=` seguido SÓ de caracteres invisíveis (o valor aparado fica vazio) também somem por inteiro. Teste linear (indexOf e laços, sem regex com varredura).
const NOME_MAX = 32;
// PLG-40 (seguimento): o que conta como "invisível" é decidido por ESTRUTURA, e não por uma lista que cresce: um caractere (um ponto de código, com a flag `u`) que NÃO é letra, número, pontuação nem símbolo (`\p{L}`, `\p{N}`, `\p{P}`, `\p{S}`).
// Cai aí o resto do Unicode: separadores e espaço em branco (Z), controle (Cc), formato (Cf: largura zero, U+00AD, marcas de direção, tags), marcas de combinação e seletores de variação (Mn, Mc, Me), uso privado (Co), sem designação (Cn) e não-caracteres
// (U+FFFF). A exceção posta à mão são os cinco que desenham nada mas são letra ou símbolo: U+2800 (braille vazio), U+3164, U+115F, U+1160 e U+FFA0 (preenchimentos do hangul). `=` é símbolo (Sm): nunca é aparado.
const INVISIVEL = /[^\p{L}\p{N}\p{P}\p{S}]|[\u2800\u3164\u115F\u1160\uFFA0]/u;
// Tira das duas pontas os caracteres invisíveis, de PONTO DE CÓDIGO em ponto de código (o caractere de tag e outros ficam fora do plano básico: dois códigos UTF-16). Laço linear: uma regex `^x+|x+$` seria quadrática numa sequência longa.
function aparar(t) {
  let a = 0;
  let b = t.length;
  while (a < b) {
    const c = String.fromCodePoint(t.codePointAt(a));
    if (!INVISIVEL.test(c)) break;
    a += c.length;
  }
  while (b > a) {
    let i = b - 1;
    const baixo = t.charCodeAt(i);
    if (baixo >= 0xDC00 && baixo <= 0xDFFF && i > a) { const alto = t.charCodeAt(i - 1); if (alto >= 0xD800 && alto <= 0xDBFF) i -= 1; }
    if (!INVISIVEL.test(t.slice(i, b))) break;
    b = i;
  }
  return t.slice(a, b);
}
const soInvisivel = (t) => aparar(t) === ''; // vazia, só espaço em branco, só invisível (largura zero, controle, formato, separador...)
// PLG-42: caractere que CARREGA DADOS sem aparecer na tela. Um argumento (solto, valor de opção ou a própria opção) que contenha QUALQUER ponto de código destas categorias vira `<definir>` por INTEIRO, com ou sem estado ligado
// (na dúvida, esconde): formato (Cf: largura zero, U+00AD, marcas de direção, junção, caracteres de tag U+E0020 a U+E007F), uso privado (Co), sem designação (Cn, inclusive os não-caracteres), substitutos soltos (Cs), os seletores de
// variação (`\p{Variation_Selector}`: U+180B a U+180D, U+180F, U+FE00 a U+FE0F e U+E0100 a U+E01EF, que são marcas Mn mas carregam dados) e controle (Cc: U+0000 a U+001F e U+007F a U+009F), exceto os que já contam como espaço em branco (tabulação, quebra de linha, U+000B, U+000C, retorno de carro).
// Vale para o argumento feito só disso e para o que tem isso COLADO a uma palavra (`abc` + caracteres de tag): nada do que sobra é copiado. FALSO POSITIVO ACEITO e dito no texto: o emoji com junção (U+200D), o texto de direita para a
// esquerda com marca de direção (U+200E, U+200F), a junção sem largura de escritas indianas e persas (U+200C, U+200D) e qualquer outro caractere de formato somem com o argumento. FICAM: letra, número, pontuação, símbolo e as marcas de
// combinação comuns (Mn como o acento decomposto, U+0300 a U+036F). LIMITE dito: marcas Mn, Mc e Me que não são seletores de variação (acentos de outras escritas, U+20D0 a U+20FF...) não são ocultas (saem copiadas, coladas a uma palavra: U+034F, U+17B4, U+17B5, os acentos de outras escritas, e as letras e o símbolo que desenham nada: U+2800, U+3164, U+115F, U+1160, U+FFA0). Uma expressão `u` de uma classe só: sem repetição.
// DITO: (1) o Cn (sem designação) depende da versão do Unicode do Node (no 24.21, o Unicode 17.0): um caractere criado depois some num Node mais velho e fica num mais novo; (2) caminho, URL e JSON com um destes caracteres também somem por inteiro (a regra vem antes de qualquer limpeza);
// (3) FORA dos argumentos (em `servidorMcp`, no `ambiente.mjs`, desde a 1.4.0): o nome do servidor e os nomes de variáveis e de cabeçalhos são copiados sem filtro; a `url` do tipo http passa por `urlDoServidor` (lista de permissão no caminho; host e porta inteiros) e o `comando` por `comandoDoMapa`, nos dois modos: está dito no texto (doc e skill).
const OCULTO_NO_ARGUMENTO = /[\p{Cf}\p{Co}\p{Cn}\p{Cs}\p{Variation_Selector}\u{0}-\u{8}\u{E}-\u{1F}\u{7F}-\u{9F}]/u;
const carregaDados = (t) => OCULTO_NO_ARGUMENTO.test(t);
function nomeDaAtribuicao(v, formato) {
  const i = v.indexOf('=');
  if (i < 1 || i > NOME_MAX) return null;
  const nome = v.slice(0, i);
  if (!formato.test(nome)) return null;
  if (/^=*$/.test(aparar(v.slice(i + 1)))) return null;
  return nome;
}
// Valor de uma variável de ambiente (`NOME=valor`): só o NOME fica. O nome solto (`-e NOME`) também vira `<definir>`: por estrutura é um nome, mas um valor posto ali por engano sairia em claro
// (decisão do proprietário: na dúvida, esconde). Valor de cabeçalho (`Nome: valor`): só o nome do cabeçalho fica.
function soONomeDaVariavel(v, marca) {
  const nome = nomeDaAtribuicao(v, /^[A-Za-z_][A-Za-z0-9_]*$/);
  marca.ajuste = true;
  return nome !== null ? `${nome}=${MARCA_DEFINIR}` : MARCA_DEFINIR;
}
function soONomeDoCabecalho(v, marca) {
  marca.ajuste = true;
  const m = v.match(/^([A-Za-z][A-Za-z0-9-]*)\s*:/);
  return m ? `${m[1]}: ${MARCA_DEFINIR}` : MARCA_DEFINIR;
}

// JSON dentro de um argumento: ficam só as chaves e a forma; todo valor (texto, número, booleano, nulo) vira `<definir>`.
const soAsChaves = (x) => {
  if (Array.isArray(x)) return x.map(soAsChaves);
  if (ehObjeto(x)) return Object.fromEntries(Object.keys(x).map((k) => [k, soAsChaves(x[k])]));
  return MARCA_DEFINIR;
};
const RECURSO_PORTATIL = /^(?:\$\{SEDE\}|~)(?:\/|$)/;
// PLG-40: o `@` solto. Os `@` PARECIDOS (U+FF20 `＠` e U+FE6B `﹫`: os dois únicos que a normalização NFKC leva a `@`, conferido por um laço pelo Unicode inteiro) são trocados por `@` SÓ para decidir; o texto que
// sai continua sendo o original (ou `<definir>`). Um argumento solto com `@` parecido some por inteiro: nunca é nome de pacote nem SSH do Git.
const ARROBAS_PARECIDAS = /[＠﹫]/g;
const comArrobaNormal = (v) => v.replace(ARROBAS_PARECIDAS, '@');
const NOME_DE_PACOTE = /^[A-Za-z0-9][\w.-]*$/;
const ESCOPO_E_NOME = /^@[A-Za-z0-9][\w.-]*\/[\w.-]+$/;
// PLG-40 (seguimento): rótulo de versão SEM texto livre e SEM quantificador aninhado ambíguo. Cada peça é uma regex curta e sem ambiguidade (um separador fixo entre as repetições, ou nenhuma repetição aninhada); o sufixo é
// cortado por `split('.')` e olhado segmento a segmento; o comprimento total é limitado antes de qualquer teste (VERSAO_MAX).
const ROTULO_DE_TAG = /^(?:latest|next|beta|alpha|canary|stable|rc)(?:[.-]?[0-9]{1,4})?$/;
const NUCLEO_NUMERICO = /^[\^~]?v?[0-9]{1,6}(?:\.[0-9]{1,6}){0,2}$/; // de 1 a 3 números de ATÉ 6 dígitos (PLG-42: eram 10); QUATRO números com ponto (`10.0.0.1`, `1.2.3.4`) têm cara de endereço IP e não são versão
const SEGMENTO_DE_PRE = /^(?:[0-9]{1,8}|(?:alpha|beta|rc|pre|dev|canary|next|nightly|snapshot)[0-9]{0,4})$/; // um segmento do sufixo: só dígitos (ATÉ 8: uma data `20240101`), ou palavra de pré-lançamento conhecida com número opcional colado de ATÉ 4 dígitos (PLG-42: eram 10)
const SO_DIGITOS = /^[0-9]+$/;
const DIGEST = /^(?:sha1:[0-9A-Fa-f]{40}|sha256:[0-9A-Fa-f]{64}|sha384:[0-9A-Fa-f]{96}|sha512:[0-9A-Fa-f]{128})$/; // comprimentos EXATOS: um hexadecimal curto pode ser segredo
const VERSAO_MAX = 135; // o maior rótulo possível é o digest `sha512:` (7 + 128)
// O que vem depois do `@` é um RÓTULO DE VERSÃO (e não um host nem um segredo), por ESTRUTURA: (a) tag conhecida (`latest`, `next`, `beta`, `alpha`, `canary`, `stable`, `rc`) com número opcional de até 4 dígitos (`rc1`, `rc.2`, `beta-3`);
// (b) número de 1 a 3 partes com `^`, `~` e `v` opcionais (`1`, `1.2`, `1.2.3`, `^1.2.3`, `v1.2`), seguido de nada ou de `-`/`+` e até 4 segmentos separados por `.`, cada um SÓ de dígitos ou de uma palavra de pré-lançamento
// conhecida (`alpha`, `beta`, `rc`, `pre`, `dev`, `canary`, `next`, `nightly`, `snapshot`) com número opcional colado (`1.2.3-beta.1`, `1.2.3-rc.2`, `1.2.3+20240101`); PLG-42: os números têm TETO (até 6 dígitos em cada parte do núcleo, até 8 num segmento só de dígitos do sufixo, até 4 colados a uma palavra: `rc1234`), e um sufixo de três segmentos ou mais só de dígitos (`10.0.0.1`) não é rótulo.
// LIMITE dito: um segredo SÓ DE DÍGITOS que caiba nesses tetos e esteja na posição da versão sai (é o mesmo limite de `ZQXWV9@1.2`); (c) `sha1:`, `sha256:`, `sha384:` ou `sha512:` com os 40, 64, 96 ou 128 hexadecimais
// exatos. Qualquer outra coisa depois do `-` ou do `+` (`1.2.3-ZQXWV9`, `v1-ghp_...`) NÃO é rótulo e o argumento some. Um host (`h.io`, `srv:22`, `srv:/app`, `github.com/org/repo`) nunca é.
function ehRotuloDeVersao(r) {
  if (r.length === 0 || r.length > VERSAO_MAX) return false;
  if (DIGEST.test(r) || ROTULO_DE_TAG.test(r)) return true;
  const k = r.search(/[-+]/);
  const nucleo = k === -1 ? r : r.slice(0, k);
  if (!NUCLEO_NUMERICO.test(nucleo)) return false;
  if (k === -1) return true;
  const segmentos = r.slice(k + 1).split('.');
  if (segmentos.length > 4 || !segmentos.every((s) => SEGMENTO_DE_PRE.test(s))) return false;
  // PLG-42: um sufixo de TRÊS segmentos ou mais, todos só de dígitos (`10.0.0.1`, `1.2.3.4`: o IPv4 depois do `-` ou do `+`), não é rótulo de versão: tem cara de endereço, e é um jeito de passar números livres pelo sufixo.
  return !(segmentos.length >= 3 && segmentos.every((s) => SO_DIGITOS.test(s)));
}
// Pacote COM versão: `nome@rótulo` (`mcp-remote@latest`, `firecrawl-mcp@1.2.3`) ou `@escopo/nome@rótulo`. O texto antes do `@` tem forma de nome de pacote (sem `/` antes do `@`, sem `:`).
// LIMITES conhecidos: `ZQXWV9@1.2` (segredo no lugar do nome e versão no lugar certo) e `pkg@sha256:` com 64 hexadecimais que é segredo de fato têm a mesma forma de um pacote com versão e SAEM. Sem rótulo de versão depois do `@`, tudo some (na dúvida, esconde):
// `usuario@host`, `deploy@srv:/app`, `user@host:22` e e-mail (`a@b.com`) somem, assim como `ZQXWV9@h.io`, `token@github.com/org/repo` e `@escopo/nome@ZQXWV9`; também somem `pkg@1.2.3-ZQXWV9`, `pkg@1.2.3+ZQXWV9`, `pkg@v1-ghp_...`, `@escopo/pacote@dev`, `@escopo/pacote@nightly`, `@escopo/pacote@lts` e `@escopo/pacote@1.x` (falso positivo aceito). PLG-42: também somem, falso positivo aceito e dito no texto, `@escopo/pacote@experimental`, `@escopo/pacote@1.2.3-canary.5a8d6c5` (segmento com hexadecimal de commit) e `pkg@1.2.3+build.5` (`build` não é palavra de pré-lançamento conhecida), e o número maior que os tetos (`pkg@20240101`, `pkg@1234567890.1234567890.1234567890`). `registro/img@sha256:...` e `img:tag@sha256:...` (com `/` ou `:` antes do `@`) também somem (falso positivo aceito).
function pacoteComVersao(v) {
  const j = v.indexOf('@', 1);
  if (j === -1) return false;
  const nome = v.slice(0, j);
  const versao = v.slice(j + 1);
  if (versao.includes('@')) return false;
  return (NOME_DE_PACOTE.test(nome) || ESCOPO_E_NOME.test(nome)) && ehRotuloDeVersao(versao);
}
// `@escopo/nome` ou `@escopo/nome@versão` (a versão precisa ser rótulo de versão): "claramente o nome de um recurso".
const pacoteComEscopo = (v) => v.startsWith('@') && (ESCOPO_E_NOME.test(v) || (pacoteComVersao(v) && ESCOPO_E_NOME.test(v.slice(0, v.indexOf('@', 1)))));

// Um valor solto (argumento sem opção na frente, ou o valor de uma opção). Devolve { texto, claro }: `claro` é "é claramente o nome de um recurso" (caminho
// portátil, pacote com escopo, URL limpa). Por estrutura, nesta ordem: caminho de máquina; JSON (só as chaves); URL (sem usuário, senha, parâmetros e âncora; esquema
// que não é http(s) some); `nome=valor` (só o nome); `Nome: valor` (só o nome); qualquer outro `=` (tudo some).
function tratarValor(v, sede, casa, marca) {
  const definir = { texto: MARCA_DEFINIR, claro: false };
  if (v === MARCA_DEFINIR) return definir;
  const vn = comArrobaNormal(v); // PLG-40: só para DECIDIR as regras do `@`; o que sai é `v` ou `<definir>`
  const p = portatilizar(v, sede, casa);
  if (p.valor !== v) { if (p.ajuste) marca.ajuste = true; return { texto: p.valor, claro: p.valor !== MARCA_DEFINIR }; }
  if (/^\s*[[{]/.test(v)) {
    marca.ajuste = true;
    try { return { texto: JSON.stringify(soAsChaves(JSON.parse(v))), claro: false }; } catch { return definir; }
  }
  if (v.startsWith('//')) { // PLG-38: URL sem esquema (`//usuario:S@host/db`, também com `＠` de largura total): a mesma limpeza das URLs com esquema; o que não é URL válida some por inteiro
    const u = vn.includes('@') ? null : urlSegura(`https:${v}`);
    if (!u) { marca.ajuste = true; return definir; }
    const limpa = u.url.replace(/^https:/, '');
    // PLG-39: sem ponto no host (`//SEGREDO`, `//s3cr3t`) não dá para saber se é host ou segredo: some por inteiro (na dúvida, esconde). Só segue o que tem cara de host: com ponto (`//h.io/x`) ou `localhost`.
    const host = limpa.slice(2).split(/[/?#:]/, 1)[0];
    if (!host.includes('.') && host !== 'localhost') { marca.ajuste = true; return definir; }
    if (u.ajuste) { marca.ajuste = true; return { texto: limpa, claro: false }; }
    // PLG-39: nada foi removido: o argumento volta COMO VEIO (a normalização da URL, que põe o host em minúsculas, não pode alterar o texto em silêncio: `//Host.IO/x` não vira `//host.io/x`).
    // Só é "claramente um recurso" quando a forma limpa é idêntica ao original.
    return { texto: v, claro: limpa === v };
  }
  if (/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(v)) {
    const u = urlSegura(v);
    if (!u) { marca.ajuste = true; return definir; }
    if (u.ajuste) marca.ajuste = true;
    return { texto: u.url, claro: !u.ajuste };
  }
  const nomeAtrib = nomeDaAtribuicao(v, /^[A-Za-z_][A-Za-z0-9_.-]*$/);
  if (nomeAtrib !== null) { marca.ajuste = true; return { texto: `${nomeAtrib}=${MARCA_DEFINIR}`, claro: false }; }
  if (/^[A-Za-z_][A-Za-z0-9_.-]*=/.test(v)) { marca.ajuste = true; return definir; } // PLG-39: tem forma de atribuição, mas o "nome" é comprido ou o valor é vazio/só `=` (base64 com preenchimento): tudo some
  const cabecalho = v.match(/^([A-Za-z][A-Za-z0-9-]*):\s+\S/);
  if (cabecalho) { marca.ajuste = true; return { texto: `${cabecalho[1]}: ${MARCA_DEFINIR}`, claro: false }; }
  const comDoisPontos = v.match(/^([A-Za-z][\w.-]*):./);
  if (comDoisPontos && nomeSensivel(comDoisPontos[1])) { marca.ajuste = true; return { texto: `${comDoisPontos[1]}:${MARCA_DEFINIR}`, claro: false }; } // `token:valor` solto, com chave sensível
  const doisPontos = v.indexOf(':'); // PLG-39: teste linear (antes era `/:.*[@＠]/s`, quadrático)
  if (doisPontos !== -1 && vn.slice(doisPontos + 1).includes('@')) { marca.ajuste = true; return definir; } // PLG-38: `usuario:S@host` sem esquema (também com `＠`): um `@` depois de `:` é usuário e senha, tudo some
  // PLG-39 e PLG-40: o `@` solto (sem `:` depois dele). O texto antes do `@` pode ser o segredo (`token@github.com/org/repo`, `S@host`). Com um `@` PARECIDO (`＠`, `﹫`) some por inteiro. Com `@` e texto antes, some, salvo
  // `git@host:caminho` (SSH do Git) e o PACOTE COM VERSÃO (`mcp-remote@latest`, `firecrawl-mcp@1.2.3`, `img@sha256:...`, `@escopo/nome@1.2.3`: nome de pacote antes do `@` e rótulo de versão depois; ver `pacoteComVersao`).
  // `usuario@host` e e-mail (domínio com ponto) somem (na dúvida, esconde). `@nome` e `@escopo/nome` (um `@` só, no começo) seguem como palavra solta; um segundo `@` (`@a/b@S`) só passa se for pacote com escopo e versão.
  if (v !== vn) { marca.ajuste = true; return definir; }
  if (v.includes('@') && !(v.startsWith('@') && v.indexOf('@', 1) === -1) && !pacoteComVersao(v) && !gitSshOk(v)) { marca.ajuste = true; return definir; }
  if (/\s/.test(v) || v.includes('=')) { marca.ajuste = true; return definir; } // palavra solta com espaço (inclusive uma linha de comando inteira) ou com `=` que sobrou: tudo some
  return { texto: v, claro: RECURSO_PORTATIL.test(v) || pacoteComEscopo(v) };
}

// Argumentos de servidor MCP (o `command` entra como uma lista de um item). O que o código GARANTE, por estrutura (não por heurística), em qualquer forma da opção
// (`-e NOME=v`, `-eNOME=v`, `-e=NOME=v`, `--env NOME=v`, `--env=NOME=v`; o mesmo para `-H`/`--header`, inclusive colado como `-HNome:v`), e também DEPOIS de um `--`
// (o `--` de um servidor MCP não encerra as opções dele):
//  - é opção todo argumento que começa com `-` (qualquer caractere depois: letra, dígito, `_`, letra não ASCII) ou com `/` (estilo Windows: `/password abc`, `/p:abc`),
//    desde que não seja um caminho de máquina (esse é portatilizado);
//  - depois de `-e`/`--env` só o nome da variável fica (e o nome solto, `-e NOME`, vira `<definir>`); depois de `-H`/`--header` só o nome do cabeçalho;
//  - de qualquer `nome=valor` (maiúsculo, minúsculo ou misto) só o nome fica; JSON só com as chaves; URL sem usuário, senha, parâmetros e âncora; `Nome: valor` só o nome;
//    `chave:valor` solto com chave sensível (`token:x`, `password:x`) só a chave;
//  - o valor de uma opção com nome sensível (`--api-key`, `--token=`, `/password`, `-p`, `-password`) vira `<definir>`;
//
// O desenho é uma MÁQUINA DE ESTADOS, não uma lista de formatos. Cada argumento é uma opção (começa com `-` ou `/`), um `--` ou uma palavra. O estado é "a opção anterior espera um valor"
// (opção sensível, de ambiente, de cabeçalho, segura ou desconhecida; só a bandeira conhecida sem valor, `--no-*` e a opção com valor colado não ligam o estado; `--x=` com `=` vazio liga):
//  - com o estado ligado, o argumento seguinte É o valor, mesmo que pareça opção (`--token --abc`, `-p -abc`, `--foo --bar`), e vira `<definir>`, salvo opção segura conhecida (`--transport`,
//    `--nome`, `--port`...) com valor que não pareça opção, ou valor claramente de recurso (caminho portátil, pacote com escopo, URL limpa): na dúvida, esconde;
//  - EXCEÇÃO, só estes casos: opção sensível (`--token`, `--api-key`, `-p`, `-password`, `/password`), de ambiente (`-e`, `--env`), de cabeçalho (`-H`, `--header`) e a forma `--x=valor`.
//    Continuam sendo opção, com o nome visível, e ligam o estado de novo (`--headless --api-key x`, `--port --token x`);
//  - depois de consumir um argumento com cara de opção como valor, o seguinte também é lido pelo estado (fica escondido), nunca copiado solto;
//  - (PLG-37) com o estado ligado, o `--` e o argumento que não é texto (número, nulo, objeto) também são o VALOR: viram `<definir>` e o estado CONTINUA ligado para o seguinte
//    (`--api-key -- X`, `--token 5 X`). Sem estado ligado, o `--` passa e o não-texto vira `<definir>` sem ligar nada;
//  - (PLG-37) o nome é sensível pelas palavras `key`, `token`, `secret`, `pass`, `senha`, `chave`, `auth`, `cookie`... (dentro do nome) e, por PALAVRA INTEIRA (hífen, ponto, sublinhado, dígito ou fronteira de
//    maiúscula), `pat`, `dsn`, `sas`, `jwt`, `connection-string`, `webhook`, `signature`, `sig`, `bearer`, `api-key`, `private`, `credential`, `cert`, `session`, `cookie`, `otp`, `pin`, `salt`; `--patch`,
//    `--passo` e `--design` não casam. Também por lista: formas coladas em minúsculas e comuns (`--mywebhook`, `--webhookurl`, `--slackwebhook`, `--mypat`, `--githubpat`, `--dsnurl`...). LIMITE: nome colado
//    em minúsculas FORA dessa lista (`--zzpat`, `--xdsn`) NÃO é reconhecido como sensível;
//  - (PLG-37) o NOME de uma opção longa só tem letra (inclusive não ASCII), dígito, `_`, `.` e `-`. Qualquer outro caractere no nome (`--token:ABC`, `--password:x`, `--user:S@host`, `--https://u:p@h/db`) é valor colado: o argumento
//    INTEIRO vira `<definir>` (nome e valor), e o estado fica ligado para o seguinte. `--nome=ok` e `--url=https://h/p` seguem como antes;
//  - (PLG-38) um argumento de UM traço só com mais de uma letra: (a) agrupamento só de bandeiras conhecidas sem valor (`-vv`, `-vvv`, `-yv`) é bandeira e não liga nada; (b) nome inteiro em minúsculas feito SÓ de palavras
//    sensíveis conhecidas, sem letra sobrando (`-accesskey S`, `-apitoken S`, `-passphrase S`, `-accesskey=S`) é nome de opção longa: o nome fica visível, o valor colado e o argumento seguinte viram `<definir>`; (c) qualquer outro (`-vp S`, `-Xmx2g`, `-pSEGREDO`,
//    `-accessKey S`, `-pmysecret=x`, `-ksecretabc=1`) é ambíguo (valor colado à opção curta OU nome longo): sai `-x<definir>` (só as duas primeiras letras ficam; o valor colado some, inclusive o base64 com `=` ou `==` no fim: `-kQWx==` sai `-k<definir>`; só `-Dnome=valor`, com nome de até 32 caracteres e valor depois do `=`, mostra o nome) e o argumento seguinte também é escondido,
//    salvo quando o valor já veio colado (`=` ou `:` no meio com algo depois); terminar em `=` ou `:` (`-vp=`, `-accessKey:`) deixa o valor para o argumento seguinte, que é escondido.
//    Falso positivo aceito: `-Xmx2g` esconde também o argumento depois dele;
//  - (PLG-38) com o estado ligado, a string VAZIA também é o VALOR (`<definir>`) e o estado continua ligado (`--api-key "" S`); sem estado ela fica como está;
//  - (PLG-39) o NOME de um `nome=valor` só aparece quando tem cara de nome: até 32 caracteres, só `[A-Za-z_][A-Za-z0-9_.-]*` e DEPOIS do primeiro `=` há algo que não é só `=`. Valor que termina em `=` ou `==` depois de letras e dígitos
//    (base64 com preenchimento, `QWxh...ZQ==`) some por INTEIRO, nome e valor: solto, valor de opção, `-kQWx==`, `-e QWx==`; PLG-40: o valor depois do primeiro `=` é APARADO antes de olhar, então `QWx==` seguido de espaço, tabulação ou quebra de linha também some (a PLG-39 dizia "em qualquer forma" e não valia para isso). Falso positivo aceito: nome com mais de 32 caracteres e `NOME=` com valor vazio também somem inteiros. LIMITE conhecido (PLG-40): um segredo no lugar do NOME (`S=1`, `-kS=1`, `--foo=S=1`) sai como nome (`S=<definir>`): por estrutura tem cara de nome, e o código não usa lista de nomes;
//  - (PLG-39) com o estado ligado, a string só de espaço em branco (espaço, tabulação, quebra de linha, espaço de largura total) também é o VALOR, como a vazia; PLG-40: o mesmo vale para a string SEM NENHUM caractere de letra, número, pontuação ou símbolo (`INVISIVEL`: espaço e separadores, controle, formato, marcas de combinação, seletores de variação, uso privado, sem designação, não-caracteres; mais U+2800, U+3164, U+115F, U+1160 e U+FFA0). Sem estado ligado: a vazia (`""`) fica como está; a só de espaço em branco vira `<definir>` (é palavra solta com espaço, e some); o argumento que contém QUALQUER caractere que carrega dados sem aparecer (formato Cf, uso privado Co, sem designação Cn, substituto solto Cs, controle Cc que não é espaço em branco, seletor de variação, caractere de tag; ver `OCULTO_NO_ARGUMENTO`) vira `<definir>` por INTEIRO, só, ou colado a uma palavra (`abc` + caracteres de tag), com ou sem estado ligado (PLG-42: a 1.2.7 dizia que a invisível sozinha ficava como está; era falso: esses caracteres carregam dados, e o argumento saía copiado). Falso positivo aceito: o emoji com junção (U+200D) e o texto de direita para a esquerda com marca de direção (U+200E, U+200F) somem também;
//  - (PLG-39 e PLG-40) argumento solto com um `@` PARECIDO (`＠` U+FF20, `﹫` U+FE6B) some; com `@` e texto antes (`token@host/caminho`, `S@host`, `usuario@host`, `deploy@srv:/app`, e-mail) some, salvo `git@host:caminho`, o pacote com escopo (`@escopo/nome`) e o PACOTE COM VERSÃO (`mcp-remote@latest`, `firecrawl-mcp@1.2.3`, `img@sha256:...`, `@escopo/nome@1.2.3`: nome de pacote antes do `@` e rótulo de versão, sem texto livre, depois; ver `ehRotuloDeVersao`; LIMITES: `ZQXWV9@1.2` e `sha256:` com 64 hexadecimais que é segredo saem). `//host.io/x` sem `@` e com ponto no host volta COMO VEIO (a limpeza não pode mudar
//    o texto em silêncio); sem ponto no host (`//SEGREDO`, `//s3cr3t`) some inteiro; depois de uma opção que espera valor só passa a URL limpa e idêntica (limite: um segredo com ponto que começa com `//` não é reconhecido);
//  - (PLG-38) argumento solto que começa com `//` (URL sem esquema) recebe a limpeza das URLs com esquema e, se tem `@` ou `＠` (largura total), some por inteiro; `usuario:S@host` sem esquema (um `@`/`＠` depois de `:`) também some inteiro;
//  - PERDA ACEITA (na dúvida, esconde): uma opção comum ou bandeira logo depois de uma opção que espera valor é lida como o valor dela e perde o nome (`--foo --bar` sai `--foo <definir>`);
//  - cada argumento de entrada dá exatamente um argumento de saída, na mesma posição: nada é removido, só trocado por `<definir>`;
//  - argumento solto com espaço (inclusive o `command` com a linha de comando inteira) vira `<definir>`;
//  - caminho de máquina em qualquer posição é portatilizado quando é só um caminho e vira `<definir>` inteiro nos demais.
// O que NÃO garante, e é copiado: palavra solta que não segue uma opção que espera valor, sem espaço, sem `=` e sem chave sensível (`servidor admin senha123`, `user:pass`, `X-Api:y`); palavra
// solta depois de bandeira conhecida (`-y`, `--stdio`, `--no-*`) ou depois do `--` sem opção; o valor de uma opção segura conhecida (`--port x`, `--nome x`, `--directory x`), por ser da lista de
// opções seguras; o argumento logo depois de QUALQUER opção que espera valor, quando ele mesmo é opção sensível, de ambiente ou de cabeçalho, ou `--x=valor` (`--api-key --token-ABC123`, `--foo --token-ABC123`: ele é lido como nova opção e o NOME dela sai visível; o valor colado de `--x=valor` some, mas um
// segredo posto no próprio nome sai: LIMITE do desenho, conhecido e documentado; é o preço de manter o nome das opções); nome de opção sensível que não está na lista (a lista é de palavras, não de todas as formas possíveis); lista com vírgula sem `=` nem `:`; um trecho de caminho de URL só some quando tem 24 caracteres ou mais, com letra e número (`https://h/hooks/abc123` passa).
// Só a varredura heurística pode pegar esses casos; por isso o `registrar` mostra o que vai ser gravado e a pessoa confere o diff antes do commit.

// PLG-38: nome de opção de um traço feito SÓ de palavras sensíveis conhecidas (`-accesskey`, `-apitoken`, `-secretkey`, `-privatekey`...), sem letra sobrando: o nome pode ser mostrado.
const NOME_CONHECIDO_DE_UM_TRACO = /^-(?:access|api|auth|client|private|secret|session|bearer|refresh|token|key|pass(?:word|wd|phrase)?|pwd|credentials?|cert|pat|dsn|jwt|cookie|signature|webhook|senha|chave|segredo)(?:[-_.]?(?:access|api|auth|client|private|secret|session|bearer|refresh|token|key|pass(?:word|wd|phrase)?|pwd|credentials?|cert|pat|dsn|jwt|cookie|signature|webhook|senha|chave|segredo))*$/;

// Lê um argumento como opção. Devolve null (não é opção), { escondido: true } (parece opção, mas não dá para separar nome e valor) ou { opcao, sep, valor } (`valor` indefinido: sem valor colado).
function lerOpcao(arg) {
  if (arg.startsWith('--')) {
    const m = arg.match(/^(--[^=\s]+)(?:=([\s\S]*))?$/);
    // PLG-37: o NOME de uma opção longa só tem letra (inclusive não ASCII: `--ação`), dígito, `_`, `.` e `-`. Qualquer outro caractere (`:`, `/`, `@`...) é valor colado no nome
    // (`--token:ABC`, `--user:S@h`, `--https://u:p@h/db`): o argumento INTEIRO é escondido (`<definir>`), nome e valor.
    return m && /^--[\p{L}\p{N}_.-]+$/u.test(m[1]) ? { opcao: m[1], sep: '=', valor: m[2] } : { escondido: true };
  }
  if (arg.startsWith('-')) {
    const nomeDoArg = arg.split('=')[0];
    const nomeCompleto = nomeDoArg.toLowerCase();
    const temIgual = arg.includes('=');
    if (NOMES_LONGOS_DE_UM_TRACO.has(nomeCompleto)) { // `-password abc`, `-token=abc`: o nome inteiro, sem valor colado
      return { opcao: arg.slice(0, nomeCompleto.length), sep: temIgual ? '=' : '', valor: temIgual ? arg.slice(nomeCompleto.length + 1) : undefined };
    }
    const c = Array.from(arg);
    if (c.length < 2 || /\s/.test(c[1])) return null;
    const opcao = c[0] + c[1];
    const resto = c.slice(2).join('');
    if (resto === '') return { opcao, sep: '', valor: undefined };
    // PLG-38: agrupamento de bandeiras conhecidas sem valor (`-vv`, `-vvv`, `-yv`): todas as letras são bandeira; não liga o estado.
    if (c.slice(1).every((x) => LETRAS_DE_BANDEIRA.has(x))) return { opcao: arg, sep: '', valor: undefined, repetida: true };
    // PLG-38: um traço só com mais de uma letra cujo nome INTEIRO (antes do `=`) é só letra minúscula e só palavras sensíveis conhecidas, sem sobra (`-accesskey S`, `-apitoken=S`, `-secret-key`): é o NOME
    // de uma opção longa. O nome fica visível; o valor (colado depois do `=` ou o argumento seguinte) some. Com qualquer letra a mais (`-pmysecret`, `-ksecretabc`) o nome pode ser segredo colado: não é mostrado.
    if (/^-[a-z][a-z_.-]+$/.test(nomeDoArg) && NOME_CONHECIDO_DE_UM_TRACO.test(nomeDoArg)) {
      return { opcao: nomeDoArg, sep: temIgual ? '=' : '', valor: temIgual ? arg.slice(nomeDoArg.length + 1) : undefined };
    }
    const sep = resto.startsWith('=') ? '=' : '';
    // PLG-38: qualquer outro `-xyz...` (`-pSEGREDO`, `-Xmx2g`, `-vp`, `-accessKey`) é ambíguo (valor colado à opção curta, ou nome longo de um traço). Ele inteiro vira valor colado (`-x<definir>`) E a opção
    // espera o argumento seguinte, que também fica escondido (na dúvida, esconde; o falso positivo, como `-Xmx2g` e o argumento depois dele, é aceito). Só NÃO espera quando o valor já veio colado: tem `=` ou `:`
    // no meio e algo depois dele. Terminar em `=` ou `:` (`-vp=`, `-accessKey:`, base64 com preenchimento `-kQWx==`) deixa o valor para o argumento seguinte. O que vem depois da segunda letra é valor colado e some
    // (`-x<definir>`); a exceção é `-xnome=valor` (`-Dfoo=bar`: o nome, de até 32 caracteres, fica visível e o valor some); com valor vazio ou só `=` depois do primeiro `=` o argumento some inteiro. Com palavra sensível no nome (`-ksecretabc=1`) o nome também some.
    return { opcao, sep, valor: resto.slice(sep.length), espera: !/[=:]/.test(arg) || /[=:]$/.test(arg), ocultar: temIgual && nomeSensivel(nomeDoArg) };
  }
  if (arg.startsWith('/') && !caminhoDeMaquina(arg)) {
    const m = arg.match(/^(\/[^/\s:=]+)(?:([:=])([\s\S]*))?$/);
    if (m) return { opcao: m[1], sep: m[2] ?? '', valor: m[3] };
  }
  return null;
}

export function argumentosDoMcp(args, sede, casa, marca) {
  const saida = [];
  let pendente = null; // o estado: a opção anterior (ou null), quando o próximo argumento é o valor dela
  const OCULTO = { env: false, cabecalho: false, sensivel: false, seguro: false, estrita: false }; // depois de um argumento com cara de opção usado como valor: o seguinte ainda é lido pelo estado
  // PLG-42: depois de um argumento com cara de opção que carrega caractere oculto (não dá para separar nome e valor, nem saber que opção era): o seguinte some por INTEIRO, como depois de opção sensível (e o estado continua se ele
  // também for opção sensível, de ambiente ou de cabeçalho). Nunca o OCULTO, que copia o que parece claro (`https://h.io/S`, `~/S`, `@escopo/nome`) e filtra o resto.
  const ESTRITO = { env: false, cabecalho: false, sensivel: true, seguro: false, estrita: true };
  const opcaoDe = (nome) => {
    const env = OPCOES_DE_ENV.has(nome);
    const cabecalho = OPCOES_DE_CABECALHO.has(nome);
    const sensivel = nomeSensivel(nome) || OPCOES_ESTRITAS_CURTAS.has(nome);
    return { env, cabecalho, sensivel, seguro: OPCOES_SEGURAS.has(nome), estrita: env || cabecalho || sensivel };
  };
  // Com o estado ligado, só isto ainda é opção (e liga o estado de novo, com o nome visível): sensível, de ambiente ou de cabeçalho, e a forma `--x=valor`. Qualquer outra vira o valor.
  const continuaComoOpcao = (o) => !o.escondido && (opcaoDe(o.opcao).estrita || (o.sep !== '' && o.valor !== undefined && o.valor !== ''));
  const valorDe = (o, valor) => {
    if (o.env) return soONomeDaVariavel(valor, marca);
    if (o.cabecalho) return soONomeDoCabecalho(valor, marca);
    if (o.sensivel) { marca.ajuste = true; return MARCA_DEFINIR; }
    const t = tratarValor(valor, sede, casa, marca);
    if (t.texto !== valor || t.claro || (o.seguro && !/^[-/]/.test(valor))) return t.texto; // valor com cara de opção (`-x`, `/x`) nunca passa só por a opção ser segura
    marca.ajuste = true; // na dúvida, esconde
    return MARCA_DEFINIR;
  };
  for (const arg of args) {
    // Argumento que não é texto (número, nulo, objeto): sempre `<definir>`. Com o estado ligado ele é o VALOR da opção e o estado continua ligado para o seguinte (`--token 5 SEGREDO`).
    // (Opção segura conhecida: o valor dela é um só; o segundo argumento já é lido como OCULTO, que não copia texto solto.)
    if (typeof arg !== 'string') { marca.ajuste = true; saida.push(MARCA_DEFINIR); if (pendente?.seguro) pendente = OCULTO; continue; }
    // O `--` não encerra as opções: o que vem depois é lido do mesmo jeito. Com o estado ligado ele é o VALOR da opção (`--api-key -- SEGREDO`): vira `<definir>` e o estado continua ligado.
    if (arg === '--') {
      if (pendente) { marca.ajuste = true; saida.push(MARCA_DEFINIR); if (pendente.seguro) pendente = OCULTO; continue; }
      saida.push(arg); continue;
    }
    // PLG-42: o argumento (solto, valor de opção ou a própria opção) com qualquer caractere que carrega dados sem aparecer (`carregaDados`) vira `<definir>` por INTEIRO, com ou sem estado ligado. Feito SÓ de invisíveis e com o estado
    // ligado, ele é o valor da opção como a string vazia (o estado continua ligado, salvo a opção segura, que passa a ler o seguinte como OCULTO). Com letra junto (`abc` + caracteres de tag) é um valor comum: o estado acaba, como numa
    // palavra. Se parece opção (`-` ou `/` no começo), em qualquer posição do caractere oculto (colado ao nome, no meio, no fim), o seguinte some por inteiro (ESTRITO): pode ser o valor dela, e a opção real é desconhecida.
    if (carregaDados(arg)) {
      marca.ajuste = true;
      saida.push(MARCA_DEFINIR);
      if (pendente && soInvisivel(arg)) { if (pendente.seguro) pendente = OCULTO; } else pendente = /^[-/]/.test(arg) ? ESTRITO : null;
      continue;
    }
    const o = lerOpcao(arg);
    if (!o) { // palavra: é o valor da opção anterior, se houver; senão passa pelos filtros de estrutura
      // PLG-38: com o estado ligado, a string VAZIA é o valor (vira `<definir>`) e o estado continua ligado para o seguinte (como o `--` e o não-texto); sem estado ela fica como está.
      // PLG-39: o mesmo vale para a string só de espaço em branco (espaço, tabulação, quebra de linha, espaço de largura total): `--api-key " " S`.
      // PLG-40: e para a string sem nenhum caractere de letra, número, pontuação ou símbolo (`INVISIVEL`: largura zero, controle, formato, marca, uso privado, separador...); a invisível que carrega dados já foi escondida antes (`carregaDados`).
      if (pendente && soInvisivel(arg)) { marca.ajuste = true; saida.push(MARCA_DEFINIR); if (pendente.seguro) pendente = OCULTO; continue; }
      saida.push(pendente ? valorDe(pendente, arg) : tratarValor(arg, sede, casa, marca).texto);
      pendente = null;
      continue;
    }
    if (pendente && !continuaComoOpcao(o)) { // estado ligado: o argumento seguinte É o valor, mesmo que pareça opção (na dúvida, esconde)
      saida.push(valorDe(pendente, arg));
      pendente = OCULTO; // o que vem depois também é lido pelo estado: nunca sai solto, em claro
      continue;
    }
    if (o.escondido) { marca.ajuste = true; saida.push(MARCA_DEFINIR); pendente = OCULTO; continue; }
    const info = opcaoDe(o.opcao);
    if (o.valor === undefined || o.valor === '') { // sem valor colado (ou `--x=` com `=` vazio): o valor, se houver, é o argumento seguinte
      saida.push(arg);
      const bandeira = o.valor === undefined && (o.repetida === true || BANDEIRAS_SEM_VALOR.has(o.opcao) || o.opcao.startsWith('--no-'));
      pendente = bandeira ? null : info;
      continue;
    }
    if (o.ocultar) marca.ajuste = true;
    saida.push(`${o.opcao}${o.sep}${o.ocultar ? MARCA_DEFINIR : valorDe(info, o.valor)}`);
    pendente = o.espera ? info : null; // PLG-38: `-xyz` ambíguo (valor colado OU nome longo de um traço): o argumento seguinte também é lido como valor
  }
  return saida;
}
