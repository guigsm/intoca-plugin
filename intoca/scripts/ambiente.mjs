#!/usr/bin/env node
// O mapa do ambiente do Claude (PLG-34). Node, sem dependência.
//
// Uso:  node ambiente.mjs registrar [--confirmado] [--sede=<pasta>] [--saida=<arquivo>] [--maquina=<apelido>] [--argumentos-beta]
//                                  [--conectores=a,b] [--plugins-da-conta=a,b] [--grupos=A,B] [--horarios=<id>=<cron>;<id>=<cron>]
//       node ambiente.mjs restaurar [--so-plano] [--confirmado --plano=<plano_hash>] [--sede=<pasta>] [--arquivo=<ambiente.yaml>]
// Saída: um JSON no stdout. Código 0 sem erros, 1 com erros.
// `--saida` e `--arquivo` só aceitam um arquivo chamado `ambiente.yaml`, dentro da sede ou de uma pasta temporária (sem `..`, e depois de resolver os links); são para teste e prova.
//
// registrar  LÊ a pasta do Claude (plugins, catálogos, configurações), as ferramentas do sistema e grava só o
//            `<sede>/diretoria/ambiente.yaml`: o mínimo para refazer o ambiente. Mostra o que mudou em relação ao arquivo
//            anterior e só grava com `--confirmado` (o "sim" da pessoa). Por padrão (ver `servidorMcp`): valores de `env` e de cabeçalho nunca
//            entram (só os nomes); NENHUM argumento de servidor MCP entra (só o número deles, em `argumentos_omitidos`); o `comando` só entra se for
//            nome simples de programa ou caminho portátil; a URL de servidor remoto fica sem usuário, senha e parâmetros, e do caminho só ficam os trechos
//            da lista de permissão `TRECHOS_DE_URL_PERMITIDOS` (o resto vira `<omitido>`); caminho de máquina nunca entra. Também entram, cada campo por lista de
//            permissão (menos a descrição das tarefas: texto livre com filtro heurístico, ver `descricaoPermitida`): as tarefas agendadas (id e descrição;
//            nunca o texto da tarefa), as ferramentas opcionais de uma tabela fixa (só se detectadas), as
//            listas que a pessoa declara por execução (`--conectores`, `--plugins-da-conta`, `--grupos`; sem a opção, fica a lista que já estava no mapa) e o
//            horário (cron, 5 campos) de cada tarefa, que a pessoa também declara por execução (`--horarios=<id>=<cron>;<id>=<cron>`; sem a opção, ficam os do mapa).
//            `--argumentos-beta` (BETA, não totalmente testada, pedida a cada
//            execução) grava os argumentos pela mascaragem do módulo `ambiente-argumentos-beta.mjs`, que só é importado com a opção e tem limites
//            conhecidos (ver `docs/ambiente-argumentos-beta.md`). A pessoa confere o diff antes do commit. Antes de gravar,
//            varre o próprio texto (o analisador do Vigia, padrões de chave e, se existir, o `gitleaks`); achado = recusa e diz só o
//            NOME do campo. O nome da máquina é um apelido neutro (`maquina-` mais 4 letras de um hash), nunca o hostname.
// restaurar  Lê o `ambiente.yaml`, compara com a máquina e monta o plano na ordem: ferramentas, catálogos, plugins, hooks, MCP, ferramentas
//            opcionais e tarefas agendadas (estas duas, e as listas declaradas, só como passos da pessoa: o plugin nunca instala, conecta nem cria; o passo da
//            tarefa traz o horário do arquivo, revalidado pelo mesmo padrão de 5 campos).
//            O arquivo mora no Git e é tratado como hostil: cada item passa por um padrão estrito e o que não passa vira passo
//            `recusada` (com o motivo), nunca comando. O que roda vem de tabelas fixas deste script (instalação das ferramentas,
//            hooks conhecidos) e de valores validados (plugin `nome@catálogo`, catálogo `dono/nome` ou pasta DENTRO da sede,
//            servidor MCP remoto https limpo); servidor MCP de comando local e qualquer `instalar` do arquivo só são mostrados.
//            Sem `--confirmado` só mostra o plano (`--so-plano` também) e devolve o `plano_hash`. Com `--confirmado --plano=<hash>`
//            executa os passos reprodutíveis (se o arquivo ou a máquina mudaram desde que o plano foi mostrado, recusa), relata a
//            saída de cada um e PARA no primeiro passo que depende da pessoa ou que falha; o que sobrou volta em `restante`.
//            Nunca escreve segredo, nunca digita senha, nunca contorna login ou confiança de pasta e só ACRESCENTA plugin,
//            catálogo e servidor MCP: o que já existe e difere do arquivo só é mostrado (`diferencas`). Os hooks da sala animada
//            são a exceção: o instalador regrava o `settings.json` (com cópia de segurança ao lado) e executa código do repositório
//            da sala animada que ele baixa; o plano diz isso e só roda com o "sim".
//
// A pasta do Claude é a de CLAUDE_CONFIG_DIR (a mesma variável do Claude Code); sem ela, `<pasta do usuário>/.claude`. A pasta do
// usuário é a de INTOCA_HOME (uso dos testes) ou a do sistema. Este script não grava em nenhuma delas.
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, rmSync, mkdtempSync, realpathSync, statSync, lstatSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { hostname, tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pastaDoUsuario, acharSede, sedeIndicada, markitdownDisponivel } from '../hooks/lib.mjs';
import { pareceSegredo } from '../hooks/consultor.mjs';
import { executar as executarSala } from './instalar-sala.mjs';

export const VERSAO_DO_FORMATO = 1;
const NOME_DO_ARQUIVO = 'ambiente.yaml';
export const ARQUIVO_NA_SEDE = join('diretoria', NOME_DO_ARQUIVO);
export const MARCA_DEFINIR = '<definir>'; // no lugar de um valor que a pessoa precisa dar (nunca um segredo copiado)
export const MARCA_OMITIDO = '<omitido>'; // no lugar de um texto que não entra no mapa por padrão (o `comando` que não é nome simples, um trecho de caminho de URL)
export const MODULO_BETA = './ambiente-argumentos-beta.mjs'; // a mascaragem de argumentos (BETA): só importada com `--argumentos-beta`
const MARCA_SEDE = '${SEDE}';
const ESCOPO_DO_USUARIO = 'user';
const LIMITE_DO_ARQUIVO = 262144;

class Recusa extends Error {
  constructor(codigo, mensagem, extra = {}) { super(mensagem); this.codigo = codigo; this.extra = extra; }
}

// ------------------------------------------------------------ processos (trocáveis nos testes)

// Acha um programa pelo NOME só nas pastas absolutas do PATH, nunca na pasta atual (no Windows o sistema procuraria nela antes do PATH: um `.exe` do mesmo nome
// solto na pasta de trabalho rodaria no lugar do programa de verdade). Lá só `.exe` e `.com`, que são o que o processo sem shell executa. Devolve o caminho ou null.
export function acharNoPath(nome, caminhos = process.env.PATH ?? '', plataforma = process.platform, cwd = process.cwd()) {
  const win = plataforma === 'win32';
  const exts = win ? (/\.[A-Za-z0-9]+$/.test(nome) ? [''] : ['.exe', '.com']) : [''];
  const aqui = norm(cwd);
  for (const dir of String(caminhos).split(win ? ';' : ':')) {
    if (!dir || !isAbsolute(dir) || norm(dir) === aqui) continue; // vazio, "." e relativos são a pasta atual
    for (const e of exts) {
      const candidato = join(dir, nome + e);
      try {
        const info = lstatSync(candidato); // lstat: os atalhos de aplicativo e os links do winget não são arquivo comum
        if (info.isFile() || info.isSymbolicLink()) return candidato;
      } catch { /* não está nesta pasta */ }
    }
  }
  return null;
}

function rodarPrograma(comando, args, { cwd, tempo = 120000 } = {}) {
  let programa = comando;
  if (process.platform === 'win32' && !/[\\/]/.test(comando)) {
    programa = acharNoPath(comando);
    if (!programa) return { status: null, stdout: '', stderr: '', erro: 'ENOENT' };
  }
  const r = spawnSync(programa, args, { cwd, encoding: 'utf8', timeout: tempo, windowsHide: true });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', erro: r.error ? (r.error.code ?? String(r.error.message)) : null };
}

// `markitdown`: () => verdadeiro ou falso (`markitdownDisponivel` da lib: a variável INTOCA_MARKITDOWN ou o PATH em todas as unidades; só olha o
// disco, não roda nada). Não é o teste do aviso do hook: no Windows o aviso só procura no PATH da unidade do sistema.
const DEPS_PADRAO = { rodar: rodarPrograma, claude: null, sede: null, pastaDoClaude: null, casa: null, plataforma: null, agora: null, maquina: null, instalarSala: executarSala, limiteDeFonte: null, markitdown: null };

const primeiraLinha = (t) => String(t ?? '').split(/\r?\n/).map((l) => l.trim()).find((l) => l !== '') ?? '';
export const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const lista = (v) => (Array.isArray(v) ? v : []);

// ------------------------------------------------------------ YAML mínimo (só o que este arquivo usa)
// Mapas por indentação de 2 espaços, listas com `- `, escalares (texto, número, true, false, null) e listas curtas de escalares na
// mesma linha (`["a", "b"]`, que é JSON). Comentário só em linha própria. Texto que não é simples sai entre aspas (JSON).

const SIMPLES = /^[A-Za-z_][A-Za-z0-9_./@~-]*$/;
const RESERVADAS = new Set(['true', 'false', 'null', 'yes', 'no', 'on', 'off', 'y', 'n']);

function escalar(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  const t = String(v);
  return SIMPLES.test(t) && !RESERVADAS.has(t.toLowerCase()) ? t : JSON.stringify(t);
}
const ehEscalar = (v) => v === null || v === undefined || typeof v !== 'object';

export function emitirYaml(valor, recuo = 0) {
  const sp = ' '.repeat(recuo);
  const saida = [];
  if (Array.isArray(valor)) {
    for (const item of valor) {
      if (ehEscalar(item)) { saida.push(`${sp}- ${escalar(item)}`); continue; }
      if (Array.isArray(item)) { saida.push(`${sp}- ${JSON.stringify(item)}`); continue; }
      const entradas = Object.entries(item);
      entradas.forEach(([k, v], i) => {
        const prefixo = i === 0 ? `${sp}- ` : `${sp}  `;
        saida.push(...linhaDeMapa(prefixo, k, v, recuo + 2));
      });
    }
    return saida;
  }
  for (const [k, v] of Object.entries(valor)) saida.push(...linhaDeMapa(sp, k, v, recuo));
  return saida;
}

function linhaDeMapa(prefixo, k, v, recuo) {
  if (ehEscalar(v)) return [`${prefixo}${k}: ${escalar(v)}`];
  if (Array.isArray(v)) {
    if (v.length === 0) return [`${prefixo}${k}: []`];
    if (v.every(ehEscalar)) {
      const curta = `[${v.map((x) => JSON.stringify(x)).join(', ')}]`;
      if (curta.length <= 90) return [`${prefixo}${k}: ${curta}`];
    }
    return [`${prefixo}${k}:`, ...emitirYaml(v, recuo + 2)];
  }
  if (Object.keys(v).length === 0) return [`${prefixo}${k}: {}`];
  return [`${prefixo}${k}:`, ...emitirYaml(v, recuo + 2)];
}

const CHAVES_PROIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);
const temChaveProibida = (v) => (Array.isArray(v) ? v.some(temChaveProibida) : (v !== null && typeof v === 'object' ? Object.keys(v).some((k) => CHAVES_PROIBIDAS.has(k) || temChaveProibida(v[k])) : false));

function valorEscalar(texto) {
  const t = texto.trim();
  if (t === '' || t === 'null' || t === '~') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  if (t.startsWith('"') || t.startsWith('[') || t.startsWith('{')) {
    let v;
    try { v = JSON.parse(t); } catch { throw new Recusa('yaml-invalido', 'o ambiente.yaml tem um valor ilegível'); }
    if (temChaveProibida(v)) throw new Recusa('yaml-invalido', 'o ambiente.yaml usa um nome de chave que não é permitido');
    return v;
  }
  return t;
}

export function lerYaml(texto) {
  const linhas = String(texto).replace(/^\uFEFF/, '').split(/\r?\n/)
    .map((l) => ({ recuo: l.length - l.trimStart().length, texto: l.trim() }))
    .filter((l) => l.texto !== '' && !l.texto.startsWith('#'));
  let i = 0;
  const chaveEValor = (t) => {
    const m = t.match(/^("(?:[^"\\]|\\.)*"|[^\s:][^:]*?):(?:\s+(.*))?$/);
    if (!m) throw new Recusa('yaml-invalido', 'o ambiente.yaml tem uma linha ilegível');
    return [m[1].startsWith('"') ? JSON.parse(m[1]) : m[1], m[2] ?? ''];
  };
  function bloco(recuo) {
    if (i >= linhas.length) return null;
    return linhas[i].texto.startsWith('- ') || linhas[i].texto === '-' ? listaEm(recuo) : mapaEm(recuo);
  }
  function mapaEm(recuo) {
    const m = {};
    while (i < linhas.length && linhas[i].recuo === recuo && !linhas[i].texto.startsWith('- ')) {
      const [k, resto] = chaveEValor(linhas[i].texto);
      if (CHAVES_PROIBIDAS.has(k)) throw new Recusa('yaml-invalido', 'o ambiente.yaml usa um nome de chave que não é permitido');
      i += 1;
      if (resto !== '') m[k] = valorEscalar(resto);
      else if (i < linhas.length && linhas[i].recuo > recuo) m[k] = bloco(linhas[i].recuo);
      else m[k] = null;
    }
    return m;
  }
  function listaEm(recuo) {
    const l = [];
    while (i < linhas.length && linhas[i].recuo === recuo && linhas[i].texto.startsWith('- ')) {
      const conteudo = linhas[i].texto.slice(2).trim();
      if (/^("(?:[^"\\]|\\.)*"|[^\s:"[{][^:]*?):(\s|$)/.test(conteudo)) {
        linhas[i] = { recuo: recuo + 2, texto: conteudo }; // o item é um mapa: o resto da linha vira a primeira chave
        l.push(mapaEm(recuo + 2));
      } else {
        l.push(valorEscalar(conteudo));
        i += 1;
      }
    }
    return l;
  }
  const raiz = bloco(linhas[0]?.recuo ?? 0);
  if (i < linhas.length) throw new Recusa('yaml-invalido', 'o ambiente.yaml tem uma linha fora do lugar');
  return raiz ?? {};
}

// ------------------------------------------------------------ caminhos: nunca de máquina

// Caminho de máquina em QUALQUER posição do texto, não só no começo: unidade de disco (letra, dois-pontos e barra; não casa "https://"), UNC, file://, raízes de
// Unix e de macOS, variáveis da pasta do usuário (%NOME%, $HOME...) e `~\`. A busca é sempre dentro do texto: `--mount=type=bind,source=...`,
// `FOO=/x/y`, JSON e listas com vírgula também são pegos.
const RAIZES = 'home|Users|Applications|Volumes|private|mnt|Library|nix|opt|usr|var|tmp|etc|root|srv|bin|sbin|lib|lib64|dev|proc|snap|run|media|System';
const CAMINHO_NO_TEXTO = new RegExp([
  '(?<![A-Za-z0-9])[A-Za-z]:[\\\\/]',
  '(?<![\\w\\\\])\\\\\\\\[\\w$]',
  'file:\\/\\/',
  `(?<![\\w.}~-])\\/(?:${RAIZES})\\/`,
  '%[A-Za-z_][A-Za-z0-9_]*%',
  '\\$\\{?(?:HOME|USERPROFILE|APPDATA|LOCALAPPDATA|HOMEPATH|HOMEDRIVE)\\b',
  '(?<!\\w)~\\\\',
].join('|'), 'i');
const INICIO_ABSOLUTO = new RegExp(`^(?:[A-Za-z]:[\\\\/]|\\\\\\\\|file:\\/\\/|\\/[^/\\s]+\\/[^/\\s]|\\/(?:${RAIZES})(?:\\/|$))`, 'i');
export const caminhoDeMaquina = (v) => typeof v === 'string' && (CAMINHO_NO_TEXTO.test(v) || INICIO_ABSOLUTO.test(v));
const norm = (p) => { const r = resolve(String(p)); return process.platform === 'win32' ? r.toLowerCase() : r; };
const dentro = (pai, alvo) => { const a = norm(alvo); const p = norm(pai); return a === p || a.startsWith(p.endsWith(sep) ? p : p + sep); };

// Caminho absoluto → `.` ou relativo à sede, `~/...` (pasta do usuário) ou null (caminho só desta máquina).
function emFormaPortatil(absoluto, sede, casa) {
  if (sede && dentro(sede, absoluto)) return relative(resolve(sede), resolve(absoluto)).split(sep).join('/') || '.';
  if (casa && dentro(casa, absoluto)) return `~/${relative(resolve(casa), resolve(absoluto)).split(sep).join('/')}`.replace(/\/$/, '');
  return null;
}

// Um valor que é SÓ um caminho: começa como caminho absoluto, não tem outro caminho dentro e não é lista, JSON nem `chave=valor`.
// (Raízes como /home ou /lib podem aparecer DENTRO de um caminho legítimo; só outra unidade, UNC, file:// ou variável torna o valor impuro.)
const OUTRO_CAMINHO = /(?<![A-Za-z0-9])[A-Za-z]:[\\/]|(?<![\w\\])\\\\[\w$]|file:\/\/|%[A-Za-z_][A-Za-z0-9_]*%|\$\{?(?:HOME|USERPROFILE|APPDATA|LOCALAPPDATA|HOMEPATH|HOMEDRIVE)\b/i;
const ehCaminhoPuro = (v) => INICIO_ABSOLUTO.test(v) && !/[{}",;=\u0000-\u001f]/.test(v) && !OUTRO_CAMINHO.test(v.slice(2));

// Um valor que pode ser caminho (argumento solto ou o que vem depois do `=` de uma opção): devolve { valor, ajuste }. Caminho de máquina
// NUNCA sai. Valor que é só um caminho dentro da sede ou da pasta do usuário vira `${SEDE}/...` ou `~/...`; qualquer outro valor que contenha
// um caminho de máquina em qualquer posição (JSON, lista, `a=b,c=<caminho>`) vira `<definir>` inteiro: não se tenta reescrever o texto.
const VARIAVEL_DA_CASA = /^(?:\$HOME|\$\{HOME\}|%USERPROFILE%|%HOMEPATH%)(?=[\\/]|$)/i;
export function portatilizar(valor, sede, casa) {
  const v = valor;
  const barras = (t) => t.replace(/\\/g, '/');
  const definir = { valor: MARCA_DEFINIR, ajuste: true };
  if (v === '~' || /^~[\\/]/.test(v)) {
    const resto = v.slice(2);
    return caminhoDeMaquina(resto) || /[{}",;=]/.test(resto) ? definir : { valor: barras(v).replace(/\/$/, '') || '~', ajuste: false };
  }
  if (VARIAVEL_DA_CASA.test(v)) {
    const resto = v.replace(VARIAVEL_DA_CASA, '');
    return caminhoDeMaquina(resto) || /[{}",;=]/.test(resto) ? definir : { valor: barras(`~${resto}`).replace(/\/$/, ''), ajuste: false };
  }
  if (!caminhoDeMaquina(v)) return { valor, ajuste: false };
  if (!ehCaminhoPuro(v)) return definir;
  let caminho = v;
  if (/^file:\/\//i.test(caminho)) {
    caminho = caminho.replace(/^file:\/\//i, '');
    if (/^\/[A-Za-z]:[\\/]/.test(caminho)) caminho = caminho.slice(1);
    if (!INICIO_ABSOLUTO.test(caminho) || /^file:/i.test(caminho)) return definir;
  }
  const p = emFormaPortatil(caminho, sede, casa);
  if (p === null) return definir;
  return { valor: p.startsWith('~') ? p : `${MARCA_SEDE}/${p === '.' ? '' : p}`.replace(/\/$/, ''), ajuste: false };
}

// A URL lida (http ou https), com `ajuste` se tinha usuário, senha, parâmetros ou âncora (que nunca saem). Devolve { u, ajuste } ou null.
function urlLida(bruto) {
  if (typeof bruto !== 'string' || bruto === '' || bruto.length > 300 || /[\u0000- \u007f]/.test(bruto)) return null; // o parser de URL apaga quebra de linha e tabulação em silêncio: o que roda tem de ser o que está no arquivo
  let u;
  try { u = new URL(bruto); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  return { u, ajuste: Boolean(u.username || u.password || u.search || u.hash) };
}

// URL sem usuário, senha, parâmetros, âncora e sem trecho de caminho com cara de chave (um trecho assim apaga o caminho todo). Devolve { url, ajuste } (ajuste:
// algo foi tirado) ou null. Usada no catálogo git e no `restaurar`; a URL de servidor MCP passa por `urlDoServidor`, que marca trecho a trecho.
// Limite conhecido: um segredo escondido num pedaço curto do caminho passa; a varredura é a última rede.
export function urlSegura(bruto) {
  const l = urlLida(bruto);
  if (!l) return null;
  const { u } = l;
  let { ajuste } = l;
  const comChave = u.pathname.split('/').some((p) => p.length >= 24 && /[A-Za-z]/.test(p) && /\d/.test(p));
  if (comChave) ajuste = true;
  const caminho = comChave ? '' : u.pathname.replace(/\/+$/, '');
  return { url: `${u.protocol}//${u.host}${caminho}`, ajuste };
}

// Volta de `${SEDE}/x`, `~/x` ou relativo-à-sede para um caminho desta máquina.
function expandir(valor, sede, casa) {
  if (typeof valor !== 'string') return null;
  if (valor.startsWith(`${MARCA_SEDE}/`) || valor === MARCA_SEDE) return sede ? join(sede, valor.slice(MARCA_SEDE.length + 1)) : null;
  if (valor === '~' || valor.startsWith('~/')) return casa ? join(casa, valor.slice(2)) : null;
  return valor;
}

// ------------------------------------------------------------ o que há no Claude (só leitura)

// O `.claude.json` de quem usa o Claude há tempo passa de vários MB: o limite é folgado (64 MB) e, se uma fonte ainda assim passar dele, ela NÃO some em silêncio:
// o aviso vai para a saída e o resto do registro segue.
const LIMITE_DE_FONTE = 64 * 1024 * 1024;
function lerJson(arquivo, limite = LIMITE_DE_FONTE, avisos = null) {
  try {
    if (statSync(arquivo).size > limite) { avisos?.push(`a fonte ${basename(arquivo)} passou do limite de leitura e não foi lida: o que dependia dela ficou de fora`); return null; }
    return JSON.parse(readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, ''));
  } catch { return null; }
}

function contexto(d) {
  const casa = d.casa ?? pastaDoUsuario();
  const env = process.env.CLAUDE_CONFIG_DIR;
  const pastaClaude = d.pastaDoClaude ?? (typeof env === 'string' && env.trim() !== '' ? resolve(env) : (casa ? join(casa, '.claude') : null));
  if (!pastaClaude) throw new Recusa('sem-pasta-do-claude', 'não achei a pasta de configuração do Claude');
  // O arquivo `.claude.json` mora dentro da pasta quando ela vem de CLAUDE_CONFIG_DIR e, senão, ao lado dela.
  const jsonDoUsuario = d.pastaDoClaude || (typeof env === 'string' && env.trim() !== '') ? join(pastaClaude, '.claude.json') : join(casa ?? pastaClaude, '.claude.json');
  return { casa, pastaClaude, jsonDoUsuario, plataforma: d.plataforma ?? process.platform };
}

function localizarClaude(d) {
  if (d.claude) return d.claude;
  const candidatos = [process.env.CLAUDE_CODE_EXECPATH, 'claude'].filter((c) => typeof c === 'string' && c !== '');
  for (const c of candidatos) if (d.rodar(c, ['--version'], { tempo: 20000 }).status === 0) return c;
  return null;
}

function achar(entrada, d) {
  const pasta = entrada.sede ?? d.sede ?? acharSede(process.cwd()) ?? sedeIndicada();
  return pasta ? resolve(pasta) : null;
}

// Lê o estado do Claude desta máquina em formato cru (nomes e estruturas; nada sai daqui sem passar pelos filtros abaixo).
function lerClaude(c, d = {}) {
  const avisos = [];
  const limite = d.limiteDeFonte ?? LIMITE_DE_FONTE;
  const settings = lerJson(join(c.pastaClaude, 'settings.json'), limite, avisos) ?? {};
  const instalados = lerJson(join(c.pastaClaude, 'plugins', 'installed_plugins.json'), limite, avisos) ?? {};
  const catalogos = lerJson(join(c.pastaClaude, 'plugins', 'known_marketplaces.json'), limite, avisos) ?? {};
  const doUsuario = lerJson(c.jsonDoUsuario, limite, avisos) ?? {};
  return { settings, instalados, catalogos, mcpDoUsuario: ehObjeto(doUsuario.mcpServers) ? doUsuario.mcpServers : {}, avisos };
}

// O caminho com os links resolvidos: sobe até o que já existe, resolve os links dessa parte e recoloca o resto. Link quebrado dá erro (quem chama recusa).
function caminhoReal(p) {
  let atual = resolve(p);
  const resto = [];
  for (;;) {
    try { lstatSync(atual); break; } catch { /* ainda não existe: sobe */ }
    const pai = dirname(atual);
    if (pai === atual) return resolve(p);
    resto.unshift(basename(atual));
    atual = pai;
  }
  const real = realpathSync.native(atual);
  return resto.length ? join(real, ...resto) : real;
}

// Algum componente existente do caminho (ele mesmo ou um pai) é link simbólico ou junção? (lstat: no Windows uma junção aparece como link simbólico.)
function temLinkNoCaminho(p) {
  let atual = resolve(p);
  for (;;) {
    let info = null;
    try { info = lstatSync(atual); } catch { /* ainda não existe: sobe */ }
    if (info?.isSymbolicLink()) return true;
    const pai = dirname(atual);
    if (pai === atual) return false;
    atual = pai;
  }
}

// `--saida` e `--arquivo` (teste e prova) e o destino de sempre: o arquivo se chama `ambiente.yaml`, sem `..` no caminho, e, DEPOIS de resolver os links, fica dentro da
// sede ou de uma pasta temporária. Se o destino já existe, o que ele é de verdade (o link resolvido) também tem de ser um arquivo `ambiente.yaml`: nunca outro arquivo da sede.
function caminhoPermitido(bruto, sede) {
  if (typeof bruto !== 'string' || bruto === '' || bruto.includes('\u0000') || bruto.split(/[\\/]+/).includes('..')) throw new Recusa('caminho-nao-permitido', 'o caminho de --saida ou --arquivo é inválido ou tem ".."');
  const r = resolve(bruto);
  if (basename(r) !== NOME_DO_ARQUIVO) throw new Recusa('caminho-nao-permitido', `o arquivo de --saida ou --arquivo precisa se chamar ${NOME_DO_ARQUIVO}`);
  let real;
  try { real = caminhoReal(r); } catch { throw new Recusa('caminho-nao-permitido', 'o caminho de --saida ou --arquivo tem um link que não se resolve'); }
  // A raiz que vale é a de ONDE O CAMINHO FOI ESCRITO: um caminho escrito dentro da sede tem de continuar na sede depois de resolver os links (uma junção na sede que
  // aponta para a pasta temporária, ou para qualquer outro lugar, é recusada); um escrito na pasta temporária fica na temporária. O resultado não depende de onde o pacote mora.
  const lexicas = [];
  if (sede && dentro(resolve(sede), r)) lexicas.push(sede);
  else if (dentro(resolve(tmpdir()), r)) lexicas.push(tmpdir());
  else {
    // nenhuma das duas lexicamente (forma curta 8.3 do Windows, `subst`, sede por link): vale o caminho real em qualquer uma, MAS sem nenhum link ou junção no caminho escrito
    // (PLG-37): sem a raiz de onde foi escrito, uma junção não prova nada; só a forma curta e o `subst` (que não são links) passam.
    if (temLinkNoCaminho(r)) throw new Recusa('caminho-nao-permitido', 'o caminho de --saida ou --arquivo está fora da sede e da pasta temporária e passa por um link ou junção');
    lexicas.push(sede, tmpdir());
  }
  const raizes = [];
  for (const x of lexicas) {
    if (!x) continue;
    try { raizes.push(caminhoReal(x)); } catch { /* raiz sem forma real: fica sem ela */ }
  }
  if (!raizes.some((x) => dentro(x, real))) throw new Recusa('caminho-nao-permitido', 'o caminho de --saida ou --arquivo precisa ficar dentro da sede ou de uma pasta temporária (depois de resolver os links)');
  if (existsSync(r)) {
    let arquivoComum = false;
    try { arquivoComum = statSync(r).isFile(); } catch { /* não é arquivo */ }
    if (!arquivoComum || basename(real) !== NOME_DO_ARQUIVO) throw new Recusa('caminho-nao-permitido', `o destino já existe e não é um ${NOME_DO_ARQUIVO}: nada foi lido nem gravado`);
  }
  return r;
}

// ------------------------------------------------------------ montar o ambiente (só nomes, nunca valor)

function catalogoDe(nome, fonte, sede, casa) {
  const f = ehObjeto(fonte) ? fonte : {};
  const tipoBruto = typeof f.source === 'string' ? f.source : '';
  const base = { nome };
  if (tipoBruto === 'github' && typeof f.repo === 'string') return { ...base, tipo: 'github', origem: f.repo };
  if (tipoBruto === 'git' && typeof f.url === 'string') {
    if (gitSshOk(f.url)) return { ...base, tipo: 'git', origem: f.url };
    const u = urlSegura(f.url); // usuário, senha, parâmetros e âncora saem do arquivo
    return u ? { ...base, tipo: 'git', origem: u.url, ...(u.ajuste ? { precisa_ajuste: true } : {}) } : { ...base, tipo: 'git', origem: null, precisa_ajuste: true };
  }
  if ((tipoBruto === 'directory' || tipoBruto === 'file') && typeof f.path === 'string') {
    const rel = emFormaPortatil(f.path, sede, casa);
    const tipo = tipoBruto === 'directory' ? 'pasta' : 'arquivo';
    if (rel !== null && !rel.startsWith('~')) return { ...base, tipo: `${tipo}_da_sede`, origem: rel };
    return { ...base, tipo: `${tipo}_da_maquina`, origem: rel }; // `~/...` ou null (caminho que só existe nesta máquina)
  }
  return { ...base, tipo: 'desconhecido', origem: null };
}

// ------------------------------------------------------------ servidores MCP: por padrão, NENHUM argumento
// O mapa guarda, de cada servidor, o nome, o tipo, o `comando` (só o NOME SIMPLES de um programa, até 64 caracteres, só letra, número, `.`, `_`, `+` e `-`, ou o
// caminho portátil que `portatilizar` produz, `${SEDE}/...` ou `~/...`, com trechos do mesmo alfabeto; o nome simples, cada trecho do caminho portátil e o
// comando inteiro passam por `textoComSegredo`; qualquer outro vira `<omitido>`), os NOMES das variáveis de `env` e dos cabeçalhos e NENHUM argumento: fica só o
// número deles (`argumentos_omitidos`), e o servidor com argumentos fica com `precisa_ajuste: true`. Nos argumentos não há heurística a vencer: um argumento não
// entra em forma nenhuma. O comando e a URL dependem de forma e de `textoComSegredo` (LIMITE dito no doc: um nome simples curto, com ponto ou sem cara de chave,
// passa; o caminho portátil mostra nomes de pastas da pessoa). Os argumentos só entram com a opção BETA `--argumentos-beta`, pedida a cada execução do
// `registrar` (não fica valendo; o cabeçalho do arquivo registra que ele foi gerado com ela): a mascaragem do módulo `ambiente-argumentos-beta.mjs`, que não foi
// totalmente testada. A URL de um servidor http guarda do caminho só os trechos de uma LISTA DE PERMISSÃO (`TRECHOS_DE_URL_PERMITIDOS` e `v` com 1 ou 2 dígitos);
// qualquer outro trecho (o com cara de chave também) vira `<omitido>` no lugar dele, os conhecidos ficam, e o servidor fica com `precisa_ajuste: true`. O `tipo`
// passa pela lista `TIPOS_DE_SERVIDOR_MCP`. Usuário, senha, parâmetros e âncora continuam fora. O host
// e a porta são copiados inteiros, sem filtro (LIMITE dito no doc, na skill e no CHANGELOG), como o nome do servidor e os nomes de variáveis e de cabeçalhos.
const NOME_DE_PROGRAMA = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,63}$/;
const CAMINHO_PORTATIL_DE_PROGRAMA = /^(?:\$\{SEDE\}|~)(?:\/(?!\.{1,2}(?:\/|$))[A-Za-z0-9._+-]{1,64}){0,16}$/; // trecho `.` ou `..` não passa: vira `<omitido>`
export const TRECHOS_DE_URL_PERMITIDOS = ['mcp', 'sse', 'http', 'api', 'rpc', 'stream', 'message', 'messages'];
const TRECHO_DE_URL_CONHECIDO = /^(?:mcp|sse|http|api|rpc|stream|message|messages|v[0-9]{1,2})$/;

export function comandoDoMapa(comando, sede, casa) {
  if (typeof comando !== 'string') return { comando: null, ajuste: true };
  const v = NOME_DE_PROGRAMA.test(comando) ? comando : portatilizar(comando, sede, casa).valor;
  // os trechos conferidos: o nome simples inteiro, ou cada trecho do caminho portátil depois de `${SEDE}` ou `~` (a mesma verificação do nome simples)
  const trechos = NOME_DE_PROGRAMA.test(v) ? [v] : CAMINHO_PORTATIL_DE_PROGRAMA.test(v) ? v.split('/').slice(1) : null;
  const passa = trechos !== null && !textoComSegredo(v) && !trechos.some((t) => textoComSegredo(t));
  return passa ? { comando: v, ajuste: false } : { comando: MARCA_OMITIDO, ajuste: true };
}

// A URL de um servidor MCP remoto: sem usuário, senha, parâmetros e âncora, e, no caminho, só os trechos da lista de permissão; CADA outro trecho (inclusive o
// com cara de chave, que em `urlSegura` apagaria o caminho todo) vira `<omitido>` no lugar, e os conhecidos ficam. Devolve { url, ajuste } ou null.
export function urlDoServidor(bruto) {
  const l = urlLida(bruto);
  if (!l) return null;
  const base = `${l.u.protocol}//${l.u.host}`;
  let omitiu = false;
  const trechos = l.u.pathname.replace(/\/+$/, '').split('/').slice(1).map((t) => {
    if (t === '' || TRECHO_DE_URL_CONHECIDO.test(t)) return t;
    omitiu = true;
    return MARCA_OMITIDO;
  });
  return { url: `${base}${trechos.length ? `/${trechos.join('/')}` : ''}`, ajuste: l.ajuste || omitiu };
}

// O `tipo` também é LISTA DE PERMISSÃO: só os tipos que o Claude aceita. Fora dela (ou não texto), o valor não é copiado: fica `desconhecido`, o servidor pede
// ajuste e o `restaurar` recusa a entrada (nunca monta `claude mcp add` com ela). A forma segue o conteúdo: com `url` em texto e sem `command`, a de servidor
// remoto (URL e nomes de cabeçalhos); senão, a de servidor local (comando e argumentos contados). Sem `type` (ausente) e com `command` E `url` juntos, o
// servidor é AMBÍGUO: vira `desconhecido` como um tipo fora da lista (forma de servidor local, sem a URL e sem o host; `precisa_ajuste: true`; o `restaurar`
// recusa), em vez de sair `http` com o comando sumindo sem marca. Sem `type` e só com um dos dois, segue como antes (`http` com `url`, `stdio` sem). Com
// `type` `http` ou `sse` explícito e `command` ou `args` junto, a forma é a remota (o comando e os argumentos não entram), mas com `precisa_ajuste: true`.
export const TIPOS_DE_SERVIDOR_MCP = ['stdio', 'http', 'sse'];
export const TIPO_DESCONHECIDO = 'desconhecido';

function servidorMcp(nome, def, sede, casa, argumentosBeta = null) {
  const marca = { ajuste: false };
  const s = { nome };
  const d = ehObjeto(def) ? def : {};
  if (!ehObjeto(def)) marca.ajuste = true;
  const ambiguo = d.type === undefined && typeof d.url === 'string' && d.command !== undefined;
  const tipoConhecido = !ambiguo && (d.type === undefined || TIPOS_DE_SERVIDOR_MCP.includes(d.type));
  const tipo = !tipoConhecido ? TIPO_DESCONHECIDO : d.type ?? (typeof d.url === 'string' ? 'http' : 'stdio');
  if (!tipoConhecido) marca.ajuste = true;
  const local = tipoConhecido ? tipo === 'stdio' : !(typeof d.url === 'string' && d.command === undefined);
  s.tipo = tipo;
  if (local) {
    const cmd = comandoDoMapa(d.command, sede, casa);
    s.comando = cmd.comando;
    if (cmd.ajuste) marca.ajuste = true;
    if (d.args !== undefined && !Array.isArray(d.args)) marca.ajuste = true;
    const args = lista(d.args);
    if (argumentosBeta) s.argumentos = argumentosBeta(args, sede, casa, marca); // BETA, só com `--argumentos-beta`
    else {
      s.argumentos_omitidos = args.length;
      if (args.length > 0) marca.ajuste = true;
    }
  } else {
    const u = urlDoServidor(d.url);
    s.url = u ? u.url : null;
    if (!u || u.ajuste) marca.ajuste = true; // a parte depois do `?`, usuário, senha e o trecho de caminho fora da lista de permissão saem do arquivo
    s.cabecalhos = ehObjeto(d.headers) ? Object.keys(d.headers).sort() : [];
    if (s.cabecalhos.length > 0) marca.ajuste = true;
    if (d.command !== undefined || d.args !== undefined) marca.ajuste = true; // `type` http/sse explícito com comando ou argumentos junto: eles não entram, mas não somem sem marca
  }
  s.variaveis = ehObjeto(d.env) ? Object.keys(d.env).sort() : [];
  s.precisa_ajuste = marca.ajuste || s.variaveis.length > 0 || (s.cabecalhos?.length ?? 0) > 0;
  return s;
}

// Conjuntos de hooks do `settings.json` que não vêm de plugin. Só o nome e COMO refazer; o conteúdo nunca é copiado.
export const HOOKS_CONHECIDOS = [
  { nome: 'sala-animada', padrao: /[\\/]hooks[\\/]capture\.py/i, refazer: 'instalar-sala animada com hooks', como: 'o `hooks-install` da sala animada, pelo passo `animada` do instalar-sala.mjs' },
  { nome: 'repowise', padrao: /repowise/i, refazer: null, como: 'o instalador do próprio repowise (os hooks são dele)' },
];
const HOOK_DESCONHECIDO = { nome: 'outros', refazer: null, como: 'o instalador do programa que os criou (o plugin não sabe refazê-los)' };

export function hooksDoSettings(settings) {
  const conjuntos = new Map();
  if (!ehObjeto(settings?.hooks)) return [];
  for (const [evento, grupos] of Object.entries(settings.hooks)) {
    for (const g of lista(grupos)) {
      for (const h of lista(g?.hooks)) {
        const texto = String(h?.command ?? h?.url ?? h?.prompt ?? '');
        const def = HOOKS_CONHECIDOS.find((k) => k.padrao.test(texto)) ?? HOOK_DESCONHECIDO;
        if (!conjuntos.has(def.nome)) conjuntos.set(def.nome, { nome: def.nome, eventos: new Set(), refazer: def.refazer, como: def.como });
        conjuntos.get(def.nome).eventos.add(evento);
      }
    }
  }
  return [...conjuntos.values()].map((c) => ({ nome: c.nome, eventos: [...c.eventos].sort(), refazer: c.refazer, como: c.como })).sort((a, b) => (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0));
}

// ------------------------------------------------------------ ferramentas

const FERRAMENTAS = [
  { nome: 'node', comando: 'node', args: ['--version'], teto: 20 },
  { nome: 'python', comando: 'python', args: ['--version'], alternativa: 'python3', teto: 3.12 },
  { nome: 'uv', comando: 'uv', args: ['--version'] },
  { nome: 'git', comando: 'git', args: ['--version'] },
  { nome: 'gh', comando: 'gh', args: ['--version'] },
  { nome: 'gitleaks', comando: 'gitleaks', args: ['version'] },
];

const INSTALACAO = {
  winget: { node: 'winget install OpenJS.NodeJS.LTS', python: 'winget install Python.Python.3.12', uv: 'winget install astral-sh.uv', git: 'winget install Git.Git', gh: 'winget install GitHub.cli', gitleaks: 'winget install Gitleaks.Gitleaks' },
  brew: { node: 'brew install node', python: 'brew install python', uv: 'brew install uv', git: 'brew install git', gh: 'brew install gh', gitleaks: 'brew install gitleaks' },
  apt: { node: 'sudo apt install -y nodejs npm', python: 'sudo apt install -y python3', uv: null, git: 'sudo apt install -y git', gh: 'sudo apt install -y gh', gitleaks: null },
  dnf: { node: 'sudo dnf install -y nodejs', python: 'sudo dnf install -y python3', uv: null, git: 'sudo dnf install -y git', gh: 'sudo dnf install -y gh', gitleaks: null },
  pacman: { node: 'sudo pacman -S --noconfirm nodejs npm', python: 'sudo pacman -S --noconfirm python', uv: null, git: 'sudo pacman -S --noconfirm git', gh: 'sudo pacman -S --noconfirm github-cli', gitleaks: null },
};
const GERENCIADORES = { win32: [['winget', 'winget']], darwin: [['brew', 'brew']], linux: [['apt', 'apt-get'], ['dnf', 'dnf'], ['pacman', 'pacman']] };

function acharGerenciador(d, plataforma) {
  for (const [nome, programa] of GERENCIADORES[plataforma] ?? []) {
    if (d.rodar(programa, ['--version'], { tempo: 20000 }).status === 0) return nome;
  }
  return null;
}

const numeroDaVersao = (t) => String(t ?? '').match(/(\d+(?:\.\d+){1,2})/)?.[1] ?? null;

function lerFerramenta(d, f) {
  let r = d.rodar(f.comando, f.args, { tempo: 30000 });
  if (r.status !== 0 && f.alternativa) r = d.rodar(f.alternativa, f.args, { tempo: 30000 });
  if (r.status !== 0) return null;
  const versao = numeroDaVersao(primeiraLinha(r.stdout || r.stderr));
  return versao ? { versao } : null;
}

// Versão mínima: o maior número que não quebra quem reproduz. Maior que 0 → só o principal; 0.x → principal.secundário; com teto, o menor.
function minimaDe(versao, teto) {
  const [maior, menor = 0] = versao.split('.').map(Number);
  if (teto !== undefined) return Number.isInteger(teto) ? String(Math.min(maior, teto)) : String(Math.min(Number(`${maior}.${menor}`), teto));
  return maior === 0 ? `0.${menor}` : String(maior);
}

function ferramentasDaMaquina(d, plataforma) {
  const gerenciador = acharGerenciador(d, plataforma);
  const tabela = INSTALACAO[gerenciador] ?? {};
  const achadas = [];
  for (const f of FERRAMENTAS) {
    const v = lerFerramenta(d, f);
    if (!v) continue;
    achadas.push({ nome: f.nome, versao_minima: minimaDe(v.versao, f.teto), instalar: tabela[f.nome] ?? null });
  }
  return [...achadas, ...ferramentasOpcionais(d, gerenciador)];
}

// Ferramentas OPCIONAIS (as dos chats de vídeo e de documentos). Entram no mapa SÓ se detectadas nesta máquina, e só com o texto desta tabela fixa
// (`versao_minima`, `instalar`, `nota`); da máquina vem apenas a versão detectada, e só se bater `VERSAO_DETECTADA_RE`. Como detectar também é da tabela:
// programa no PATH (`programa`), módulo Python achado pelo `python` do PATH (`python`, com um código fixo que só imprime a versão do pacote depois da marca
// `intoca-versao:`), ou o `markitdown` pela variável INTOCA_MARKITDOWN ou pelo PATH em todas as unidades (no Windows, o aviso do hook só olha a unidade
// do sistema; só olha o disco, não roda o programa, e por isso não tem versão). O `restaurar` nunca as instala: a que falta vira passo da pessoa, com o `instalar` DESTA tabela (nunca o do arquivo).
export const VERSAO_DETECTADA_RE = /^[0-9][0-9A-Za-z.+-]{0,24}$/;
const INSTALAR_PIP_ISOLADO = 'pip num ambiente isolado (venv), com a versão fixada';
export const FERRAMENTAS_OPCIONAIS = [
  { nome: 'ffmpeg', como: 'programa', comando: 'ffmpeg', args: ['-version'], versao_minima: '6',
    instalar: { winget: 'winget install Gyan.FFmpeg', brew: 'brew install ffmpeg', apt: 'sudo apt install -y ffmpeg', dnf: 'sudo dnf install -y ffmpeg', pacman: 'sudo pacman -S --noconfirm ffmpeg' } },
  { nome: 'yt-dlp', como: 'programa', comando: 'yt-dlp', args: ['--version'], versao_minima: '2025.1',
    instalar: { winget: 'winget install yt-dlp.yt-dlp', brew: 'brew install yt-dlp', apt: 'sudo apt install -y yt-dlp', dnf: 'sudo dnf install -y yt-dlp', pacman: 'sudo pacman -S --noconfirm yt-dlp' } },
  { nome: 'faster-whisper', como: 'python', modulo: 'faster_whisper', pacote: 'faster-whisper', versao_minima: '1.1', instalar: `${INSTALAR_PIP_ISOLADO}: pip install faster-whisper`,
    nota: 'a versão do PyAV (pacote av) precisa ser a que funciona com esta do faster-whisper: não atualize o av por fora; se a transcrição quebrar depois de uma atualização, volte o av para a versão de antes' },
  { nome: 'markitdown', como: 'markitdown', versao_minima: '0.1.9', instalar: `${INSTALAR_PIP_ISOLADO}, pelo roteiro de docs/leitura-de-documentos.md (variável INTOCA_MARKITDOWN)` },
];
const MARCA_DA_VERSAO = 'intoca-versao:';
const codigoDoModulo = (f) => `import importlib.util as u, importlib.metadata as m; print(${JSON.stringify(MARCA_DA_VERSAO)} + m.version(${JSON.stringify(f.pacote)})) if u.find_spec(${JSON.stringify(f.modulo)}) else None`;
const versaoDetectada = (t) => (typeof t === 'string' && VERSAO_DETECTADA_RE.test(t) ? t : null);
const instalarOpcional = (f, gerenciador) => (typeof f.instalar === 'string' ? f.instalar : (gerenciador && Object.hasOwn(f.instalar, gerenciador) ? f.instalar[gerenciador] : null));

// Detecta uma ferramenta opcional. Devolve { versao } (versão null se não veio no formato) ou null (não detectada).
function detectarOpcional(d, f) {
  if (f.como === 'markitdown') {
    let tem = false;
    try { tem = (d.markitdown ?? (() => markitdownDisponivel(process.env)))() === true; } catch { tem = false; }
    return tem ? { versao: null } : null;
  }
  if (f.como === 'programa') {
    const r = d.rodar(f.comando, f.args, { tempo: 30000 });
    if (r.status !== 0) return null;
    return { versao: versaoDetectada(numeroDaVersao(primeiraLinha(r.stdout || r.stderr))) };
  }
  for (const python of ['python', 'python3']) {
    const r = d.rodar(python, ['-I', '-c', codigoDoModulo(f)], { tempo: 30000 });
    const linha = r.status === 0 ? primeiraLinha(r.stdout) : '';
    if (linha.startsWith(MARCA_DA_VERSAO)) return { versao: versaoDetectada(linha.slice(MARCA_DA_VERSAO.length)) };
  }
  return null;
}

function ferramentasOpcionais(d, gerenciador) {
  const achadas = [];
  for (const f of FERRAMENTAS_OPCIONAIS) {
    const v = detectarOpcional(d, f);
    if (!v) continue;
    achadas.push({ nome: f.nome, versao_minima: f.versao_minima, instalar: instalarOpcional(f, gerenciador), versao: v.versao, ...(f.nota ? { nota: f.nota } : {}) });
  }
  return achadas;
}

// ------------------------------------------------------------ tarefas agendadas (o id, a descrição e, só se a pessoa declarou, o horário; nunca o texto da tarefa)
// Cada tarefa é uma pasta `<pasta do Claude>/scheduled-tasks/<id>/` com um `SKILL.md`. Entra o `id` (o nome da pasta) só se bater `ID_DE_TAREFA`
// (senão a tarefa é ignorada), e a `description` do cabeçalho (frontmatter) só se `descricaoPermitida` aceitar; senão `<omitido>`, com `precisa_ajuste`.
// O arquivo é lido inteiro (até 64 KB) para achar o fecho do cabeçalho, mas só o cabeçalho é usado: o corpo (o texto da tarefa, que cita pastas, projetos
// e às vezes dados) não é copiado para o mapa. O horário (cron) NÃO está na pasta do Claude (o app de desktop o guarda nos dados dele, num formato interno, que o
// plugin não lê): ele só entra se a pessoa o declara por execução (`--horarios=`, ver `validarHorarios`), como as listas declaradas.
export const ID_DE_TAREFA = /^[a-z0-9][a-z0-9-]{0,63}$/;
const CAMINHO_DO_ID_DE_TAREFA = /^tarefas_agendadas\[\d+\]\.id$/; // o único campo isento da varredura de chave (ver `varrer`)
const LIMITE_DA_TAREFA = 65536;
const MAXIMO_DE_TAREFAS = 100;
const URL_NO_TEXTO = /[A-Za-z][A-Za-z0-9+.-]*:\/\/|\bwww\.|[A-Za-z0-9.-]+\.(?:com|net|org|io|dev|app|ai|br|test|invalid)(?:[/:]|\b)/i;
const ARROBA_NO_TEXTO = /\S@\S/; // e-mail, `user@host` (sem ponto), `pacote@versão`: qualquer `@` colado dos dois lados nega a descrição
// Caminho na descrição, além de `caminhoDeMaquina`: `~/` e `~\`, as pastas Users e home entre barras de qualquer tipo (`\Users\`, `\home\`, em qualquer caixa) e a raiz de unidade
// à moda do Git Bash (`/c/Users`, `/d/projetos`). O que sobra (pasta relativa comum, `Documentos/cliente-x`) passa: limite dito.
const CAMINHO_NA_DESCRICAO = /~[\\/]|[\\/](?:users|home)[\\/]|(?<![\w.~-])\/[a-z]\/(?=\S)/i;
// Invisível ou separador que não é o espaço comum: todo `\p{Z}` menos U+0020 (NBSP, U+2028...), formato `\p{Cf}`, controle `\p{Cc}` e os preenchedores
// sem largura (U+115F, U+1160, U+3164, U+FFA0, U+2800).
const INVISIVEL_NA_DESCRICAO = /(?! )\p{Z}|\p{Cf}|\p{Cc}|[\u115F\u1160\u3164\uFFA0\u2800]/u;
const descricaoComForma = (v) => caminhoDeMaquina(v) || CAMINHO_NA_DESCRICAO.test(v) || URL_NO_TEXTO.test(v) || ARROBA_NO_TEXTO.test(v) || textoComSegredo(v);

// A descrição entra só se for uma linha de até 200 caracteres, sem invisível nem separador fora do espaço comum, sem caminho (de máquina, `~/`,
// `\Users\`, `/c/...`), sem URL, sem `@` entre caracteres (e-mail, `user@host`) e sem cara de segredo; os filtros de forma rodam também sobre a forma NFKC
// (o `＠` de largura total vira `@`). Devolve o texto ou null. LIMITE (dito no doc, na skill, no README e no CHANGELOG): é texto livre filtrado por
// HEURÍSTICA, não lista de permissão; nome de pessoa ou de cliente, CPF, telefone, IP, nome de máquina da rede (`servidor.local`, `host-interno:8080`),
// pasta relativa (`Documentos/cliente-x`) e afins PASSAM. Quem confere é a pessoa, lendo o `texto_a_gravar` antes do "sim".
export function descricaoPermitida(t) {
  if (typeof t !== 'string') return null;
  const v = t.trim();
  if (v === '' || v.length > 200 || INVISIVEL_NA_DESCRICAO.test(v)) return null;
  if (descricaoComForma(v) || descricaoComForma(v.normalize('NFKC'))) return null;
  return v;
}

// O valor da chave `description` no cabeçalho `---` ... `---` (só ele; o corpo não é olhado). Bloco (`|`, `>`) ou valor que continua na linha de baixo:
// não é uma linha, então null. Aspas simples ou duplas, como no YAML.
function descricaoDoCabecalho(texto) {
  const linhas = String(texto).replace(/^\uFEFF/, '').split(/\r?\n/);
  if (linhas[0]?.trim() !== '---') return null;
  // O cabeçalho é SÓ o que fica entre o `---` da primeira linha e o próximo `---`. Sem o fecho, não há cabeçalho: um `description:` do corpo (o texto
  // da tarefa) nunca é lido como descrição.
  const fecho = linhas.findIndex((l, i) => i > 0 && l.trim() === '---');
  if (fecho < 0) return null;
  // Um `---` mais abaixo (régua de markdown no fim do corpo) não fecha um cabeçalho que não existe: toda linha entre os dois tem de ter forma de
  // cabeçalho (chave, comentário, linha em branco ou continuação recuada). Uma linha de texto corrido no meio: não há cabeçalho, nem descrição.
  if (linhas.slice(1, fecho).some((l) => !/^(?:\s*|\s*#.*|[A-Za-z_][\w-]*:(?:\s.*)?|\s+\S.*)$/.test(l))) return null;
  for (let i = 1; i < fecho; i += 1) {
    const l = linhas[i];
    const m = l.match(/^description:(.*)$/);
    if (!m) continue;
    const prox = i + 1 < fecho ? linhas[i + 1] : '';
    if (/^\s+\S/.test(prox)) return null; // continua na linha de baixo
    const v = m[1].trim();
    if (v === '' || /^[|>]/.test(v)) return null;
    if (v.startsWith("'")) return v.length >= 2 && v.endsWith("'") ? v.slice(1, -1).replace(/''/g, "'") : null;
    if (v.startsWith('"')) { try { const p = JSON.parse(v); return typeof p === 'string' ? p : null; } catch { return null; } }
    return v.replace(/\s+#.*$/, '');
  }
  return null;
}

// `ignoradas` (opcional) recebe as CONTAGENS do que ficou de fora (nunca o nome): id fora do padrão, pasta que é link ou arquivo, e o que passou do limite.
function pastasDeTarefas(pastaClaude, ignoradas = null) {
  const pasta = join(pastaClaude, 'scheduled-tasks');
  let nomes = [];
  try {
    if (!lstatSync(pasta).isDirectory()) return [];
    nomes = readdirSync(pasta);
  } catch { return []; }
  const conta = (k) => { if (ignoradas) ignoradas[k] = (ignoradas[k] ?? 0) + 1; };
  const ids = [];
  for (const id of nomes.sort()) {
    if (!ID_DE_TAREFA.test(id)) { conta('fora_do_padrao'); continue; } // id fora do padrão: a tarefa é ignorada
    try { if (!lstatSync(join(pasta, id)).isDirectory()) { conta('link_ou_arquivo'); continue; } } catch { conta('link_ou_arquivo'); continue; } // link ou arquivo: não é uma tarefa
    if (ids.length >= MAXIMO_DE_TAREFAS) { conta('alem_do_limite'); continue; }
    ids.push(id);
  }
  return ids.map((id) => ({ id, arquivo: join(pasta, id, 'SKILL.md') }));
}

const FRASES_DAS_IGNORADAS = {
  fora_do_padrao: (n) => `${n} tarefa(s) agendada(s) com o nome da pasta fora do padrão (só letras minúsculas, números e hífen, até 64) ficaram de fora do mapa`,
  link_ou_arquivo: (n) => `${n} item(ns) da pasta de tarefas agendadas que são link ou arquivo (não pasta) ficaram de fora do mapa`,
  alem_do_limite: (n) => `${n} tarefa(s) agendada(s) passaram do limite de ${MAXIMO_DE_TAREFAS} e ficaram de fora do mapa`,
  sem_descricao_lida: (n) => `${n} tarefa(s) agendada(s) com o SKILL.md maior que ${LIMITE_DA_TAREFA / 1024} KB, que é link ou que não é arquivo comum: a descrição não foi lida (ficou <omitido>)`,
};

// `avisos` (opcional) recebe uma frase por motivo, só com a contagem.
function tarefasDaMaquina(pastaClaude, avisos = null) {
  const ignoradas = {};
  const tarefas = [];
  for (const { id, arquivo } of pastasDeTarefas(pastaClaude, ignoradas)) {
    let descricao = null;
    try {
      const info = lstatSync(arquivo);
      if (info.isFile() && info.size <= LIMITE_DA_TAREFA) descricao = descricaoPermitida(descricaoDoCabecalho(readFileSync(arquivo, 'utf8')));
      else ignoradas.sem_descricao_lida = (ignoradas.sem_descricao_lida ?? 0) + 1;
    } catch { descricao = null; }
    tarefas.push({ id, descricao: descricao ?? MARCA_OMITIDO, precisa_ajuste: descricao === null });
  }
  if (avisos) for (const [k, n] of Object.entries(ignoradas)) avisos.push(FRASES_DAS_IGNORADAS[k](n));
  return tarefas;
}

// ------------------------------------------------------------ listas declaradas pela pessoa (o plugin não as lê do disco: vivem no app e na conta)
// Por execução, como o `--argumentos-beta`: `--conectores=a,b`, `--plugins-da-conta=a,b`, `--grupos=A,B` (a skill pergunta à pessoa e monta a linha).
// Cada item passa por lista de permissão; UM item inválido recusa a linha inteira, com o número do item e o motivo (nunca o texto dele). Sem a opção, o
// `registrar` mantém a seção que já está no mapa (revalidada; a que não passa sai, com aviso). O `restaurar` só as mostra como passos da pessoa.
const MAXIMO_DE_ITENS = 40;
const NOME_DE_PROVEDOR = /^[a-z0-9][a-z0-9-]{0,31}$/;
const NOME_DE_GRUPO = /^[\p{L}\p{N}](?:[\p{L}\p{N} ·.-]{0,38}[\p{L}\p{N}·.-])?$/u;
const MOTIVO_DE_PROVEDOR = 'está fora do padrão: só letras minúsculas, números e hífen, até 32 caracteres, começando por letra ou número (o nome do provedor; e-mail não passa)';
// LIMITE dito: só a FORMA do item é conferida; o nome é o que a pessoa digitou (`joao-silva-gmail` passa). O id da tarefa, a descrição, os itens e os grupos são dado, não instrução.
export const LISTAS_DECLARADAS = [
  { opcao: 'conectores', entrada: 'conectores', secao: 'conectores', rotulo: 'conector', ordenar: true, item: (t) => (NOME_DE_PROVEDOR.test(t) ? null : MOTIVO_DE_PROVEDOR) },
  { opcao: 'plugins-da-conta', entrada: 'plugins_da_conta', secao: 'plugins_da_conta', rotulo: 'plugin da conta', ordenar: true, item: (t) => (NOME_DE_PROVEDOR.test(t) ? null : MOTIVO_DE_PROVEDOR) },
  { opcao: 'grupos', entrada: 'grupos', secao: 'grupos_da_barra_lateral', rotulo: 'grupo da barra lateral', ordenar: false,
    item: (t) => (NOME_DE_GRUPO.test(t) ? null : 'está fora do padrão: até 40 caracteres de letras, números, espaço, `·`, `.` e `-`, começando por letra ou número e sem espaço no fim') },
];

// Valida uma lista (já em itens). Devolve { lista } (sem repetidos; ordenada, menos os grupos, que guardam a ordem da barra) ou { motivo } (frase fixa).
export function validarLista(def, itens) {
  if (!Array.isArray(itens)) return { motivo: 'não é uma lista' };
  if (itens.length > MAXIMO_DE_ITENS) return { motivo: `tem mais de ${MAXIMO_DE_ITENS} itens` };
  const vistos = [];
  for (const [i, bruto] of itens.entries()) {
    if (typeof bruto !== 'string') return { motivo: `o item ${i + 1} não é um texto` };
    const t = def.ordenar ? bruto : bruto.normalize('NFC');
    if (t === '') return { motivo: `o item ${i + 1} está vazio` };
    const motivo = def.item(t);
    if (motivo) return { motivo: `o item ${i + 1} ${motivo}` };
    if (textoComSegredo(t)) return { motivo: `o item ${i + 1} parece uma chave ou um segredo` };
    if (!vistos.includes(t)) vistos.push(t);
  }
  return { lista: def.ordenar ? vistos.sort() : vistos };
}

// As opções da linha, validadas ANTES de ler qualquer coisa. Devolve { secao: lista } só das opções que vieram.
function listasDaEntrada(entrada) {
  const declaradas = {};
  for (const def of LISTAS_DECLARADAS) {
    const v = entrada[def.entrada];
    if (v === undefined) continue;
    if (typeof v !== 'string') throw new Recusa('lista-recusada', `a lista de --${def.opcao} foi recusada inteira: ela precisa vir como texto separado por vírgulas. Nada foi lido nem gravado`);
    const r = validarLista(def, v === '' ? [] : v.split(','));
    if (r.motivo) throw new Recusa('lista-recusada', `a lista de --${def.opcao} foi recusada inteira: ${r.motivo}. O item não é mostrado; corrija a linha e rode de novo. Nada foi lido nem gravado`, { opcao: def.opcao });
    declaradas[def.secao] = r.lista;
  }
  return declaradas;
}

// ------------------------------------------------------------ o horário das tarefas agendadas, declarado por execução (o plugin não o lê do disco)
// `--horarios=<id>=<cron>;<id>=<cron>`: `;` entre as tarefas e `=` entre o id e o horário (o cron tem espaços e vírgulas, por isso a vírgula não separa). A skill pergunta,
// chama a ferramenta `list_scheduled_tasks` do app SE ela existir (o script não fala com o app) e monta a linha só com `taskId` e `cronExpression`. O que vem da ferramenta é
// validado SÓ por forma (o plugin não confere que o cron "é o da tarefa": a pessoa confere o `texto_a_gravar`): o id tem o alfabeto de `ID_DE_TAREFA` e é de uma tarefa que
// existe na pasta do Claude desta máquina; o cron tem 5 campos separados por espaço, cada um só de dígitos, `*`, `/`, vírgula e hífen, até 64 caracteres no total; no máximo 100
// itens; sem id repetido. UM item inválido recusa a linha inteira, com o número do item e uma frase fixa (nunca o texto dele). O fuso não é gravado. Sem a opção, o `registrar`
// mantém o `horario` de cada tarefa que ainda existe (revalidado; o que não passa sai, com aviso só da contagem); a opção vazia (`--horarios=`) apaga todos.
const MAXIMO_DE_HORARIOS = 100;
const FORMA_DO_CRON = /^[0-9*/, -]{1,64}$/;
const CAMPO_DO_CRON = /^[0-9*/,-]+$/;
export const cronValido = (v) => typeof v === 'string' && FORMA_DO_CRON.test(v) && v.split(' ').length === 5 && v.split(' ').every((campo) => CAMPO_DO_CRON.test(campo));

// Valida os itens da linha (já separados por `;`). `existentes` (opcional) é o conjunto de ids das tarefas desta máquina. Devolve { mapa } (id → cron) ou { motivo } (frase fixa).
export function validarHorarios(itens, existentes = null) {
  if (!Array.isArray(itens)) return { motivo: 'não é uma lista' };
  if (itens.length > MAXIMO_DE_HORARIOS) return { motivo: `tem mais de ${MAXIMO_DE_HORARIOS} itens` };
  const mapa = new Map();
  for (const [i, bruto] of itens.entries()) {
    const n = i + 1;
    if (typeof bruto !== 'string' || bruto === '') return { motivo: `o item ${n} está vazio` };
    const corte = bruto.indexOf('=');
    if (corte < 0) return { motivo: `o item ${n} não tem o formato <id>=<cron> (o id e o horário se separam com "=", e as tarefas com ";")` };
    const id = bruto.slice(0, corte);
    const cron = bruto.slice(corte + 1);
    if (!ID_DE_TAREFA.test(id)) return { motivo: `o item ${n} tem um id de tarefa fora do padrão (só letras minúsculas, números e hífen, até 64 caracteres)` };
    if (!cronValido(cron)) return { motivo: `o item ${n} tem um horário fora do padrão (5 campos separados por um espaço, cada um só com números, *, /, vírgula e hífen; até 64 caracteres no total)` };
    if (existentes && !existentes.has(id)) return { motivo: `a tarefa do item ${n} não existe nesta máquina` };
    if (mapa.has(id)) return { motivo: `o id do item ${n} está repetido` };
    mapa.set(id, cron);
  }
  return { mapa };
}

// A linha da opção, validada ANTES de ler qualquer coisa (só a forma). Devolve undefined (sem a opção) ou o texto já separado.
function horariosDaEntrada(entrada) {
  const v = entrada.horarios;
  if (v === undefined) return undefined;
  if (typeof v !== 'string') throw new Recusa('horarios-recusados', 'a linha de --horarios foi recusada inteira: ela precisa vir como texto, tarefas separadas por ";". Nada foi lido nem gravado');
  const itens = v === '' ? [] : v.split(';');
  const r = validarHorarios(itens);
  if (r.motivo) throw new Recusa('horarios-recusados', `a linha de --horarios foi recusada inteira: ${r.motivo}. O item não é mostrado; corrija a linha e rode de novo. Nada foi lido nem gravado`, { opcao: 'horarios' });
  return itens;
}

// Depois de ler a máquina: o mesmo teste, agora com as tarefas que existem aqui. Devolve o mapa id → cron (vazio se a linha era vazia).
function horariosDeclarados(itens, tarefas) {
  const r = validarHorarios(itens, new Set(tarefas.map((t) => t.id)));
  if (r.motivo) throw new Recusa('horarios-recusados', `a linha de --horarios foi recusada inteira: ${r.motivo}. O item não é mostrado; corrija a linha e rode de novo. Nada foi gravado`, { opcao: 'horarios' });
  return r.mapa;
}

// Põe o `horario` em cada tarefa: o declarado na linha (o que não está na linha fica sem horário) ou, sem a opção, o do mapa anterior, revalidado. O campo fica ao lado da `descricao`.
function comHorarios(ambiente, declarados, anterior, avisos) {
  let invalidos = 0;
  const anteriores = ehObjeto(anterior) && Array.isArray(anterior.tarefas_agendadas) ? anterior.tarefas_agendadas : [];
  const tarefas = ambiente.tarefas_agendadas.map((t) => {
    let cron = null;
    if (declarados) cron = declarados.get(t.id) ?? null;
    else {
      const antes = anteriores.find((x) => ehObjeto(x) && x.id === t.id);
      if (antes && antes.horario !== undefined) { if (cronValido(antes.horario)) cron = antes.horario; else invalidos += 1; }
    }
    return cron === null ? t : { id: t.id, descricao: t.descricao, horario: cron, precisa_ajuste: t.precisa_ajuste };
  });
  if (invalidos > 0) avisos.push(`${invalidos} horário(s) de tarefa do mapa anterior não passaram na validação e não foram mantidos: declare-os de novo com --horarios=`);
  return { ...ambiente, tarefas_agendadas: tarefas };
}

// ------------------------------------------------------------ passos que são da pessoa

export const PASSOS_DA_PESSOA = [
  'Entrar na conta do Claude (login). O plugin nunca digita senha nem código.',
  'Reconectar os conectores do claude.ai (e-mail, agenda, arquivos e outros) em Configurações > Conectores (a lista que você declarou, se houver, está em `conectores`; o plugin nunca conecta).',
  'Preencher o `.env` de cada projeto a partir do `.env.example`: o valor é só da pessoa; o plugin nunca o lê nem o grava.',
  'Recriar as tarefas agendadas listadas em `tarefas_agendadas`: o mapa guarda o id, a descrição e, se você declarou, o horário (formato cron do app, sem o fuso); o texto da tarefa não fica no mapa, e o plugin nunca cria tarefa.',
  'Instalar pelo /plugin os plugins da conta (lista em `plugins_da_conta`, se declarada) e recriar os grupos da barra lateral (lista em `grupos_da_barra_lateral`, se declarada).',
  'Aprovar a confiança de cada pasta na primeira abertura (o Claude pergunta uma vez por pasta).',
  'Autorizar de novo, em `/mcp`, os servidores MCP remotos que pedem login (a autorização é da conta e não vai neste arquivo).',
];

// ------------------------------------------------------------ varredura do que será gravado

const PADROES_DE_CHAVE = [
  /\bsk-[A-Za-z0-9_-]{16,}/, /\bgh[pousr]_[A-Za-z0-9]{20,}/, /\bgithub_pat_[A-Za-z0-9_]{20,}/, /\bxox[abprs]-[A-Za-z0-9-]{10,}/, /\bAKIA[0-9A-Z]{16}\b/,
  /\bAIza[0-9A-Za-z_-]{30,}/, /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b[Bb]earer\s+[A-Za-z0-9._~+/=-]{16,}/, /:\/\/[^\s/@:]+:[^\s/@]+@/,
];
const COM_CARA_DE_CHAVE = /^[A-Za-z0-9_+=-]{32,}$/; // texto corrido e comprido, sem barra nem ponto: com letra e número é quase sempre chave

function textoComSegredo(t) {
  if (typeof t !== 'string' || t === '') return false;
  if (PADROES_DE_CHAVE.some((p) => p.test(t))) return true;
  if (COM_CARA_DE_CHAVE.test(t) && /[A-Za-z]/.test(t) && /\d/.test(t)) return true;
  return pareceSegredo(t);
}

// O id de uma tarefa agendada (o nome da pasta, já no alfabeto fechado `ID_DE_TAREFA`) dispensa SÓ a heurística do texto corrido longo (`COM_CARA_DE_CHAVE`):
// um nome longo com hífen e dígito não é chave. Os padrões de ficha conhecida (prefixos como `sk-`, `xoxb-`) e o analisador do Vigia continuam valendo.
// A mesma regra vale para MOSTRAR o id (diff do `registrar`, plano do `restaurar`): o id que passa aparece inteiro; o outro, como `visivel` mostraria.
const idDeTarefaComChave = (v) => PADROES_DE_CHAVE.some((p) => p.test(v)) || pareceSegredo(v);
const idDeTarefaValido = (v) => typeof v === 'string' && ID_DE_TAREFA.test(v) && !idDeTarefaComChave(v);
// O que não passa em `idDeTarefaValido` (um id de mapa anterior adulterado: fora do alfabeto, com ficha) NUNCA é repetido no diff: sai `(item fora do padrão)`.
export const idDeTarefaVisivel = (v) => (idDeTarefaValido(v) ? v : '(item fora do padrão)');

// Anda por todo o dado e devolve só os CAMINHOS (nomes de campo) dos valores suspeitos; o valor nunca sai daqui.
export function varrer(dado, caminho = '') {
  const achados = [];
  const visita = (v, c, chave) => {
    if (typeof v === 'string') {
      if (chave === 'versao' && /^[0-9a-f]{40,64}$/.test(v)) return; // versão de plugin que é o hash de um commit: não é segredo
      // O id de uma tarefa agendada já passou pelo alfabeto fechado `ID_DE_TAREFA` (é o nome da pasta): um id longo com hífen e dígito não é chave. A isenção é
      // SÓ deste campo, por caminho exato, só se o valor ainda bater o alfabeto, e só da heurística do texto longo (ver `idDeTarefaComChave`: os prefixos de
      // ficha conhecida continuam recusando); nenhum outro campo ganha isenção. LIMITE dito: nome de tarefa longo, sem prefixo de ficha, passa.
      if (CAMINHO_DO_ID_DE_TAREFA.test(c) && ID_DE_TAREFA.test(v)) { if (idDeTarefaComChave(v)) achados.push(c); return; }
      if (textoComSegredo(v) || (chave === 'id' && v.split(SEPARADOR_DE_ID).some(parteDeIdComCaraDeChave))) achados.push(c || '(raiz)'); // o id `nome@catálogo` também por parte
      return;
    }
    if (Array.isArray(v)) { v.forEach((x, i) => visita(x, `${c}[${i}]`, chave)); return; }
    if (ehObjeto(v)) for (const [k, x] of Object.entries(v)) visita(x, c ? `${c}.${k}` : k, k);
  };
  visita(dado, caminho);
  return achados;
}

// Se o `gitleaks` existe, passa o texto por ele. Devolve { rodou, achou, falhou }: status 0 limpo, 1 achado, qualquer outro é falha (nunca "ausente").
function conferirNoGitleaks(texto, d) {
  const tem = d.rodar('gitleaks', ['version'], { tempo: 20000 });
  if (tem.status !== 0) return { rodou: false, achou: false, falhou: tem.erro !== 'ENOENT' }; // só "não existe" é ausência; existir e falhar é `falhou`
  const pasta = mkdtempSync(join(tmpdir(), 'intoca-ambiente-'));
  try {
    const arquivo = join(pasta, 'ambiente.yaml');
    writeFileSync(arquivo, texto);
    let r = d.rodar('gitleaks', ['detect', '--no-git', '--no-banner', '--redact', '--source', arquivo], { tempo: 60000 });
    if (r.status !== 0 && r.status !== 1) r = d.rodar('gitleaks', ['dir', '--no-banner', '--redact', arquivo], { tempo: 60000 }); // versões novas
    if (r.status === 1) return { rodou: true, achou: true, falhou: false };
    return r.status === 0 ? { rodou: true, achou: false, falhou: false } : { rodou: false, achou: false, falhou: true };
  } finally {
    try { rmSync(pasta, { recursive: true, force: true }); } catch { /* o sistema limpa a pasta temporária */ }
  }
}

// Caminho absoluto de máquina que sobrou em qualquer valor do que vai ser gravado: só o nome do campo sai.
export function varrerCaminhos(dado, caminho = '') {
  const achados = [];
  const visita = (v, c) => {
    if (typeof v === 'string') { if (caminhoDeMaquina(v)) achados.push(c || '(raiz)'); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => visita(x, `${c}[${i}]`)); return; }
    if (ehObjeto(v)) for (const [k, x] of Object.entries(v)) visita(x, c ? `${c}.${k}` : k);
  };
  visita(dado, caminho);
  return achados;
}

// ------------------------------------------------------------ registrar

// O nome da máquina no arquivo é um apelido neutro derivado do hostname por hash (nunca o hostname em claro); `--maquina=<apelido>` troca.
function apelidoDaMaquina(entrada, d) {
  if (entrada.maquina !== undefined) {
    if (typeof entrada.maquina !== 'string' || !/^[A-Za-z0-9][\w.-]{0,99}$/.test(entrada.maquina)) throw new Recusa('maquina-invalida', 'o apelido da máquina precisa ter letras, números, ponto, hífen ou sublinhado (até 100 caracteres)');
    return entrada.maquina;
  }
  if (d.maquina) return String(d.maquina);
  return `maquina-${createHash('sha256').update(String(hostname())).digest('hex').slice(0, 4)}`;
}

const dataDeHoje = (agora) => { const t = agora ? agora() : new Date(); const p = (n) => String(n).padStart(2, '0'); return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`; };

function montarAmbiente(entrada, d) {
  const c = contexto(d);
  const sede = achar(entrada, d);
  const bruto = lerClaude(c, d);
  const habilitados = ehObjeto(bruto.settings.enabledPlugins) ? bruto.settings.enabledPlugins : {};
  const declarados = ehObjeto(bruto.settings.extraKnownMarketplaces) ? bruto.settings.extraKnownMarketplaces : {};
  const claude = localizarClaude(d);
  const versaoDoClaude = claude ? numeroDaVersao(primeiraLinha(d.rodar(claude, ['--version'], { tempo: 20000 }).stdout)) : null;

  const nomesDeCatalogo = [...new Set([...Object.keys(ehObjeto(bruto.catalogos) ? bruto.catalogos : {}), ...Object.keys(declarados)])].sort();
  const catalogos = nomesDeCatalogo.map((n) => catalogoDe(n, (ehObjeto(bruto.catalogos?.[n]) ? bruto.catalogos[n].source : undefined) ?? (ehObjeto(declarados[n]) ? declarados[n].source : undefined), sede, c.casa));

  const plugins = [];
  const itens = ehObjeto(bruto.instalados?.plugins) ? bruto.instalados.plugins : {};
  for (const id of Object.keys(itens).sort()) {
    const porEscopo = lista(itens[id]).filter((e) => e?.scope === ESCOPO_DO_USUARIO);
    if (porEscopo.length === 0) continue;
    plugins.push({ id, versao: typeof porEscopo[0].version === 'string' ? porEscopo[0].version : '', habilitado: habilitados[id] !== false });
  }

  const brutosMcp = { ...(ehObjeto(bruto.settings.mcpServers) ? bruto.settings.mcpServers : {}), ...bruto.mcpDoUsuario };
  const beta = entrada.argumentos_beta === true ? d.argumentosBeta : null; // BETA por execução: nunca lido do mapa nem de outro lugar
  const servidores = Object.keys(brutosMcp).sort().map((n) => servidorMcp(n, brutosMcp[n], sede, c.casa, beta));

  const perm = ehObjeto(bruto.settings.permissions) ? bruto.settings.permissions : {};
  const permissoes = { modo: typeof perm.defaultMode === 'string' && /^[A-Za-z]{1,30}$/.test(perm.defaultMode) ? perm.defaultMode : 'default', allow: lista(perm.allow).length, ask: lista(perm.ask).length, deny: lista(perm.deny).length };

  const ambiente = {
    versao: VERSAO_DO_FORMATO,
    registrado_em: { maquina: apelidoDaMaquina(entrada, d), data: dataDeHoje(d.agora), claude_code: versaoDoClaude },
    catalogos,
    plugins,
    servidores_mcp: servidores,
    hooks: hooksDoSettings(bruto.settings),
    permissoes,
    ferramentas: ferramentasDaMaquina(d, c.plataforma),
    tarefas_agendadas: tarefasDaMaquina(c.pastaClaude, bruto.avisos),
    passos_da_pessoa: PASSOS_DA_PESSOA,
  };
  return { ambiente, sede, avisosDeLeitura: bruto.avisos, contagens: { catalogos: catalogos.length, plugins: plugins.length, servidores_mcp: servidores.length, hooks: ambiente.hooks.length, ferramentas: ambiente.ferramentas.length, tarefas_agendadas: ambiente.tarefas_agendadas.length } };
}

// As listas declaradas entram antes de `passos_da_pessoa` (a ordem das seções no arquivo fica estável): a da linha, se veio; senão a do mapa anterior,
// revalidada (a que não passa sai, com aviso). Lista que nunca foi declarada não aparece.
function comListasDeclaradas(ambiente, declaradas, anterior, avisos) {
  const { passos_da_pessoa: passos, ...resto } = ambiente;
  const saida = { ...resto };
  for (const def of LISTAS_DECLARADAS) {
    if (Object.hasOwn(declaradas, def.secao)) { saida[def.secao] = declaradas[def.secao]; continue; }
    if (!ehObjeto(anterior) || anterior[def.secao] === undefined) continue;
    const r = validarLista(def, anterior[def.secao]);
    if (r.motivo) avisos.push(`a lista ${def.secao} do mapa anterior não passou na validação (${r.motivo}) e não foi mantida: declare-a de novo com --${def.opcao}=`);
    else saida[def.secao] = r.lista;
  }
  saida.passos_da_pessoa = passos;
  return saida;
}

const CABECALHO = [
  '# Mapa do ambiente do Claude desta pessoa (InToca Sede): o mínimo para o plugin refazê-lo numa máquina nova.',
  '# Gerado por `/intoca:ambiente registrar`. Valores de env e de cabeçalho nunca entram (só os nomes); argumentos de servidor MCP não entram (só o número deles); sem caminho de máquina. Confira o diff antes do commit.',
  '# Tarefas agendadas: o id, a descrição e, se a pessoa declarou, o horário em formato cron do app, sem o fuso (nunca o texto da tarefa). Conectores, plugins da conta e grupos: listas que a pessoa declarou.',
  '# Não edite à mão sem conferir `docs/ambiente.md`.',
  '',
].join('\n');
const CABECALHO_BETA = [
  '# Mapa do ambiente do Claude desta pessoa (InToca Sede): o mínimo para o plugin refazê-lo numa máquina nova.',
  '# Gerado por `/intoca:ambiente registrar --argumentos-beta`: os argumentos de servidor MCP passaram pela mascaragem BETA, que não foi totalmente testada (limites em `docs/ambiente-argumentos-beta.md`).',
  '# Valores de env e de cabeçalho nunca entram (só os nomes); sem caminho de máquina. Confira o diff antes do commit. Não edite à mão sem conferir `docs/ambiente.md`.',
  '# Tarefas agendadas: o id, a descrição e, se a pessoa declarou, o horário em formato cron do app, sem o fuso (nunca o texto da tarefa). Conectores, plugins da conta e grupos: listas que a pessoa declarou.',
  '',
].join('\n');

export function textoDoAmbiente(ambiente, { beta = false } = {}) {
  return `${beta ? CABECALHO_BETA : CABECALHO}${emitirYaml(ambiente).join('\n')}\n`;
}

// O aviso do BETA, dito à pessoa ANTES do "sim" (e em toda saída do `registrar --argumentos-beta`).
export const AVISO_BETA = 'BETA, não foi totalmente testada: com --argumentos-beta os argumentos dos servidores MCP vão para o mapa (que mora no Git) depois de uma mascaragem que esconde o que parece segredo por estrutura, sem garantia. '
  + 'Limites conhecidos, que saem copiados: palavra solta sem opção na frente (`servidor admin senha123`), `user:pass`, opção sensível seguida de outra opção (`--api-key --token-ABC123`: o nome da segunda sai), '
  + '`pacote@versão` com um segredo em minúsculas no lugar do nome, e trecho curto de caminho de URL dentro de um argumento. A varredura do registrar (padrões de chave e, se existir, o gitleaks) continua como rede, mas é heurística. '
  + 'Sem a opção, nenhum argumento entra no mapa. Detalhes em docs/ambiente-argumentos-beta.md.';

// Compara dois ambientes e devolve frases curtas (nomes e versões; nada que a varredura não tenha liberado).
export function diferencasEntre(antes, depois) {
  const frases = [];
  const porChave = (lst, chave) => new Map(lista(lst).map((x) => [x?.[chave], x]));
  for (const [secao, chave, rotulo] of [['catalogos', 'nome', 'catálogo'], ['plugins', 'id', 'plugin'], ['servidores_mcp', 'nome', 'servidor MCP'], ['hooks', 'nome', 'hooks'], ['ferramentas', 'nome', 'ferramenta'], ['tarefas_agendadas', 'id', 'tarefa agendada']]) {
    const a = porChave(antes?.[secao], chave);
    const b = porChave(depois?.[secao], chave);
    const mostra = secao === 'tarefas_agendadas' ? idDeTarefaVisivel : (k) => visivel(k, 60); // o id de tarefa pela mesma regra da varredura
    const semHorario = (x) => { if (secao !== 'tarefas_agendadas' || !ehObjeto(x)) return x; const { horario, ...resto } = x; return resto; }; // o horário tem frase própria (abaixo)
    for (const [k, v] of b) {
      if (!a.has(k)) frases.push(`${['tarefas_agendadas', 'ferramentas'].includes(secao) ? 'nova' : 'novo'} ${rotulo}: ${mostra(k)}`);
      else if (JSON.stringify(semHorario(a.get(k))) !== JSON.stringify(semHorario(v))) frases.push(`${rotulo} mudou: ${mostra(k)}${secao === 'plugins' && a.get(k).versao !== v.versao ? ` (${versaoVisivel(a.get(k).versao)} → ${versaoVisivel(v.versao)})` : ''}`);
    }
    for (const k of a.keys()) if (!b.has(k)) frases.push(`${rotulo} saiu: ${mostra(k)}`);
    if (secao === 'tarefas_agendadas') { // o horário: entrou, mudou ou saiu (só a forma que passa no padrão é repetida; do mapa anterior adulterado, nunca o texto)
      const cron = (x) => (cronValido(x) ? x : '(horário fora do padrão)');
      for (const [k, v] of b) {
        const ha = a.get(k)?.horario;
        const hb = v?.horario;
        if (JSON.stringify(ha) === JSON.stringify(hb)) continue;
        if (ha === undefined) frases.push(`horário da tarefa agendada ${mostra(k)}: entrou (${cron(hb)})`);
        else if (hb === undefined) frases.push(`horário da tarefa agendada ${mostra(k)}: saiu`);
        else frases.push(`horário da tarefa agendada ${mostra(k)}: mudou (${cron(ha)} → ${cron(hb)})`);
      }
    }
  }
  // Listas de nomes: entrou, saiu e, nos grupos, a ordem. O item que não passa na lista de permissão (de um mapa anterior adulterado) nunca é repetido.
  const nomeDoItem = (def, k) => (def.item(k) === null && !textoComSegredo(k) ? k : '(item fora do padrão)');
  for (const def of LISTAS_DECLARADAS) {
    const a = lista(antes?.[def.secao]).filter((x) => typeof x === 'string');
    const b = lista(depois?.[def.secao]).filter((x) => typeof x === 'string');
    for (const k of b) if (!a.includes(k)) frases.push(`novo ${def.rotulo}: ${nomeDoItem(def, k)}`);
    for (const k of a) if (!b.includes(k)) frases.push(`${def.rotulo} saiu: ${nomeDoItem(def, k)}`);
    if (a.length === b.length && a.every((k) => b.includes(k)) && JSON.stringify(a) !== JSON.stringify(b)) frases.push(`a ordem da lista ${def.secao} mudou`);
  }
  if (JSON.stringify(antes?.permissoes) !== JSON.stringify(depois?.permissoes)) frases.push('permissões mudaram (modo ou contagem)');
  if (JSON.stringify(antes?.passos_da_pessoa) !== JSON.stringify(depois?.passos_da_pessoa)) frases.push('lista de passos da pessoa atualizada');
  if ((antes?.registrado_em?.claude_code ?? null) !== (depois?.registrado_em?.claude_code ?? null)) frases.push(`Claude Code: ${antes?.registrado_em?.claude_code == null ? '?' : versaoVisivel(antes.registrado_em.claude_code)} → ${depois?.registrado_em?.claude_code ?? '?'}`);
  return frases;
}

function lerAmbienteGravado(arquivo) {
  if (!existsSync(arquivo)) return null;
  if (statSync(arquivo).size > LIMITE_DO_ARQUIVO) throw new Recusa('ambiente-grande', 'o ambiente.yaml é grande demais para ser dele (limite de 256 KB): nada foi lido');
  const bruto = readFileSync(arquivo);
  return { ambiente: lerYaml(bruto.toString('utf8')), hash: createHash('sha256').update(bruto).digest('hex') };
}

function registrar(entrada, d) {
  const beta = entrada.argumentos_beta === true;
  if (beta && typeof d.argumentosBeta !== 'function') throw new Recusa('beta-nao-carregado', 'a opção --argumentos-beta pede o módulo da mascaragem BETA, que não foi carregado: rode pela linha de comando (node ambiente.mjs registrar --argumentos-beta). Nada foi lido nem gravado');
  const declaradas = listasDaEntrada(entrada); // antes de ler qualquer coisa: lista com item inválido recusa a linha inteira
  const horariosEmItens = horariosDaEntrada(entrada); // o mesmo para a linha de horários (só a forma; que a tarefa existe, só depois de ler a máquina)
  const montado = montarAmbiente(entrada, d);
  const horarios = horariosEmItens === undefined ? null : horariosDeclarados(horariosEmItens, montado.ambiente.tarefas_agendadas);
  const { sede, avisosDeLeitura, contagens } = montado;
  const bruto = entrada.saida !== undefined ? entrada.saida : (sede ? join(sede, ARQUIVO_NA_SEDE) : null);
  const destino = bruto === null ? null : caminhoPermitido(bruto, sede); // o destino de sempre passa pelo mesmo portão: links e nome
  if (!destino) throw new Recusa('sem-sede', 'não achei a sede: o ambiente.yaml mora em <sede>/diretoria. Rode /intoca:comecar para criar ou registrar a sede (ou entre na pasta dela) e tente de novo');
  const anterior = lerAmbienteGravado(destino)?.ambiente ?? null;
  const avisosDasListas = [];
  const ambiente = comHorarios(comListasDeclaradas(montado.ambiente, declaradas, anterior, avisosDasListas), horarios, anterior, avisosDasListas);
  for (const def of LISTAS_DECLARADAS) if (Array.isArray(ambiente[def.secao])) contagens[def.secao] = ambiente[def.secao].length;
  const comHorario = ambiente.tarefas_agendadas.filter((t) => t.horario !== undefined).length;
  if (comHorario > 0) contagens.horarios = comHorario;
  const texto = textoDoAmbiente(ambiente, { beta });
  const achados = varrer(ambiente);
  if (achados.length > 0) {
    // O id de uma tarefa agendada é o NOME DA PASTA dela: a saída certa é renomear a pasta, não "usar uma variável de ambiente" (e o nome nunca é repetido).
    const daTarefa = achados.filter((c) => CAMINHO_DO_ID_DE_TAREFA.test(c));
    const dosOutros = achados.filter((c) => !CAMINHO_DO_ID_DE_TAREFA.test(c));
    const conselhos = [];
    if (dosOutros.length > 0) conselhos.push('O valor não é mostrado: tire-o da fonte (use uma variável de ambiente) e registre de novo.');
    if (daTarefa.length > 0) conselhos.push(`${dosOutros.length > 0 ? 'Quanto aos campos tarefas_agendadas[N].id: ' : ''}o NOME DA PASTA de uma tarefa agendada parece uma ficha (um nome que só começa como uma ficha, o de uma biblioteca por exemplo, é um falso positivo possível): renomeie a pasta dessa tarefa, ou deixe a tarefa de fora do mapa, e registre de novo; o nome não é mostrado.`);
    throw new Recusa('segredo-na-varredura', `a varredura achou algo com cara de segredo em ${achados.length} campo(s); nada foi gravado. Os campos: ${achados.join(', ')}. ${conselhos.join(' ')}`, { campos: achados });
  }
  const caminhos = varrerCaminhos(ambiente);
  if (caminhos.length > 0) throw new Recusa('caminho-de-maquina', `sobrou caminho de máquina em ${caminhos.length} campo(s); nada foi gravado. Os campos: ${caminhos.join(', ')}`, { campos: caminhos });
  const leaks = conferirNoGitleaks(texto, d);
  if (leaks.achou) throw new Recusa('segredo-no-gitleaks', 'o gitleaks achou algo com cara de segredo no que seria gravado; nada foi gravado. O valor não é mostrado');
  const mudancas = anterior ? diferencasEntre(anterior, ambiente) : ['primeiro registro: o arquivo ainda não existia'];
  const base = { ok: true, acao: 'registrar', criados: [], jaExistiam: [], erros: [], arquivo: destino, contagens, gitleaks: leaks.rodou ? 'limpo' : (leaks.falhou ? 'falhou' : 'ausente'), ...(leaks.falhou ? { avisos: ['o gitleaks existe mas falhou ao rodar: a varredura do próprio script passou, mas a conferência do gitleaks não aconteceu. Diga isso à pessoa.'] } : {}), sedeAchada: Boolean(sede), mudancas, ...(beta ? { argumentos_beta: true, aviso_beta: AVISO_BETA } : {}) };
  const avisosTotais = [...(base.avisos ?? []), ...avisosDeLeitura, ...avisosDasListas];
  if (avisosTotais.length > 0) base.avisos = avisosTotais;
  if (anterior && mudancas.length === 0) return { ...base, estado: 'sem-mudancas', aviso: 'O ambiente.yaml já está igual ao da máquina. Nada foi gravado.' };
  if (entrada.confirmado !== true) return { ...base, estado: 'aguardando-confirmacao', texto_a_gravar: texto, aviso: beta ? 'Nada foi gravado. ANTES do "sim", diga à pessoa o `aviso_beta` (é BETA, não foi totalmente testada, e os limites conhecidos); depois mostre o `texto_a_gravar` (palavra por palavra; no mínimo as seções servidores_mcp e plugins) e as mudanças e, só com o "sim" dela, rode de novo com --confirmado --argumentos-beta.' : 'Nada foi gravado. Mostre à pessoa o `texto_a_gravar` (o que vai para o arquivo, palavra por palavra; no mínimo as seções servidores_mcp e plugins) e as mudanças e, só com o "sim" dela, rode de novo com --confirmado.' };
  mkdirSync(dirname(destino), { recursive: true });
  const provisorio = `${destino}.intoca-novo`;
  rmSync(provisorio, { force: true }); // um link deixado com este nome seria seguido pela escrita: sai o link (nunca o alvo) e o arquivo novo só é criado se o nome estiver livre
  writeFileSync(provisorio, texto, { flag: 'wx' });
  renameSync(provisorio, destino);
  return { ...base, estado: 'gravado', criados: anterior ? [] : [destino], jaExistiam: anterior ? [destino] : [], proximo: beta
    ? 'Confira o diff e faça o commit na sede, como de costume. Os argumentos dos servidores MCP entraram pela mascaragem BETA, que não foi totalmente testada: uma palavra solta, `user:pass` ou outra forma dos limites conhecidos sai copiada; leia o diff linha por linha antes de commitar. O próximo registrar sem a opção tira os argumentos de novo.'
    : 'Confira o diff e faça o commit na sede, como de costume. O arquivo guarda só nomes de variáveis e de cabeçalhos e nenhum argumento de servidor MCP (só o número deles); ainda assim, leia o diff antes de commitar.' };
}

// ------------------------------------------------------------ restaurar: o que vem do arquivo é hostil até a validação
// O `ambiente.yaml` mora no Git e pode ter sido alterado por quem não é a pessoa. Nada dele vira comando sem passar por um padrão
// estrito; item que não passa vira passo `recusada` no plano, com o motivo, e nunca é executado. O que o script EXECUTA vem de tabelas
// fixas deste arquivo (instalação das ferramentas, hooks conhecidos) e de valores validados (plugin, catálogo, servidor remoto).
// Texto do arquivo que aparece na saída passa por `visivel`: sem caractere de controle, curto e sem cara de segredo.

const NOME_RE = /^[A-Za-z0-9][\w.-]{0,99}$/;
const PLUGIN_ID_RE = /^(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9._-]{0,99}@[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/; // sem `..`; só ASCII e um `@` ASCII: `＠` (largura total) e letras parecidas não passam
// Parte de um id (nome ou catálogo): o teste de chave vale também sem os pontos, porque o de texto corrido não aceita `.` (uma chave com pontos no meio passava).
// Uma parte do id (`nome` ou `catálogo`). Os pontos no meio de uma chave (`Ab1.Cd2.…`) escondiam o teste de texto corrido; sem os pontos, só vale quando sobra algo com cara de chave de
// verdade: maiúscula, minúscula e número juntos. Um nome legítimo com pontos (`com.empresa.produto.plugin.integracao.v2`) é minúsculo e passa.
const parteDeIdComCaraDeChave = (p) => {
  if (textoComSegredo(p)) return true;
  if (!p.includes('.')) return false;
  const junto = p.replace(/\./g, '');
  if (PADROES_DE_CHAVE.some((r) => r.test(junto)) || pareceSegredo(junto)) return true;
  return COM_CARA_DE_CHAVE.test(junto) && /[A-Z]/.test(junto) && /[a-z]/.test(junto) && /\d/.test(junto);
};
const SEPARADOR_DE_ID = /[@＠]/; // o `@` e o parecido de largura total: a varredura de chave olha cada parte, nunca o id inteiro
const GITHUB_RE = /^[A-Za-z0-9_][\w.-]{0,99}\/[A-Za-z0-9_][\w.-]{0,99}$/;
const GIT_SSH_RE = /^git@[A-Za-z0-9][A-Za-z0-9.-]{0,99}:[A-Za-z0-9_~][\w.~/-]{0,199}$/; // host e caminho não começam por "-" nem "."; sem ".." no caminho (ver `gitSshOk`)
export const gitSshOk = (v) => typeof v === 'string' && GIT_SSH_RE.test(v) && !v.split(':')[1].split('/').includes('..');
const VARIAVEL_RE = /^[A-Za-z_][\w-]{0,99}$/;
const VERSAO_MINIMA_RE = /^\d+(?:\.\d+){0,2}$/;
const TIPOS_DE_CATALOGO = new Set(['github', 'git', 'pasta_da_sede', 'arquivo_da_sede', 'pasta_da_maquina', 'arquivo_da_maquina']);

function visivel(v, max = 80) {
  const t = typeof v === 'string' ? v : (v === null || v === undefined ? '' : `(${typeof v})`);
  const limpo = t.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').trim();
  if (limpo === '') return '(vazio)';
  if (textoComSegredo(limpo) || limpo.split(SEPARADOR_DE_ID).some(parteDeIdComCaraDeChave)) return '(omitido: parecia um segredo)';
  return limpo.length > max ? `${limpo.slice(0, max)}…` : limpo;
}

// Origem relativa à sede, sem escapar dela: sem `..`, sem unidade, sem barra invertida, sem começar por `-`, e o resultado fica dentro da sede.
function origemDentroDaSede(origem, sede) {
  if (!sede || typeof origem !== 'string' || origem === '' || origem.length > 300) return null;
  if (origem.startsWith('-') || /[\\:\u0000-\u001f]/.test(origem) || origem.startsWith('/') || origem.includes('//')) return null;
  const partes = origem.split('/');
  if (partes.some((p) => p === '..' || p === '')) return null;
  const destino = resolve(sede, origem);
  if (!dentro(sede, destino)) return null;
  // Link simbólico (ou junção) dentro da sede que aponta para fora dela: o caminho real, se existe, também tem de ficar dentro da sede.
  try {
    if (existsSync(destino) && !dentro(realpathSync.native(sede), realpathSync.native(destino))) return null;
  } catch { return null; }
  return destino;
}

function origemGitSegura(origem) {
  if (typeof origem !== 'string') return null;
  if (gitSshOk(origem)) return origem;
  const u = urlSegura(origem);
  if (!u || u.ajuste || !u.url.startsWith('https://') || !/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?\/[\w.~/-]+$/.test(u.url)) return null;
  return u.url;
}

// O comando que o plano mostra é o que roda, palavra por palavra: nada é mascarado nem cortado (todos os valores já passaram pelo padrão estrito, e o que parece
// chave ou segredo foi RECUSADO antes, em `montarPlano`). Um campo que a pessoa precisa reconhecer aparece em claro ou não entra no plano.
const textoDoComando = (prog, args) => [prog, ...args].map((p) => (/\s/.test(p) ? `"${p}"` : p)).join(' ');
const pareceChave = (v) => typeof v === 'string' && textoComSegredo(v);
const RECUSA_DE_CHAVE = 'o campo parece uma chave ou um segredo e não pode aparecer no plano: nada dele foi usado';
const INSTALA_DA_SALA = 'instalar-sala animada (hooks)';

// ------------------------------------------------------------ restaurar: o que a máquina já tem

function estadoDaMaquina(c, bruto, d, claude) {
  const catalogosPresentes = new Set(Object.keys(ehObjeto(bruto.catalogos) ? bruto.catalogos : {}));
  const plugins = new Map();
  for (const [id, itens] of Object.entries(ehObjeto(bruto.instalados?.plugins) ? bruto.instalados.plugins : {})) {
    const u = lista(itens).find((e) => e?.scope === ESCOPO_DO_USUARIO);
    if (u) plugins.set(id, String(u.version ?? ''));
  }
  const servidores = new Set([...Object.keys(ehObjeto(bruto.settings.mcpServers) ? bruto.settings.mcpServers : {}), ...Object.keys(bruto.mcpDoUsuario)]);
  const hooks = new Set(hooksDoSettings(bruto.settings).map((h) => h.nome));
  const ferramentas = new Map();
  for (const f of FERRAMENTAS) ferramentas.set(f.nome, lerFerramenta(d, f));
  // As opcionais só são sondadas se o arquivo as cita (no passo 6 do plano): um mapa sem elas não faz rodar `ffmpeg` nem `python`.
  const tarefas = new Set(pastasDeTarefas(c.pastaClaude).map((t) => t.id));
  return { catalogosPresentes, plugins, servidores, hooks, ferramentas, tarefas, claude };
}

function comandoDaTabela(gerenciador, nome) {
  if (!gerenciador || !Object.hasOwn(INSTALACAO, gerenciador)) return null;
  const tabela = INSTALACAO[gerenciador];
  return Object.hasOwn(tabela, nome) ? tabela[nome] : null;
}

// Nada do texto do arquivo vai para a saída como frase: os motivos são frases fixas deste script e só nomes validados (padrão estrito) entram nelas.
const VERSAO_RE = /^[\w.+-]{1,40}$/;
const versaoVisivel = (v) => (typeof v === 'string' && VERSAO_RE.test(v) ? v : '(inválida)');

function montarPlano(ambiente, maquina, c, sede, d) {
  const passos = [];
  const diferencas = [];
  const casa = c.casa;
  const gerenciador = acharGerenciador(d, c.plataforma);
  const novo = (p) => passos.push({ n: passos.length + 1, recusada: false, ...p });
  // Item inválido: o alvo é só o número da entrada na seção (nunca o texto do arquivo) e o motivo é uma frase fixa.
  const recusa = (tipo, indice, motivo) => novo({ tipo, alvo: indice < 0 ? '(seção)' : `entrada ${indice + 1}`, pessoa: false, recusada: true, comando: null, motivo });
  const itens = (secao, rotulo) => {
    const v = ambiente[secao];
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v)) { recusa(rotulo, -1, `a seção ${rotulo} do arquivo não é uma lista: nada dela foi usado`); return []; }
    return v;
  };

  // 0. Sem o programa do Claude nada do resto é possível: é o primeiro passo, e é da pessoa.
  if (!maquina.claude) {
    novo({ tipo: 'claude', alvo: 'Claude Code', pessoa: true, comando: null, motivo: 'o programa `claude` não está nesta máquina: instale o Claude Code pelo instalador oficial, abra uma vez e rode /intoca:ambiente de novo' });
    return { passos, diferencas };
  }

  // 1. Ferramentas que faltam: só os comandos da tabela fixa deste script, por nome conhecido e gerenciador detectado. As opcionais ficam para o fim (passo 6).
  const opcionaisDoArquivo = [];
  for (const [i, f] of itens('ferramentas', 'ferramenta').entries()) {
    if (!ehObjeto(f) || typeof f.nome !== 'string' || !NOME_RE.test(f.nome)) { recusa('ferramenta', i, 'entrada de ferramenta inválida (o nome não segue o padrão)'); continue; }
    if (pareceChave(f.nome)) { recusa('ferramenta', i, RECUSA_DE_CHAVE); continue; }
    const opcional = FERRAMENTAS_OPCIONAIS.find((x) => x.nome === f.nome);
    if (opcional) { opcionaisDoArquivo.push(opcional); continue; }
    if (!FERRAMENTAS.some((x) => x.nome === f.nome)) {
      novo({ tipo: 'ferramenta', alvo: f.nome, pessoa: true, comando: null, motivo: `${f.nome} não está entre as ferramentas que o plugin sabe conferir e instalar: instale à mão (o que o arquivo sugere para ela nunca é executado nem repetido aqui)` });
      continue;
    }
    const minima = typeof f.versao_minima === 'string' || typeof f.versao_minima === 'number' ? String(f.versao_minima) : '';
    const achada = maquina.ferramentas.get(f.nome);
    if (achada) {
      if (VERSAO_MINIMA_RE.test(minima) && Number(achada.versao.split('.').slice(0, minima.includes('.') ? 2 : 1).join('.')) < Number(minima)) {
        diferencas.push({ tipo: 'ferramenta', alvo: f.nome, arquivo: `>= ${minima}`, maquina: achada.versao, acao: 'nada foi alterado: atualize à mão se precisar' });
      }
      continue;
    }
    const comando = comandoDaTabela(gerenciador, f.nome);
    const executavel = Boolean(comando) && !/\bsudo\b/.test(comando);
    novo({ tipo: 'ferramenta', alvo: f.nome, pessoa: !executavel, comando, exec: executavel ? comando.split(/\s+/) : null,
      motivo: executavel ? `falta ${f.nome} (mínimo ${VERSAO_MINIMA_RE.test(minima) ? minima : '?'})` : `falta ${f.nome} e o comando pede senha de administrador ou não existe para este sistema: instale à mão` });
  }

  // 2. Catálogos que faltam. `origem` aparece no passo para a pessoa comparar com o que reconhece: a validação confere a FORMA, não a confiança.
  const catalogosDoPlano = new Set();
  for (const [i, k] of itens('catalogos', 'catalogo').entries()) {
    if (!ehObjeto(k) || typeof k.nome !== 'string' || !NOME_RE.test(k.nome)) { recusa('catalogo', i, 'entrada de catálogo inválida (o nome não segue o padrão)'); continue; }
    if (maquina.catalogosPresentes.has(k.nome)) continue;
    if (pareceChave(k.nome)) { recusa('catalogo', i, RECUSA_DE_CHAVE); continue; }
    if (typeof k.tipo !== 'string' || !TIPOS_DE_CATALOGO.has(k.tipo)) { recusa('catalogo', i, 'tipo de origem de catálogo desconhecido'); continue; }
    let origem = null;
    let invalida = null;
    let pessoa = null;
    if (k.tipo === 'github') {
      if (typeof k.origem === 'string' && GITHUB_RE.test(k.origem)) origem = k.origem; else invalida = 'origem fora do padrão dono/nome do GitHub';
    } else if (k.tipo === 'git') {
      origem = origemGitSegura(k.origem);
      if (!origem) invalida = 'origem git fora do padrão (só https:// ou git@, sem usuário, senha, parâmetros nem caracteres estranhos)';
    } else if (k.tipo.endsWith('_da_sede')) {
      if (!sede) pessoa = 'este catálogo é uma pasta da sede e a sede não foi achada nesta máquina: clone a sede à mão (não há sincronização automática) e tente de novo';
      else { origem = origemDentroDaSede(k.origem, sede); if (!origem) invalida = 'origem de pasta da sede que sai da sede, é absoluta ou começa com "-"'; }
    } else {
      pessoa = 'este catálogo é uma pasta que só existia na máquina antiga: diga onde ele está agora e adicione com `claude plugin marketplace add <pasta>` (o plugin nunca executa um caminho vindo do arquivo)';
    }
    if (invalida) { recusa('catalogo', i, invalida); continue; }
    // Origem que passou na forma mas parece chave ou segredo: RECUSADA, nunca mascarada (a pessoa só aprova o que lê em claro).
    if (origem && pareceChave(k.tipo.endsWith('_da_sede') ? k.origem : origem)) { recusa('catalogo', i, RECUSA_DE_CHAVE); continue; }
    catalogosDoPlano.add(k.nome);
    if (pessoa) { novo({ tipo: 'catalogo', alvo: k.nome, pessoa: true, comando: null, motivo: pessoa }); continue; }
    const exec = ['claude', 'plugin', 'marketplace', 'add', '--', origem];
    const mostrada = k.tipo.endsWith('_da_sede') ? `pasta da sede: ${k.origem}` : origem;
    novo({ tipo: 'catalogo', alvo: k.nome, pessoa: false, comando: textoDoComando(exec[0], exec.slice(1)), exec, origem: mostrada, origem_nova: true, motivo: `falta o catálogo ${k.nome}: confira que a origem é a que você reconhece` });
  }

  // 3. Plugins que faltam (e diferenças dos que já existem: só mostradas).
  for (const [i, p] of itens('plugins', 'plugin').entries()) {
    if (!ehObjeto(p) || typeof p.id !== 'string' || !PLUGIN_ID_RE.test(p.id)) { recusa('plugin', i, 'id de plugin fora do padrão nome@catálogo (só letras, números, ponto, hífen e sublinhado, e um único @ simples)'); continue; }
    const [nomeDoPlugin, catalogo] = p.id.split('@');
    if (parteDeIdComCaraDeChave(nomeDoPlugin) || parteDeIdComCaraDeChave(catalogo) || pareceChave(p.id)) { recusa('plugin', i, RECUSA_DE_CHAVE); continue; } // por parte: o `@` no meio escondia a chave do teste de texto corrido
    const versao = typeof p.versao === 'string' ? p.versao : '';
    const atual = maquina.plugins.get(p.id);
    if (atual !== undefined) {
      if (versao && atual !== versao) diferencas.push({ tipo: 'plugin', alvo: p.id, arquivo: versaoVisivel(versao), maquina: atual, acao: 'nada foi alterado: a versão instalada fica como está' });
      continue;
    }
    const conhecido = maquina.catalogosPresentes.has(catalogo) || catalogosDoPlano.has(catalogo);
    const exec = ['claude', 'plugin', 'install', '--', p.id];
    // O arquivo registra o plugin como desabilitado: o plano DESABILITA depois de instalar, e o segundo comando aparece inteiro (no `comando`, no `motivo` e no hash).
    const depois = p.habilitado === false ? ['claude', 'plugin', 'disable', '--', p.id] : null;
    const comando = depois ? `${textoDoComando(exec[0], exec.slice(1))} && ${textoDoComando(depois[0], depois.slice(1))}` : textoDoComando(exec[0], exec.slice(1));
    novo({ tipo: 'plugin', alvo: p.id, versao, habilitado: p.habilitado !== false, pessoa: false, comando, exec, ...(depois ? { exec_depois: depois } : {}), catalogo, catalogo_no_plano: conhecido, origem_nova: true,
      motivo: `falta o plugin ${p.id} (versão registrada ${versaoVisivel(versao || '?')}; o Claude instala a que o catálogo oferece)${depois ? `. Como o arquivo o registra desabilitado, o plano também o DESABILITA depois de instalar: ${textoDoComando(depois[0], depois.slice(1))}` : ''}${conhecido ? '' : '. ATENÇÃO: o catálogo deste plugin não está na máquina nem neste plano; confira se você o reconhece'}` });
  }

  // 4. Hooks que faltam. Só o que a tabela fixa sabe refazer roda; o `refazer` do arquivo é informativo e nunca decide.
  const configEsperada = casa ? norm(join(casa, '.claude')) : null;
  for (const [i, h] of itens('hooks', 'hooks').entries()) {
    if (!ehObjeto(h) || typeof h.nome !== 'string' || !NOME_RE.test(h.nome)) { recusa('hooks', i, 'entrada de hooks inválida (o nome não segue o padrão)'); continue; }
    if (maquina.hooks.has(h.nome)) continue;
    if (pareceChave(h.nome)) { recusa('hooks', i, RECUSA_DE_CHAVE); continue; }
    const conhecido = HOOKS_CONHECIDOS.find((k) => k.nome === h.nome);
    if (conhecido?.refazer === 'instalar-sala animada com hooks') {
      if (!configEsperada || norm(c.pastaClaude) !== configEsperada) {
        novo({ tipo: 'hooks', alvo: h.nome, pessoa: true, comando: null, motivo: `faltam os hooks ${h.nome}, mas o instalador da sala grava na pasta .claude do usuário e esta sessão usa outra pasta do Claude: refaça os hooks pela sala animada, numa sessão com a pasta padrão` });
      } else {
        novo({ tipo: 'hooks', alvo: h.nome, pessoa: false, comando: INSTALA_DA_SALA, exec: null, interno: 'sala-animada', altera: 'settings.json do Claude (regrava os hooks da sala animada; o instalador guarda uma cópia de segurança ao lado e desfaz se falhar) e executa código do repositório da sala animada que ele baixa', motivo: `faltam os hooks ${h.nome}: este passo ALTERA o settings.json do Claude (regrava os hooks da sala animada, com cópia de segurança ao lado) e EXECUTA código do repositório da sala animada que o instalador dela baixa (clone, uv sync e hooks-install); só roda com o seu sim` });
      }
    } else {
      novo({ tipo: 'hooks', alvo: h.nome, pessoa: true, comando: null, motivo: `faltam os hooks ${h.nome}: refaça pelo ${conhecido?.como ?? 'instalador do programa que os criou'}` });
    }
  }

  // 5. Servidores MCP que faltam. Servidor de comando local (stdio) nunca roda a partir do arquivo: a pessoa lê o `comando` no próprio arquivo.
  for (const [i, s] of itens('servidores_mcp', 'mcp').entries()) {
    if (!ehObjeto(s) || typeof s.nome !== 'string' || !NOME_RE.test(s.nome)) { recusa('mcp', i, 'entrada de servidor MCP inválida (o nome não segue o padrão)'); continue; }
    if (maquina.servidores.has(s.nome)) continue;
    if (pareceChave(s.nome)) { recusa('mcp', i, RECUSA_DE_CHAVE); continue; }
    const tipo = typeof s.tipo === 'string' ? s.tipo : 'stdio';
    const variaveis = lista(s.variaveis).filter((v) => typeof v === 'string' && VARIAVEL_RE.test(v));
    const cabecalhos = lista(s.cabecalhos).filter((v) => typeof v === 'string' && VARIAVEL_RE.test(v));
    const precisa = [];
    if (variaveis.length > 0) precisa.push(`as variáveis ${variaveis.join(', ')}`);
    if (cabecalhos.length > 0) precisa.push(`os cabeçalhos ${cabecalhos.join(', ')}`);
    if (s.precisa_ajuste === true && precisa.length === 0) precisa.push('um valor ou caminho que era só desta máquina');
    if (tipo === 'stdio') {
      novo({ tipo: 'mcp', alvo: s.nome, pessoa: true, comando: null, motivo: `falta o servidor MCP ${s.nome}: ele roda um programa local e o plugin nunca executa comando vindo do arquivo. Se você o reconhece, leia o campo comando dele no ambiente.yaml e adicione à mão com \`claude mcp add\` (se o campo comando estiver <omitido>, o comando não ficou no mapa: tire-o da documentação do servidor); os argumentos não ficam no mapa (o arquivo diz só quantos eram, em argumentos_omitidos): acrescente-os pela documentação do servidor, ou leia o campo argumentos se o mapa tem esse campo (os mapas da 1.3.1 e os gerados com a opção BETA --argumentos-beta)${precisa.length ? `; faltam ainda ${precisa.join(' e ')} (os valores nunca ficam no arquivo)` : ''}` });
      continue;
    }
    if (tipo !== 'http' && tipo !== 'sse') { recusa('mcp', i, 'tipo de servidor MCP desconhecido'); continue; }
    const u = urlSegura(s.url);
    if (!u || u.ajuste || !u.url.startsWith('https://') || u.url !== s.url || !/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[\w.~/-]*)?$/.test(u.url)) {
      novo({ tipo: 'mcp', alvo: s.nome, pessoa: true, comando: null, motivo: `falta o servidor MCP ${s.nome}: o endereço não ficou registrado inteiro de forma segura (um trecho do caminho fora da lista de permissão foi omitido, ou ele precisa de parâmetro); informe-o à mão` });
      continue;
    }
    if (pareceChave(u.url)) { recusa('mcp', i, RECUSA_DE_CHAVE); continue; }
    if (precisa.length > 0 || s.precisa_ajuste === true) {
      novo({ tipo: 'mcp', alvo: s.nome, pessoa: true, comando: null, motivo: `falta o servidor MCP ${s.nome}: a pessoa informa ${precisa.join(' e ')}; os valores nunca ficam no arquivo` });
      continue;
    }
    const exec = ['claude', 'mcp', 'add', '-s', 'user', '--transport', tipo, '--', s.nome, u.url];
    novo({ tipo: 'mcp', alvo: s.nome, pessoa: false, comando: textoDoComando(exec[0], exec.slice(1)), exec, origem: u.url, origem_nova: true, motivo: `falta o servidor MCP remoto ${s.nome}: confira que o endereço é o que você reconhece` });
  }

  // 6. Ferramentas opcionais que faltam: sempre passo da pessoa, com o `instalar` da tabela fixa deste script (o do arquivo nunca é usado nem repetido).
  for (const f of new Set(opcionaisDoArquivo)) {
    if (detectarOpcional(d, f)) continue; // a sonda é da tabela fixa (o nome do arquivo só escolhe a linha dela)
    const como = instalarOpcional(f, gerenciador);
    novo({ tipo: 'ferramenta', alvo: f.nome, pessoa: true, comando: null, motivo: `falta ${f.nome} (opcional; mínimo ${f.versao_minima}): o plugin nunca a instala. ${como ? `Instale à mão: ${como}` : 'Instale à mão pelo instalador oficial dela'}${f.nota ? `. Atenção: ${f.nota}` : ''}` });
  }

  // 7. Tarefas agendadas que faltam: sempre passo da pessoa (o plugin nunca cria tarefa). A descrição não é repetida aqui: só o id validado.
  for (const [i, t] of itens('tarefas_agendadas', 'tarefa').entries()) {
    if (!ehObjeto(t) || typeof t.id !== 'string' || !ID_DE_TAREFA.test(t.id)) { recusa('tarefa', i, 'entrada de tarefa agendada inválida (o id não segue o padrão)'); continue; }
    if (maquina.tarefas.has(t.id)) continue;
    if (!idDeTarefaValido(t.id)) { recusa('tarefa', i, RECUSA_DE_CHAVE); continue; } // a mesma regra do `registrar`: o id longo passa; o com prefixo de ficha, não
    // O horário do arquivo é dado, não ordem: só entra na frase se passa no mesmo padrão de 5 campos do `registrar`; senão a frase diz que foi recusado, sem repeti-lo.
    const horario = t.horario === undefined ? 'o mapa não tem o horário desta tarefa (ele só entra se foi declarado no registrar): veja-o no app, na tarefa original, ou escolha um novo'
      : cronValido(t.horario) ? `recrie-a com o horário \`${t.horario}\` (formato cron do app, em 5 campos; o fuso não é gravado, e o plugin não confere que este horário é o da tarefa: confira-o)`
        : 'o horário que o arquivo traz foi recusado (não segue o padrão de 5 campos): escolha um novo';
    novo({ tipo: 'tarefa', alvo: t.id, pessoa: true, comando: null, motivo: `falta a tarefa agendada ${t.id}: recrie-a você (o plugin nunca cria tarefa). O mapa guarda o id e a descrição (leia o campo descricao no ambiente.yaml; se estiver <omitido>, ela não ficou no mapa); ${horario}. O texto da tarefa não fica no mapa: ele vem do projeto que a tarefa cita ou da sua memória` });
  }

  // 8. Listas declaradas pela pessoa: nunca viram passo executável. As válidas vão para `passos_da_pessoa` (só nomes validados); a inválida é recusada inteira.
  const listas = [];
  const FRASES_DAS_LISTAS = {
    conectores: (l) => `Reconectar estes conectores do claude.ai (lista declarada; o plugin nunca conecta): ${l.join(', ')}.`,
    plugins_da_conta: (l) => `Instalar pelo /plugin estes plugins da conta (lista declarada; o plugin nunca os instala): ${l.join(', ')}.`,
    grupos_da_barra_lateral: (l) => `Recriar estes grupos da barra lateral do app (lista declarada; o plugin nunca os cria): ${l.join(', ')}.`,
  };
  for (const def of LISTAS_DECLARADAS) {
    const v = ambiente[def.secao];
    if (v === undefined || v === null) continue;
    const r = validarLista(def, v);
    if (r.motivo) { recusa(def.secao, -1, `a lista ${def.secao} do arquivo foi recusada inteira (${r.motivo}): nada dela foi usado`); continue; }
    if (r.lista.length > 0) listas.push(FRASES_DAS_LISTAS[def.secao](r.lista));
  }
  return { passos, diferencas, listas };
}

const limpar = (t) => { const l = primeiraLinha(t); return pareceSegredo(l) ? '[saída omitida: parecia conter um segredo]' : l.slice(0, 300); };
const codigoDoErro = (e) => String(e?.code ?? e?.name ?? 'desconhecido').replace(/[^\w.-]/g, '').slice(0, 40);

function executarPassos(plano, d, claude, sede) {
  const feitos = [];
  let parou = null;
  for (const [i, p] of plano.passos.entries()) {
    if (p.recusada) { feitos.push({ passo: p.n, tipo: p.tipo, alvo: p.alvo, estado: 'recusado', saida: p.motivo }); continue; }
    if (p.pessoa) { parou = { passo: p.n, motivo: p.motivo }; plano.restante = plano.passos.slice(i); break; }
    let r;
    try {
      if (p.interno === 'sala-animada') {
        const saida = d.instalarSala({ acao: 'animada', simular: false, confirmado: true, hooks: true, ...(sede ? { sede } : {}) });
        r = saida?.ok === true ? { status: 0, stdout: 'hooks da sala animada refeitos', stderr: '' } : { status: 1, stdout: '', stderr: `${visivel(saida?.erros?.[0]?.codigo, 40)}: ${visivel(saida?.erros?.[0]?.mensagem, 160)}` };
      } else {
        const [prog, ...args] = p.exec;
        r = d.rodar(prog === 'claude' ? claude : prog, args, { tempo: 300000 });
      }
    } catch (e) {
      r = { status: 1, stdout: '', stderr: `erro interno (${codigoDoErro(e)})` };
    }
    const ok = r.status === 0;
    feitos.push({ passo: p.n, tipo: p.tipo, alvo: p.alvo, estado: ok ? 'feito' : 'falhou', saida: limpar(ok ? r.stdout || r.stderr : r.stderr || r.stdout || r.erro || 'sem mensagem') });
    if (!ok) { parou = { passo: p.n, motivo: `o passo falhou: ${feitos.at(-1).saida}` }; plano.restante = plano.passos.slice(i + 1); break; }
    if (p.exec_depois) { // o segundo comando do passo, o mesmo que o plano mostrou no `comando`
      const [prog, ...args] = p.exec_depois;
      const texto = textoDoComando(prog, args);
      let dr;
      try { dr = d.rodar(prog === 'claude' ? claude : prog, args, { tempo: 60000 }); } catch (e) { dr = { status: 1, stdout: '', stderr: `erro interno (${codigoDoErro(e)})` }; }
      const desabilitou = dr.status === 0;
      feitos.push({ passo: p.n, tipo: 'plugin', alvo: p.alvo, estado: desabilitou ? 'feito' : 'falhou', comando: texto, saida: desabilitou ? `desabilitado como no arquivo (${texto})` : limpar(dr.stderr || dr.stdout || dr.erro || 'sem mensagem') });
      if (!desabilitou) { parou = { passo: p.n, motivo: `o passo falhou ao desabilitar o plugin: ${feitos.at(-1).saida}` }; plano.restante = plano.passos.slice(i + 1); break; } // como qualquer passo que falha: para e relata o que sobrou
    }
  }
  return { feitos, parou };
}

// Depois de instalar, confere a versão que o catálogo entregou. Só avisa; nunca troca.
function conferirVersoes(plano, feitos, d, claude) {
  if (!feitos.some((f) => f.tipo === 'plugin' && f.estado === 'feito')) return [];
  try {
    const r = d.rodar(claude, ['plugin', 'list', '--json'], { tempo: 60000 });
    if (r.status !== 0) return [];
    const atuais = JSON.parse(r.stdout);
    const avisos = [];
    for (const p of plano.passos.filter((x) => x.tipo === 'plugin' && !x.recusada && feitos.some((f) => f.passo === x.n && f.estado === 'feito'))) {
      const achado = lista(atuais).find((a) => a?.id === p.alvo);
      if (achado && p.versao && achado.version !== p.versao) avisos.push(`${p.alvo}: o catálogo entregou ${visivel(achado.version, 40)}; o arquivo registra ${visivel(p.versao, 40)}`);
    }
    return avisos;
  } catch { return []; }
}

// O que a pessoa viu é o que roda: o hash cobre o arquivo e cada passo (tipo, alvo, comando mostrado, os dois comandos que EXECUTA, quem faz). Mudou, recusa e manda mostrar de novo.
function hashDoPlano(hashDoArquivo, passos) {
  const h = createHash('sha256').update(hashDoArquivo);
  h.update(JSON.stringify(passos.map((p) => [p.tipo, p.alvo, p.comando ?? null, p.pessoa, p.recusada, p.interno ?? null, p.exec ?? null, p.exec_depois ?? null])));
  return h.digest('hex').slice(0, 20);
}

function restaurar(entrada, d) {
  const c = contexto(d);
  const sede = achar(entrada, d);
  const brutoDoArquivo = entrada.arquivo !== undefined ? entrada.arquivo : (sede ? join(sede, ARQUIVO_NA_SEDE) : null);
  const arquivo = brutoDoArquivo === null ? null : caminhoPermitido(brutoDoArquivo, sede);
  if (!arquivo) throw new Recusa('sem-sede', 'não achei a sede: o ambiente.yaml mora em <sede>/diretoria. Entre na pasta da sede (clone-a antes, se a máquina é nova) e tente de novo');
  if (!existsSync(arquivo)) throw new Recusa('sem-ambiente', 'a sede não tem diretoria/ambiente.yaml: nada a restaurar. Numa máquina que ainda tem o ambiente, rode /intoca:ambiente registrar e faça o commit');
  const { ambiente, hash } = lerAmbienteGravado(arquivo);
  if (!ehObjeto(ambiente) || ambiente.versao !== VERSAO_DO_FORMATO) throw new Recusa('formato-desconhecido', `o ambiente.yaml não é da versão ${VERSAO_DO_FORMATO} do formato: atualize o plugin ou registre de novo`);
  const claude = localizarClaude(d);
  const lido = lerClaude(c, d);
  const maquina = estadoDaMaquina(c, lido, d, claude);
  const plano = montarPlano(ambiente, maquina, c, sede, d);
  const resumo = { total: plano.passos.length, reprodutiveis: plano.passos.filter((p) => !p.pessoa && !p.recusada).length, da_pessoa: plano.passos.filter((p) => p.pessoa).length, recusadas: plano.passos.filter((p) => p.recusada).length };
  const publico = (p) => { const { exec, exec_depois, interno, versao, ...resto } = p; return versao === undefined ? resto : { ...resto, versao_registrada: versaoVisivel(versao) }; }; // `exec`, `exec_depois` e `interno` são do script, não do relatório (o que eles executam já está no `comando`)
  const campo = (v, re) => (typeof v === 'string' && re.test(v) ? v : '(inválido)');
  const registrado = ehObjeto(ambiente.registrado_em) ? { maquina: campo(ambiente.registrado_em.maquina, NOME_RE), data: campo(ambiente.registrado_em.data, /^\d{4}-\d{2}-\d{2}$/), claude_code: campo(ambiente.registrado_em.claude_code, VERSAO_RE) } : null;
  const base = { ok: true, acao: 'restaurar', criados: [], jaExistiam: [], erros: [], arquivo, ...(lido.avisos.length ? { avisos_de_leitura: lido.avisos } : {}), registrado_em: registrado, diferencas: plano.diferencas, resumo, passos_da_pessoa: [...PASSOS_DA_PESSOA, ...(plano.listas ?? [])] }; // a lista do arquivo é informativa: a que o script mostra é a dele, mais as listas declaradas validadas
  if (plano.passos.length === 0) return { ...base, estado: 'nada-a-fazer', passos: [], aviso: 'A máquina já tem tudo o que o ambiente.yaml registra. Nada a fazer.' };
  const planoHash = hashDoPlano(hash, plano.passos);
  if (entrada.so_plano === true) return { ...base, estado: 'plano', plano_hash: planoHash, passos: plano.passos.map(publico), aviso: 'Só o plano: nada foi executado. Para executar, mostre-o à pessoa e rode de novo com --confirmado --plano=<plano_hash>.' };
  if (entrada.confirmado !== true) return { ...base, estado: 'aguardando-confirmacao', plano_hash: planoHash, passos: plano.passos.map(publico), aviso: 'Nada foi executado. Mostre o plano à pessoa e, com o "sim" dela, rode de novo com --confirmado --plano=<plano_hash>.' };
  if (typeof entrada.plano !== 'string' || entrada.plano === '') throw new Recusa('plano-nao-mostrado', 'para executar é preciso o hash do plano que foi mostrado à pessoa (--plano=<plano_hash>, da saída de --so-plano). Nada foi executado: mostre o plano primeiro');
  if (entrada.plano !== planoHash) throw new Recusa('plano-mudou', 'o plano mudou desde que foi mostrado (o arquivo ou a máquina são outros). Nada foi executado: rode --so-plano de novo e mostre o plano novo à pessoa');
  const { feitos, parou } = executarPassos(plano, d, claude, sede);
  const avisos = conferirVersoes(plano, feitos, d, claude);
  const falhou = Boolean(parou) && !plano.passos.find((p) => p.n === parou.passo)?.pessoa;
  return {
    ...base, ...(falhou ? { ok: false, erros: [{ codigo: 'passo-falhou', mensagem: parou.motivo }] } : {}), estado: parou ? (plano.passos.find((p) => p.n === parou.passo)?.pessoa ? 'parou-na-pessoa' : 'falhou') : 'restaurado',
    plano_hash: planoHash, passos: plano.passos.map(publico), executados: feitos, parou, restante: (plano.restante ?? []).map(publico), avisos,
    ...(parou ? {} : { proximo: 'Falta só o que é da pessoa (lista em passos_da_pessoa) e o que ficou recusado, se houver. Abra uma sessão nova para os plugins carregarem.' }),
  };
}

// ------------------------------------------------------------ entrada e saída

const comoErro = (e) => {
  const r = e instanceof Recusa ? e : new Recusa('erro-interno', `erro interno (${codigoDoErro(e)}); nada foi alterado além do que a saída já relatou`);
  return { ok: false, criados: [], jaExistiam: [], erros: [{ codigo: r.codigo, mensagem: r.message, ...r.extra }] };
};

// O módulo da mascaragem BETA, carregado SÓ quando a pessoa pede `--argumentos-beta` (a linha de comando o carrega antes de chamar `executar`, que é síncrono).
export async function carregarArgumentosBeta() {
  return (await import(MODULO_BETA)).argumentosDoMcp;
}

export function executar(entrada, deps = {}) {
  try {
    const d = { ...DEPS_PADRAO, ...deps };
    if (entrada.acao === 'registrar') return registrar(entrada, d);
    if (entrada.argumentos_beta === true) throw new Recusa('argumento-desconhecido', 'a opção --argumentos-beta só vale para o registrar');
    const lista = LISTAS_DECLARADAS.find((def) => entrada[def.entrada] !== undefined);
    if (lista) throw new Recusa('argumento-desconhecido', `a opção --${lista.opcao} só vale para o registrar`);
    if (entrada.horarios !== undefined) throw new Recusa('argumento-desconhecido', 'a opção --horarios só vale para o registrar');
    if (entrada.acao === 'restaurar') return restaurar(entrada, d);
    throw new Recusa('acao-inexistente', 'a ação não existe; use registrar ou restaurar');
  } catch (e) {
    return comoErro(e);
  }
}

function lerArgumentos(argv) {
  const [acao, ...resto] = argv;
  const entrada = { acao };
  for (const a of resto) {
    if (a === '--confirmado') entrada.confirmado = true;
    else if (a === '--so-plano') entrada.so_plano = true;
    else if (a.startsWith('--sede=')) entrada.sede = a.slice(7);
    else if (a.startsWith('--saida=')) entrada.saida = a.slice(8);
    else if (a.startsWith('--arquivo=')) entrada.arquivo = a.slice(10);
    else if (a.startsWith('--plano=')) entrada.plano = a.slice(8);
    else if (a.startsWith('--maquina=')) entrada.maquina = a.slice(10);
    else if (a === '--argumentos-beta') entrada.argumentos_beta = true;
    else if (a.startsWith('--horarios=')) {
      if (entrada.horarios !== undefined) throw new Recusa('argumento-desconhecido', 'a opção --horarios veio mais de uma vez: mande uma linha só');
      entrada.horarios = a.slice('--horarios='.length);
    } else if (LISTAS_DECLARADAS.some((def) => a.startsWith(`--${def.opcao}=`))) {
      const def = LISTAS_DECLARADAS.find((x) => a.startsWith(`--${x.opcao}=`));
      if (entrada[def.entrada] !== undefined) throw new Recusa('argumento-desconhecido', `a opção --${def.opcao} veio mais de uma vez: mande uma linha só`);
      entrada[def.entrada] = a.slice(def.opcao.length + 3);
    } else throw new Recusa('argumento-desconhecido', 'argumento desconhecido (use --confirmado, --so-plano, --plano=, --sede=, --saida=, --arquivo=, --maquina= ou, no registrar, --argumentos-beta, --conectores=, --plugins-da-conta=, --grupos= e --horarios=)');
  }
  return entrada;
}

async function principal() {
  let saida;
  try {
    const entrada = lerArgumentos(process.argv.slice(2));
    const deps = entrada.argumentos_beta === true && entrada.acao === 'registrar' ? { argumentosBeta: await carregarArgumentosBeta() } : {}; // sem a opção, o módulo BETA não é importado
    saida = executar(entrada, deps);
  } catch (e) { saida = comoErro(e); }
  process.exitCode = saida.ok ? 0 : 1;
  process.stdout.write(`${JSON.stringify(saida, null, 2)}\n`);
}

function ehOPrograma() {
  try { return realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url)); } catch { return false; }
}
if (ehOPrograma()) principal();
