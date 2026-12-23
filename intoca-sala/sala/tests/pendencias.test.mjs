import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lerEsperando, pendenciasDaSede } from '../lib/pendencias.mjs';

const FILA = `# Fila

## Esperando o proprietário

Texto solto que não é tabela.

| # | Tipo | Pedido | Onde responder | Desde | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | vai | "vai X": faz o X | chat da Diretoria | 2026-10-31 | feito 2026-11-01 ("vai X") |
| 2 | conferir | Dar Ctrl+F5 \\| conferir | navegador | 2026-11-01 | aberto |
| 3 | arquivar | Arquivar o executor | chat Gerente | 2026-11-02 | aberto |
| 4 | decisao | Decidida antes | Diretoria | 2026-11-02 | Decidido em 2026-11-03 |
|   |   |   |   |   |   |

## Pendências

| # | Tipo | Pedido | Onde responder | Desde | Estado |
| --- | --- | --- | --- | --- | --- |
| 9 | vai | Outra tabela, fora da seção | x | y | aberto |
`;

test('lerEsperando: só a seção, linhas abertas, \\| dentro da célula, encerradas fora', () => {
  const r = lerEsperando(FILA);
  assert.equal(r.lida, true);
  assert.deepEqual(r.abertas.map((a) => a.numero), ['2', '3']);
  assert.equal(r.abertas[0].pedido, 'Dar Ctrl+F5 | conferir');
  assert.equal(r.abertas[0].tipo, 'conferir');
  assert.equal(r.abertas[0].onde, 'navegador');
  assert.equal(r.abertas[0].desde, '2026-11-01');
});

test('lerEsperando: título com ou sem acento e caixa; seção ausente; seção sem tabela', () => {
  assert.equal(lerEsperando('### ESPERANDO O PROPRIETARIO\n| Pedido | Estado |\n|--|--|\n| a | aberto |\n').abertas.length, 1);
  assert.deepEqual(lerEsperando('# Fila\nnada\n'), { lida: true, semSecao: true, abertas: [] });
  assert.deepEqual(lerEsperando('## Esperando o proprietário\n\nsó texto\n'), { lida: true, abertas: [] });
});

test('lerEsperando: tabela sem coluna Pedido é fora do formato; estado ausente conta como aberto', () => {
  const r = lerEsperando('## Esperando o proprietário\n| A | B |\n|--|--|\n| 1 | 2 |\n');
  assert.equal(r.lida, false);
  assert.equal(r.motivo, 'fora do formato');
  const s = lerEsperando('## Esperando o proprietário\n| # | Pedido |\n|--|--|\n| 1 | sem estado |\n');
  assert.equal(s.abertas.length, 1);
  assert.equal(s.abertas[0].estado, '');
});

test('lerEsperando: BOM e CRLF', () => {
  const r = lerEsperando('﻿## Esperando o proprietário\r\n| # | Pedido | Estado |\r\n|--|--|--|\r\n| 1 | x | aberto |\r\n');
  assert.equal(r.abertas.length, 1);
});

test('pendenciasDaSede: sede + projetos ativos com ops/fila.md; sem fila vai para ausentes; mesma fila não conta duas vezes', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'sala-pend-'));
  mkdirSync(join(raiz, 'diretoria'));
  writeFileSync(join(raiz, 'diretoria', 'fila.md'), FILA);
  const proj = join(raiz, 'proj');
  mkdirSync(join(proj, 'ops'), { recursive: true });
  writeFileSync(join(proj, 'ops', 'fila.md'), '## Esperando o proprietário\n| # | Pedido | Estado |\n|--|--|--|\n| 1 | do projeto | aberto |\n');
  const vazio = join(raiz, 'vazio');
  mkdirSync(vazio);
  const projects = [
    { nome: 'proj', status: 'ativo', pasta_atual: proj },
    { nome: 'proj-gemeo', status: 'ativo', pasta_atual: proj },
    { nome: 'sem-fila', status: 'ativo', pasta_atual: vazio },
    { nome: 'planejado', status: 'planejado', pasta_atual: proj },
    { nome: 'sem-pasta', status: 'ativo', pasta_atual: join(raiz, 'nada') },
  ];
  const r = pendenciasDaSede({ raiz, projects });
  assert.deepEqual(r.fontes.map((f) => f.origem), ['sede', 'proj']);
  assert.equal(r.fontes[0].arquivo, 'diretoria/fila.md');
  assert.equal(r.total, 3);
  assert.deepEqual(r.ausentes, ['sem-fila']);
  rmSync(raiz, { recursive: true, force: true });
});

test('pendenciasDaSede: sem fila da sede, a fonte aparece como não lida (sem dados, não zero)', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'sala-pend-'));
  const r = pendenciasDaSede({ raiz, projects: [] });
  assert.equal(r.fontes[0].lida, false);
  assert.equal(r.fontes[0].motivo, 'fila não encontrada');
  rmSync(raiz, { recursive: true, force: true });
});

const filaCom = (...estados) => `## Esperando o proprietário\n| # | Pedido | Estado |\n|--|--|--|\n${estados.map((e, i) => `| ${i} | p${i} | ${e} |`).join('\n')}\n`;

test('lerEsperando: respondido, baixado, encerrado e substituído no começo encerram, nos dois gêneros, com ou sem acento', () => {
  for (const e of [
    'respondido', 'Respondida em 2026-11-23', 'baixado', 'Baixada em 2026-11-27: repetida', 'encerrado', 'ENCERRADA',
    'substituído por 4', 'substituída', 'substituido', 'Substituida pela 7',
  ]) assert.equal(lerEsperando(filaCom(e)).abertas.length, 0, e);
});

test('lerEsperando: marcas de Markdown no começo não contam, e o estado devolvido não muda', () => {
  for (const e of ['**respondido**', '*feito*', '_baixada_', '__encerrado__', '~substituída', '** Resolvido', '**_Decidido_**']) {
    assert.equal(lerEsperando(filaCom(e)).abertas.length, 0, e);
  }
  assert.equal(lerEsperando(filaCom('**aberto**')).abertas[0].estado, '**aberto**');
});

test('lerEsperando: só o começo do estado vale; o resto segue aberto', () => {
  const estados = [
    'parcialmente respondido', '**parcialmente respondido**', 'aguardando', 'aberto', 'avaliado em 2026-11-27', 'etapa 1: feito; falta a 2',
    'não encerrado', 'sem resposta', 'responder até sexta', 'baixar o arquivo', 'encerrar o contrato', 'substituir a chave', '-',
  ];
  assert.deepEqual(lerEsperando(filaCom(...estados)).abertas.map((a) => a.estado), estados);
});

test('lerEsperando: trecho riscado no começo não vale; sem sobra, a linha conta como aberta', () => {
  for (const e of ['~~aguardando~~ **Feito', '~~aberto~~ ~~adiado~~ respondido', '**~~aguardando~~** feito', '~~x~~ ~~y~~encerrada']) {
    assert.equal(lerEsperando(filaCom(e)).abertas.length, 0, e);
  }
  const abertos = ['~~respondido~~ reaberto', '~~feito~~ aberto', '~~feito~~', '**~~baixada~~**', '~~respondido~~ ~~feito~~', '~~a~~ aguardando ~~b~~ feito', 'res~~x~~pondido'];
  assert.deepEqual(lerEsperando(filaCom(...abertos)).abertas.map((a) => a.estado), abertos);
});

// Cada projeto de mentira ganha a fila (ou não) em `<pasta>/ops/fila.md`, com um pedido que diz de onde veio.
function pasta(raiz, nome, pedido) {
  const dir = join(raiz, nome);
  mkdirSync(join(dir, 'ops'), { recursive: true });
  if (pedido !== undefined) writeFileSync(join(dir, 'ops', 'fila.md'), `## Esperando o proprietário\n| # | Pedido | Estado |\n|--|--|--|\n| 1 | ${pedido} | aberto |\n`);
  return dir;
}

test('pendenciasDaSede: sem fila na pasta_atual, vale a da pasta_futura; nunca as duas', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'sala-pend-'));
  const hub = pasta(raiz, 'hub-so-futura', 'do hub');
  const projects = [
    { nome: 'so-futura', status: 'ativo', pasta_atual: pasta(raiz, 'docs'), pasta_futura: hub },
    { nome: 'as-duas', status: 'ativo', pasta_atual: pasta(raiz, 'atual', 'da atual'), pasta_futura: pasta(raiz, 'futura', 'da futura') },
    { nome: 'atual-sem-secao', status: 'ativo', pasta_atual: join(raiz, 'sem-secao'), pasta_futura: pasta(raiz, 'outra', 'não lida') },
    { nome: 'nenhuma', status: 'ativo', pasta_atual: pasta(raiz, 'v1'), pasta_futura: pasta(raiz, 'v2') },
    { nome: 'nenhuma-gemea', status: 'ativo', pasta_atual: pasta(raiz, 'v6'), pasta_futura: join(raiz, 'v2') },
    { nome: 'futura-nula', status: 'ativo', pasta_atual: pasta(raiz, 'v3'), pasta_futura: null },
    { nome: 'futura-repetida', status: 'ativo', pasta_atual: pasta(raiz, 'v4'), pasta_futura: hub },
    { nome: 'atual-fora', status: 'ativo', pasta_atual: join(raiz, 'nao-existe'), pasta_futura: pasta(raiz, 'hub2', 'do hub 2') },
    { nome: 'planejado', status: 'planejado', pasta_atual: pasta(raiz, 'v5'), pasta_futura: pasta(raiz, 'p5', 'de planejado') },
  ];
  pasta(raiz, 'sem-secao');
  writeFileSync(join(raiz, 'sem-secao', 'ops', 'fila.md'), '# Fila\nnada\n');
  const r = pendenciasDaSede({ raiz, projects });
  assert.deepEqual(
    r.fontes.filter((f) => f.origem !== 'sede').map((f) => [f.origem, f.abertas.map((a) => a.pedido)]),
    [['so-futura', ['do hub']], ['as-duas', ['da atual']], ['atual-sem-secao', []], ['atual-fora', ['do hub 2']]],
  );
  assert.deepEqual(r.ausentes, ['nenhuma', 'nenhuma-gemea', 'futura-nula']);
  assert.equal(r.total, 3);
  assert.ok(!JSON.stringify(r).includes(raiz.split(/[\\/]/).pop()), 'a resposta não leva caminho de máquina');
  rmSync(raiz, { recursive: true, force: true });
});

test('pendenciasDaSede: pasta_futura que não é caminho absoluto é ignorada', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'sala-pend-'));
  pasta(raiz, 'hub', 'de pasta relativa');
  // Um caminho relativo apontaria para a pasta de trabalho do servidor: aqui ela tem mesmo uma fila.
  const antes = process.cwd();
  process.chdir(raiz);
  try {
    const r = pendenciasDaSede({ raiz, projects: [{ nome: 'x', status: 'ativo', pasta_atual: pasta(raiz, 'x'), pasta_futura: 'hub' }] });
    assert.deepEqual(r.ausentes, ['x']);
    assert.equal(r.total, 0);
  } finally {
    process.chdir(antes);
  }
  rmSync(raiz, { recursive: true, force: true });
});

test('pendenciasDaSede: a fila da pasta_atual de um projeto é dele, mesmo que outro a tenha como pasta_futura, em qualquer ordem', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'sala-pend-'));
  const dono = { nome: 'dono', status: 'ativo', pasta_atual: pasta(raiz, 'hub', 'do dono') };
  const outro = { nome: 'outro', status: 'ativo', pasta_atual: pasta(raiz, 'docs'), pasta_futura: join(raiz, 'hub') };
  for (const projects of [[outro, dono], [dono, outro]]) {
    const r = pendenciasDaSede({ raiz, projects });
    assert.deepEqual(r.fontes.filter((f) => f.origem !== 'sede').map((f) => f.origem), ['dono']);
    assert.deepEqual(r.ausentes, ['outro']);
    assert.equal(r.total, 1);
  }
  // Dono que a sala não lê (não está ativo) não segura a fila: ela não some da conta.
  const r = pendenciasDaSede({ raiz, projects: [{ ...dono, status: 'planejado' }, outro] });
  assert.deepEqual(r.fontes.filter((f) => f.origem !== 'sede').map((f) => f.origem), ['outro']);
  rmSync(raiz, { recursive: true, force: true });
});

test('pendenciasDaSede: pasta que não é texto não derruba a contagem', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'sala-pend-'));
  const bom = pasta(raiz, 'bom', 'do bom');
  const r = pendenciasDaSede({
    raiz,
    projects: [
      { nome: 'atual-lista', status: 'ativo', pasta_atual: [bom] },
      { nome: 'atual-mapa', status: 'ativo', pasta_atual: { a: bom }, pasta_futura: bom },
      { nome: 'futura-lista', status: 'ativo', pasta_atual: pasta(raiz, 'v1'), pasta_futura: [bom] },
      { nome: 'futura-mapa', status: 'ativo', pasta_atual: pasta(raiz, 'v2'), pasta_futura: { a: bom } },
      { nome: 'bom', status: 'ativo', pasta_atual: bom },
    ],
  });
  assert.deepEqual(r.fontes.filter((f) => f.origem !== 'sede').map((f) => f.origem), ['bom']);
  assert.deepEqual(r.ausentes, ['futura-lista', 'futura-mapa']);
  assert.equal(r.total, 1);
  rmSync(raiz, { recursive: true, force: true });
});
