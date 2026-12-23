#!/usr/bin/env node
// Baixa só o que é público (imagem ou vídeo) para o assistente de leitura da skill `conferir` olhar. Node, sem dependência.
//
// Uso:  node baixar-publico.mjs <arquivo da lista>
//   Um argumento só: o caminho de um arquivo com um endereço por linha. O chat grava esse arquivo com a ferramenta de escrita,
//   com cada endereço exatamente como o assistente o achou. Nenhuma outra opção; nenhuma variável de ambiente muda regra.
// Saída (normal e de erro): só texto fixo, índice, tipo, tamanho e caminho local. Nunca o endereço, um cabeçalho ou a mensagem
// original de um erro, nem numa exceção não tratada.
// Código de saída: 0, todos baixados; 1, algum recusado; 2, a execução foi recusada antes de baixar (ou erro interno).
//
// O que o script recusa (cada regra tem caso e mutação no grupo `baixar-publico` de tests/hooks.test.mjs):
//   - endereço que não é `https`, porta diferente de 443, usuário ou senha no endereço, espaço ou caractere de controle na linha;
//   - nome sem ponto (nome de rede local, que nem chega à resolução);
//   - IP que não é unicast global (a tabela FAIXAS, abaixo), escrito direto no endereço ou em QUALQUER registro do nome;
//   - mais de 3 redirecionamentos; cada destino passa pelas mesmas regras (e pela resolução de novo);
//   - resposta diferente de 200, resposta comprimida, tipo declarado fora da lista, tipo declarado que não bate com a assinatura
//     dos primeiros bytes (SVG nunca entra), imagem acima de 10 MB, mais de 20 endereços ou mais de 200 MB por execução
//     (contados pelos bytes recebidos; o vídeo não tem teto próprio, o dele é esse total), corpo maior ou menor que o anunciado,
//     prazo esgotado (120 s por arquivo, 300 s por execução);
//   - pasta temporária cujo caminho real fica dentro de uma sede (pasta com `sede.yaml`) ou de um repositório (pasta com `.git`).
// A conexão vai ao IP conferido (nenhuma resolução nova), com agente novo a cada pedido (sem reaproveitar conexão nem sessão),
// sem proxy, com a lista de certificados do próprio Node fixada no código e o certificado conferido contra o nome original.
// Cabeçalhos fixos e genéricos: sem cookie, sem credencial, sem `Referer`, sem compressão.
// O que o Node aplica ANTES do script e o script não consegue desfazer (NODE_OPTIONS, opção na linha de comando do `node`,
// NODE_DEBUG, configuração do OpenSSL): o script recusa rodar. Proxy e certificados extras do ambiente: o script os ignora.
// A pasta é nova a cada execução; o nome de cada arquivo é o índice da linha com a extensão tirada da assinatura, nunca o da
// URL; nada é sobrescrito, e o parcial é apagado na recusa. Nenhum programa é chamado: o script não executa nem converte o que baixa.
import dns from 'node:dns';
import https from 'node:https';
import tls from 'node:tls';
import { isIP } from 'node:net';
import { closeSync, existsSync, lstatSync, mkdtempSync, openSync, readFileSync, readdirSync, realpathSync, rmdirSync, unlinkSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MB = 1024 * 1024;
export const TETO_IMAGEM = 10 * MB;
export const TETO_EXECUCAO = 200 * MB;
export const TETO_ARQUIVOS = 20;
export const REDIRECIONAMENTOS = 3;
export const PRAZO_ARQUIVO_MS = 120 * 1000;
export const PRAZO_EXECUCAO_MS = 300 * 1000;
const TETO_LISTA = 64 * 1024; // bytes do arquivo da lista
const TETO_LINHA = 2048; // caracteres de um endereço
const CABECA = 64; // bytes lidos antes de decidir a assinatura

// Variáveis que o Node aplica antes do script e que o script não consegue desfazer: com qualquer uma ligada, recusa rodar.
// As de proxy (HTTP_PROXY, HTTPS_PROXY, NODE_USE_ENV_PROXY...) e as de certificado (NODE_EXTRA_CA_CERTS, NODE_USE_SYSTEM_CA,
// NODE_TLS_REJECT_UNAUTHORIZED, SSL_CERT_FILE...) não estão aqui: o código as torna sem efeito (agente próprio sem proxy,
// `ca` e `rejectUnauthorized` explícitos), e o teste prova com elas ligadas.
export const VARIAVEIS_RECUSADAS = ['NODE_OPTIONS', 'NODE_DEBUG', 'NODE_DEBUG_NATIVE', 'OPENSSL_CONF', 'OPENSSL_MODULES', 'OPENSSL_ENGINES'];

// Cabeçalhos fixos e genéricos. O `Host` é o do endereço; nenhum outro entra.
export const CABECALHOS = Object.freeze({
  'User-Agent': 'Mozilla/5.0 (compatible)',
  Accept: 'image/png, image/jpeg, image/webp, image/gif, video/mp4, video/webm',
  'Accept-Encoding': 'identity',
  Connection: 'close',
});

// Os seis tipos aceitos: o declarado (`Content-Type`) e a assinatura dos primeiros bytes têm de ser o mesmo. Sem SVG.
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const EBML = Buffer.from([0x1a, 0x45, 0xdf, 0xa3]);
const MARCAS_MP4 = new Set(['isom', 'iso2', 'iso3', 'iso4', 'iso5', 'iso6', 'mp41', 'mp42', 'avc1', 'dash', 'M4V ']);
const ascii = (b, de, ate) => b.toString('latin1', de, ate);
export const TIPOS = {
  'image/png': { ext: 'png', video: false, assina: (b) => b.length >= 8 && b.subarray(0, 8).equals(PNG) },
  'image/jpeg': { ext: 'jpg', video: false, assina: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/webp': { ext: 'webp', video: false, assina: (b) => b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP' },
  'image/gif': { ext: 'gif', video: false, assina: (b) => b.length >= 6 && (ascii(b, 0, 6) === 'GIF87a' || ascii(b, 0, 6) === 'GIF89a') },
  'video/mp4': { ext: 'mp4', video: true, assina: (b) => b.length >= 12 && ascii(b, 4, 8) === 'ftyp' && MARCAS_MP4.has(ascii(b, 8, 12)) },
  'video/webm': { ext: 'webm', video: true, assina: (b) => b.length >= 8 && b.subarray(0, 4).equals(EBML) && b.subarray(4, CABECA).includes('webm', 0, 'latin1') },
};
export const tipoPelaAssinatura = (b) => Object.keys(TIPOS).find((t) => TIPOS[t].assina(b)) ?? null;

// Motivos fixos de recusa: a saída só cita estes textos (nunca o que veio do endereço, do servidor ou do erro).
export const MOTIVOS = Object.freeze({
  endereco: 'endereço inválido (não é URL, tem espaço ou caractere de controle, ou é longo demais)',
  esquema: 'não é https',
  porta: 'porta diferente de 443',
  usuario: 'endereço com usuário ou senha',
  ip: 'IP fora da faixa pública (unicast global)',
  nomeLocal: 'nome sem ponto (nome de rede local)',
  semRegistro: 'o nome não tem registro',
  registroPrivado: 'algum registro do nome não é público',
  redirecionamentos: 'mais de 3 redirecionamentos',
  semDestino: 'redirecionamento sem destino',
  status: 'resposta diferente de 200',
  compressao: 'resposta comprimida',
  tipo: 'tipo declarado fora da lista (png, jpeg, webp, gif, mp4, webm)',
  assinatura: 'o conteúdo não bate com o tipo declarado',
  tamanhoInvalido: 'tamanho anunciado inválido',
  tamanhoAnunciado: 'tamanho anunciado acima do teto',
  teto: 'acima do teto da imagem (10 MB)',
  tetoExecucao: 'acima do teto da execução (200 MB)',
  maiorQueAnunciado: 'corpo maior que o anunciado',
  menorQueAnunciado: 'corpo menor que o anunciado',
  prazoArquivo: 'prazo do arquivo esgotado (120 s)',
  prazoExecucao: 'prazo da execução esgotado (300 s)',
  certificado: 'certificado não confere',
  conexao: 'falha de conexão',
  existe: 'o arquivo já existia na pasta: nada foi sobrescrito',
  gravacao: 'falha ao gravar',
  interno: 'erro interno',
  naoTentado: 'não tentado: a execução parou antes',
});
export const MOTIVOS_DA_EXECUCAO = Object.freeze({
  uso: 'uso: node baixar-publico.mjs <arquivo da lista> (um argumento, nada mais)',
  linhaDeComando: 'há opção na linha de comando do node (o Node a aplica antes do script)',
  ...Object.fromEntries(VARIAVEIS_RECUSADAS.map((v) => [`variavel:${v}`, `a variável ${v} está ligada (o Node a aplica antes do script)`])),
  lista: 'a lista não pôde ser lida (não existe, não é arquivo ou passa de 64 KB)',
  listaVazia: 'a lista não tem endereço',
  listaLonga: 'a lista tem mais de 20 endereços',
  pasta: 'não deu para criar a pasta temporária',
  pastaProibida: 'a pasta temporária fica dentro de uma sede ou de um repositório',
  interno: 'erro interno',
});

class Recusa extends Error {
  constructor(codigo) { super(codigo); this.codigo = codigo; }
}

// ------------------------------------------------------------ IP: só unicast global

// <faixas> Cada faixa numa linha: o teste tira uma de cada vez e confere que alguma amostra passa a ser aceita.
export const FAIXAS_IPV4_NEGADAS = [
  ['0.0.0.0', 8], // "esta rede"
  ['10.0.0.0', 8], // privado
  ['100.64.0.0', 10], // NAT de operadora (inclui metadados de nuvem em 100.100.100.200)
  ['127.0.0.0', 8], // loopback
  ['168.63.129.16', 32], // serviço interno do Azure
  ['169.254.0.0', 16], // link local (inclui metadados em 169.254.169.254)
  ['172.16.0.0', 12], // privado
  ['192.0.0.0', 24], // reservado da IETF
  ['192.0.2.0', 24], // documentação
  ['192.88.99.0', 24], // retransmissão 6to4
  ['192.168.0.0', 16], // privado
  ['198.18.0.0', 15], // testes de desempenho
  ['198.51.100.0', 24], // documentação
  ['203.0.113.0', 24], // documentação
  ['224.0.0.0', 4], // multicast
  ['240.0.0.0', 4], // reservado (inclui 255.255.255.255)
];
// IPv6: só 2000::/3 (fora dele ficam loopback, não especificado, IPv4 mapeado, NAT64, local único, link local e multicast),
// menos as faixas abaixo, que ficam dentro dele.
export const FAIXA_IPV6_GLOBAL = ['2000::', 3];
export const FAIXAS_IPV6_NEGADAS = [
  ['2001::', 23], // reservado da IETF (inclui Teredo, 2001::/32)
  ['2001:db8::', 32], // documentação
  ['2002::', 16], // 6to4
  ['3fff::', 20], // documentação
];
// </faixas>

const ipv4ParaNumero = (ip) => ip.split('.').reduce((n, p) => n * 256 + Number(p), 0);
function ipv6ParaNumero(ip) {
  let texto = ip;
  const v4 = texto.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) {
    const n = ipv4ParaNumero(v4[1]);
    texto = `${texto.slice(0, v4.index)}${Math.floor(n / 65536).toString(16)}:${(n % 65536).toString(16)}`;
  }
  const [esq, dir] = texto.includes('::') ? texto.split('::') : [texto, null];
  const a = esq ? esq.split(':') : [];
  const b = dir === null ? [] : (dir ? dir.split(':') : []);
  const meio = dir === null ? [] : new Array(8 - a.length - b.length).fill('0');
  return [...a, ...meio, ...b].reduce((n, p) => (n << 16n) + BigInt(`0x${p || '0'}`), 0n);
}
function dentro4(n, [base, bits]) {
  const tam = 2 ** (32 - bits);
  return Math.floor(n / tam) === Math.floor(ipv4ParaNumero(base) / tam);
}
function dentro6(n, [base, bits]) {
  const desloca = BigInt(128 - bits);
  return (n >> desloca) === (ipv6ParaNumero(base) >> desloca);
}
export function ipGlobal(ip) {
  if (typeof ip !== 'string' || ip.includes('%')) return false;
  const familia = isIP(ip);
  if (familia === 4) {
    const n = ipv4ParaNumero(ip);
    return !FAIXAS_IPV4_NEGADAS.some((f) => dentro4(n, f));
  }
  if (familia === 6) {
    const n = ipv6ParaNumero(ip);
    if (!dentro6(n, FAIXA_IPV6_GLOBAL)) return false;
    return !FAIXAS_IPV6_NEGADAS.some((f) => dentro6(n, f));
  }
  return false;
}

// ------------------------------------------------------------ endereço

// Espaço, caractere de controle (C0, DEL, C1), espaço sem quebra e os separadores de linha e de parágrafo do Unicode.
const PROIBIDO_NA_LINHA = new RegExp(`[\\x00-\\x20\\x7f-\\xa0${String.fromCharCode(0x2028, 0x2029)}]`);

// Lê um endereço (da lista ou do `Location`), sem montar nem completar nada: o texto tem de ser uma URL inteira, sem espaço nem
// caractere de controle, e passar pelas regras do esquema, da porta e do usuário.
function analisar(texto, base) {
  if (typeof texto !== 'string' || texto.length === 0 || texto.length > TETO_LINHA || PROIBIDO_NA_LINHA.test(texto)) throw new Recusa('endereco');
  let url;
  try { url = base ? new URL(texto, base) : new URL(texto); } catch { throw new Recusa('endereco'); }
  if (url.protocol !== 'https:') throw new Recusa('esquema');
  if (url.port !== '' && url.port !== '443') throw new Recusa('porta');
  if (url.username !== '' || url.password !== '') throw new Recusa('usuario');
  if (url.hostname === '') throw new Recusa('endereco');
  return url;
}

// Confere o destino: IP escrito direto passa pela tabela aqui mesmo (o Node não chama a resolução para IP); nome é resolvido uma
// vez e TODO registro passa pela tabela. Devolve o IP em que a conexão vai.
async function conferirDestino(url, resolver, sinal) {
  const nome = url.hostname.startsWith('[') ? url.hostname.slice(1, -1) : url.hostname;
  const familia = isIP(nome);
  if (familia) {
    if (!ipGlobal(nome)) throw new Recusa('ip');
    return { url, nome, ip: nome, familia, ehIp: true };
  }
  // Nome sem ponto (`intranet`, `localhost`, `impressora.`) é nome de rede local: nem chega à resolução.
  if (!(nome.endsWith('.') ? nome.slice(0, -1) : nome).includes('.')) throw new Recusa('nomeLocal');
  let registros;
  try {
    registros = await corrida(Promise.resolve().then(() => resolver(nome)), sinal);
  } catch (e) {
    if (e instanceof Recusa) throw e;
    throw new Recusa('semRegistro');
  }
  if (!Array.isArray(registros) || registros.length === 0) throw new Recusa('semRegistro');
  for (const r of registros) {
    const ip = r && typeof r === 'object' ? r.address : undefined;
    if (typeof ip !== 'string' || !isIP(ip) || !ipGlobal(ip)) throw new Recusa('registroPrivado');
  }
  return { url, nome, ip: registros[0].address, familia: isIP(registros[0].address), ehIp: false };
}

// ------------------------------------------------------------ rede (a de verdade; o teste injeta as suas)

export const resolverDeVerdade = (nome) => dns.promises.lookup(nome, { all: true, verbatim: true });

// As opções de cada pedido. A conexão vai ao IP conferido; o certificado é conferido contra o nome original; agente novo, sem
// guardar conexão nem sessão e sem proxy; certificados só os do próprio Node; nada disso vem do ambiente.
export function opcoesDaRequisicao(alvo, sinal) {
  const { nome, ip, familia } = alvo;
  return {
    protocol: 'https:',
    host: ip,
    family: familia,
    port: 443,
    method: 'GET',
    path: `${alvo.url.pathname}${alvo.url.search}`,
    servername: alvo.ehIp ? '' : nome,
    headers: { ...CABECALHOS, Host: alvo.url.host },
    setHost: false,
    agent: new https.Agent({ keepAlive: false, maxSockets: 1, maxCachedSessions: 0 }),
    ca: tls.rootCertificates,
    rejectUnauthorized: true,
    minVersion: 'TLSv1.2',
    checkServerIdentity: (_quem, certificado) => tls.checkServerIdentity(nome, certificado),
    lookup: (_nome, opcoes, pronto) => (opcoes && opcoes.all ? pronto(null, [{ address: ip, family: familia }]) : pronto(null, ip, familia)),
    autoSelectFamily: false,
    insecureHTTPParser: false,
    maxHeaderSize: 16 * 1024,
    signal: sinal,
  };
}

export function conectarDeVerdade(opcoes) {
  return new Promise((pronto, falha) => {
    const pedido = https.request(opcoes, (resposta) => pronto({
      status: resposta.statusCode,
      headers: resposta.headers,
      corpo: resposta,
      fechar: () => { resposta.destroy(); pedido.destroy(); opcoes.agent.destroy(); },
    }));
    pedido.on('error', (e) => { opcoes.agent.destroy(); falha(e); });
    pedido.end();
  });
}

// ------------------------------------------------------------ prazos e erros

// A promessa, ou a recusa do sinal (prazo esgotado), o que vier antes. Com o sinal já parado, a promessa ganha um tratador mudo:
// se ela falhar depois, não vira rejeição sem tratamento.
export function corrida(promessa, sinal) {
  if (!sinal) return promessa;
  if (sinal.aborted) { Promise.resolve(promessa).catch(() => {}); return Promise.reject(sinal.reason); }
  return new Promise((pronto, falha) => {
    const aoParar = () => falha(sinal.reason);
    sinal.addEventListener('abort', aoParar, { once: true });
    promessa.then((v) => { sinal.removeEventListener('abort', aoParar); pronto(v); }, (e) => { sinal.removeEventListener('abort', aoParar); falha(e); });
  });
}

const CODIGOS_DE_CERTIFICADO = /^(?:ERR_TLS_CERT|CERT_|UNABLE_TO_|SELF_SIGNED|DEPTH_ZERO|ERR_SSL|ERR_TLS|HOSTNAME_MISMATCH)/;
function codigoDoErro(e, sinal) {
  if (e instanceof Recusa) return e.codigo;
  if (sinal && sinal.aborted && sinal.reason instanceof Recusa) return sinal.reason.codigo;
  const codigo = e && typeof e === 'object' && typeof e.code === 'string' ? e.code : '';
  if (CODIGOS_DE_CERTIFICADO.test(codigo)) return 'certificado';
  if (codigo !== '') return 'conexao';
  return 'interno';
}

// ------------------------------------------------------------ um arquivo

const ABERTOS = new Map(); // fd -> caminho: o parcial que uma exceção não tratada ainda precisa apagar

function apagarParcial(fd, caminho) {
  try { closeSync(fd); } catch { /* já fechado */ }
  try { unlinkSync(caminho); } catch { /* já apagado */ }
  ABERTOS.delete(fd);
}

function cabecalho(headers, nome) {
  const v = headers ? headers[nome] : undefined;
  return Array.isArray(v) ? v[0] : v;
}

async function baixarUm(linha, indice, pasta, ctx) {
  const sinal = ctx.sinal;
  let url = analisar(linha);
  let alvo = await conferirDestino(url, ctx.resolver, sinal);
  for (let salto = 0; ; salto += 1) {
    const opcoes = opcoesDaRequisicao(alvo, sinal);
    const resposta = await corrida(Promise.resolve().then(() => ctx.conectar(opcoes)), sinal);
    const fechar = () => { try { resposta.fechar?.(); } catch { /* segue */ } };
    const status = resposta.status;
    if ([301, 302, 303, 307, 308].includes(status)) {
      fechar();
      if (salto >= REDIRECIONAMENTOS) throw new Recusa('redirecionamentos');
      const destino = cabecalho(resposta.headers, 'location');
      if (typeof destino !== 'string' || destino === '') throw new Recusa('semDestino');
      url = analisar(destino, url);
      alvo = await conferirDestino(url, ctx.resolver, sinal);
      continue;
    }
    try {
      if (status !== 200) throw new Recusa('status');
      return await receber(resposta, indice, pasta, ctx);
    } finally {
      fechar();
    }
  }
}

async function receber(resposta, indice, pasta, ctx) {
  const sinal = ctx.sinal;
  const declarado = String(cabecalho(resposta.headers, 'content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!Object.hasOwn(TIPOS, declarado)) throw new Recusa('tipo');
  const codificacao = cabecalho(resposta.headers, 'content-encoding');
  if (codificacao !== undefined && String(codificacao).trim().toLowerCase() !== 'identity') throw new Recusa('compressao');
  const tetoDoTipo = TIPOS[declarado].video ? Infinity : TETO_IMAGEM; // o vídeo não tem teto próprio: vale o total da execução
  let anunciado = null;
  const tamanho = cabecalho(resposta.headers, 'content-length');
  if (tamanho !== undefined) {
    if (!/^\d{1,15}$/.test(String(tamanho).trim())) throw new Recusa('tamanhoInvalido');
    anunciado = Number(String(tamanho).trim());
    if (anunciado > tetoDoTipo) throw new Recusa('tamanhoAnunciado');
    if (ctx.total + anunciado > TETO_EXECUCAO) throw new Recusa('tetoExecucao');
  }
  let recebidos = 0;
  let cabeca = Buffer.alloc(0);
  let fd = null;
  let caminho = null;
  const decidir = () => {
    if (tipoPelaAssinatura(cabeca) !== declarado) throw new Recusa('assinatura');
    caminho = join(pasta, `${indice}.${TIPOS[declarado].ext}`);
    try { fd = openSync(caminho, 'wx'); } catch (e) { throw new Recusa(e && e.code === 'EEXIST' ? 'existe' : 'gravacao'); }
    ABERTOS.set(fd, caminho);
    gravar(cabeca);
  };
  // `writeSync` pode gravar menos do que recebeu: grava até o fim, e zero gravado é falha.
  const gravar = (b) => {
    let feito = 0;
    while (feito < b.length) {
      let n;
      try { n = writeSync(fd, b, feito, b.length - feito); } catch { throw new Recusa('gravacao'); }
      if (!(n > 0)) throw new Recusa('gravacao');
      feito += n;
    }
  };
  const iterador = resposta.corpo && typeof resposta.corpo[Symbol.asyncIterator] === 'function' ? resposta.corpo[Symbol.asyncIterator]() : null;
  try {
    if (!iterador) throw new Recusa('conexao');
    for (;;) {
      const passo = await corrida(iterador.next(), sinal);
      if (passo.done) break;
      const pedaco = Buffer.isBuffer(passo.value) ? passo.value : Buffer.from(passo.value);
      recebidos += pedaco.length;
      ctx.total += pedaco.length;
      if (anunciado !== null && recebidos > anunciado) throw new Recusa('maiorQueAnunciado');
      if (recebidos > tetoDoTipo) throw new Recusa('teto');
      if (ctx.total > TETO_EXECUCAO) throw new Recusa('tetoExecucao');
      if (fd === null) {
        cabeca = Buffer.concat([cabeca, pedaco]);
        if (cabeca.length >= CABECA) decidir();
      } else {
        gravar(pedaco);
      }
    }
    if (fd === null) decidir();
    if (anunciado !== null && recebidos < anunciado) throw new Recusa('menorQueAnunciado');
    closeSync(fd);
    ABERTOS.delete(fd);
    return { tipo: declarado, tamanho: recebidos, caminho };
  } catch (e) {
    if (fd !== null) apagarParcial(fd, caminho);
    try { Promise.resolve(iterador?.return?.()).catch(() => {}); } catch { /* segue */ }
    throw e;
  }
}

// ------------------------------------------------------------ a pasta

// Sobe do caminho real da pasta até a raiz: pasta com `sede.yaml` é uma sede; pasta com `.git` é um repositório.
export function dentroDeSedeOuRepositorio(caminhoReal) {
  let d = caminhoReal;
  for (;;) {
    if (existsSync(join(d, 'sede.yaml')) || existsSync(join(d, '.git'))) return true;
    const pai = dirname(d);
    if (pai === d) return false;
    d = pai;
  }
}

// ------------------------------------------------------------ o ambiente

// O que o Node aplica antes do script e o script não desfaz: opção na linha de comando do `node` e as variáveis da lista.
export function problemaDoAmbiente(env, execArgv) {
  if (Array.isArray(execArgv) && execArgv.length > 0) return 'linhaDeComando';
  for (const v of VARIAVEIS_RECUSADAS) if (typeof env[v] === 'string' && env[v] !== '') return `variavel:${v}`;
  return null;
}

// ------------------------------------------------------------ a execução

// A função principal. `deps.resolver` e `deps.conectar` existem só para o teste (rede e resolução de mentira); a linha de comando
// não os passa e usa os de verdade. Devolve { codigo, saida, erro, pasta } e não escreve nada sozinha.
export async function executar(argv, deps = {}) {
  const resolver = deps.resolver ?? resolverDeVerdade;
  const conectar = deps.conectar ?? conectarDeVerdade;
  const saida = [];
  const erro = [];
  let pasta = null;
  const recusarTudo = (codigo) => { erro.push(`baixar-publico: recusado: ${MOTIVOS_DA_EXECUCAO[codigo]}`); return { codigo: 2, saida, erro, pasta }; };
  try {
    const ambiente = problemaDoAmbiente(process.env, process.execArgv);
    if (ambiente) return recusarTudo(ambiente);
    if (!Array.isArray(argv) || argv.length !== 1 || typeof argv[0] !== 'string' || argv[0] === '' || argv[0].startsWith('-')) return recusarTudo('uso');
    let texto;
    try {
      const info = lstatSync(argv[0]);
      if (!info.isFile() || info.size > TETO_LISTA) return recusarTudo('lista');
      texto = readFileSync(argv[0], 'utf8');
    } catch { return recusarTudo('lista'); }
    const linhas = (texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto).split(/\r\n|\r|\n/).map((l) => l.replace(/^[ \t]+|[ \t]+$/g, '')).filter((l) => l !== '');
    if (linhas.length === 0) return recusarTudo('listaVazia');
    if (linhas.length > TETO_ARQUIVOS) return recusarTudo('listaLonga');
    let criada;
    try {
      criada = mkdtempSync(join(tmpdir(), 'intoca-baixado-'));
      pasta = realpathSync.native(criada);
    } catch { return recusarTudo('pasta'); }
    if (dentroDeSedeOuRepositorio(pasta)) {
      try { rmdirSync(criada); } catch { /* segue */ }
      pasta = null;
      return recusarTudo('pastaProibida');
    }
    saida.push(`baixar-publico: pasta ${pasta}`);
    const execucao = new AbortController();
    const relogioDaExecucao = setTimeout(() => execucao.abort(new Recusa('prazoExecucao')), PRAZO_EXECUCAO_MS);
    const ctx = { resolver, conectar, total: 0, sinal: null };
    let baixados = 0;
    let recusados = 0;
    try {
      for (let i = 0; i < linhas.length; i += 1) {
        const indice = i + 1;
        if (execucao.signal.aborted) { saida.push(`${indice} recusado: ${MOTIVOS.naoTentado}`); recusados += 1; continue; }
        const doArquivo = new AbortController();
        const relogio = setTimeout(() => doArquivo.abort(new Recusa('prazoArquivo')), PRAZO_ARQUIVO_MS);
        const aoParar = () => doArquivo.abort(new Recusa('prazoExecucao'));
        execucao.signal.addEventListener('abort', aoParar, { once: true });
        ctx.sinal = doArquivo.signal;
        try {
          const r = await baixarUm(linhas[i], indice, pasta, ctx);
          saida.push(`${indice} ${r.tipo} ${r.tamanho} bytes ${r.caminho}`);
          baixados += 1;
        } catch (e) {
          saida.push(`${indice} recusado: ${MOTIVOS[codigoDoErro(e, doArquivo.signal)]}`);
          recusados += 1;
        } finally {
          clearTimeout(relogio);
          execucao.signal.removeEventListener('abort', aoParar);
        }
      }
    } finally {
      clearTimeout(relogioDaExecucao);
    }
    if (baixados === 0) {
      try { if (readdirSync(pasta).length === 0) { rmdirSync(pasta); saida.push('baixar-publico: nenhum arquivo baixado; a pasta vazia foi apagada'); } } catch { /* segue */ }
    }
    saida.push(`baixar-publico: ${baixados} ${baixados === 1 ? 'baixado' : 'baixados'}, ${recusados} ${recusados === 1 ? 'recusado' : 'recusados'}`);
    return { codigo: recusados === 0 ? 0 : 1, saida, erro, pasta };
  } catch {
    for (const [fd, caminho] of ABERTOS) apagarParcial(fd, caminho);
    erro.push(`baixar-publico: recusado: ${MOTIVOS_DA_EXECUCAO.interno}`);
    return { codigo: 2, saida, erro, pasta };
  }
}

// Na linha de comando: aviso do Node calado (ele pode citar o que não deve), e exceção não tratada vira texto fixo, com o parcial
// apagado.
export function instalarGuardas(escrever = (t) => process.stderr.write(t)) {
  process.removeAllListeners('warning');
  process.on('warning', () => {});
  const falhar = () => {
    for (const [fd, caminho] of ABERTOS) apagarParcial(fd, caminho);
    try { escrever(`baixar-publico: recusado: ${MOTIVOS_DA_EXECUCAO.interno}\n`); } catch { /* segue */ }
    process.exit(2);
  };
  process.on('uncaughtException', falhar);
  process.on('unhandledRejection', falhar);
}

function ehPrincipal() {
  try { return realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url)); } catch { return false; }
}

if (ehPrincipal()) {
  instalarGuardas();
  const r = await executar(process.argv.slice(2));
  if (r.saida.length) process.stdout.write(`${r.saida.join('\n')}\n`);
  if (r.erro.length) process.stderr.write(`${r.erro.join('\n')}\n`);
  process.exitCode = r.codigo;
}
