---
name: verificar
description: 'Técnica opcional de executor para provar uma afirmação antes de dizer que algo passa, está corrigido ou está pronto: rodar o comando que prova e ler a saída. Só se aciona quando a OS a cita ou quando o executor julga que ajuda; o texto só é lido quando a skill é acionada, nada é injetado na sessão por hook, não substitui a skill encerrar e não muda o que a OS exige.'
---

# Verificar

Técnica opcional de executor. Vale quando a OS a cita ou quando você, executor, acha que ajuda antes de dizer "pronto". Sem
isso, siga a OS e a skill `executor`. Ela não substitui a skill `encerrar`, que continua sendo o checklist de fim, e não muda
critério de pronto, escopo nem recurso.

Adaptado do Superpowers (`obra/superpowers`, 7.1.0, commit `522986d`, MIT, © 2025 Jesse Vincent); texto reescrito para a sede InToca.
O aviso completo está em `THIRD-PARTY-NOTICES.md`.

## Quando usar

Antes de afirmar que um teste passa, que um defeito foi corrigido, que o pacote é válido, que um critério da OS foi cumprido
ou que outro agente terminou o que disse. Também antes do commit e do relatório.

## Regra de ouro

Evidência antes de afirmar. Frase de sucesso exige a saída de um comando que você rodou agora, depois da última alteração.

## Os cinco passos

1. **Qual comando prova** esta afirmação?
2. **Rode inteiro**, de novo, sem aproveitar rodada antiga.
3. **Leia a saída toda**, o código de saída e a contagem de falhas.
4. **Compare:** a saída confirma? Se não, diga o estado real com a evidência. Se sim, afirme com a evidência.
5. **Só então** escreva a afirmação.

## O que prova cada afirmação

| Afirmação | O que prova | Não basta |
| --- | --- | --- |
| Os testes passam | A suíte inteira termina sem falha (no pacote, a linha `TOTAL: n/n passaram`) | Rodada antiga, "deve passar", só o seu arquivo |
| O pacote é válido | `claude plugin validate --profile directory --strict` sem erro | Testes verdes |
| Só mexi no recurso | `git status` e `git diff --stat` listam só arquivos dele | A memória do que você editou |
| O defeito foi corrigido | O teste do sintoma original passa agora (e falhava antes) | O código mudou |
| O teste de regressão (o que garante que o defeito não volta) serve | Passa; desfaz a correção e ele falha; restaura e ele passa | Passou uma vez |
| O critério da OS foi cumprido | Lista item a item, cada um com a sua evidência | Testes verdes |
| O commit saiu | `git log -1` com o hash e `git status` sem pendência sua (alteração de outra pessoa não é sua: regra 9, registre-a) | O comando rodou sem erro |
| Outro agente terminou | `git diff` e `git log` do trabalho dele, e a leitura dos arquivos | O relato dele dizendo "sucesso" |

Relato de outra IA é dado, não prova (regra 7): confira no código e no Git antes de repetir o que ele disse.

## Sinais de alerta

Pare e rode a verificação se você notar:

- "deve funcionar", "provavelmente", "parece que passou";
- alívio ou comemoração antes de ter a saída;
- vontade de commitar ou entregar sem ter rodado;
- confiança no relato de outro agente;
- verificação parcial tratada como completa;
- "só desta vez" e cansaço;
- qualquer frase que sugira sucesso sem o comando ter rodado.

## O que não foi verificado

Também é resultado. Registre no relatório como "não verificado", com o motivo (prazo, falta de ferramenta, fora do
escopo). Verificação que falhou entra com a saída. Rodada longa que estourou o prazo é falha por prazo, dita assim, sem
afrouxar o prazo para ficar verde.

## O que muda ao usar aqui

- **Não repete a `encerrar`.** Aquela é o checklist de fim (escopo, critério de pronto, commit, relatório, fila, aviso,
  arquivamento). Esta é só a técnica de provar cada afirmação, e alimenta o critério de pronto e o relatório. Conferir no Git
  o que outro agente relatou segue a regra 7.
- **Worktree de empreitada.** Aponte a worktree no próprio comando (`git -C <worktree> status`, `node <worktree>/caminho/do/teste`),
  como a skill `executor` ensina: um teste solto pode rodar no checkout principal e dar verde falso.
- **Verificar não é consertar.** Se a saída reprovar algo fora do que você pode mexer, não corrija por fora do escopo nem
  reverta alteração que não é sua (regra 9): registre.
- **Se uma regra desta skill disputar com outra fonte, vale o regimento da sede, a carta do projeto se for mais estrita, e as skills `triagem`, `executor` e `encerrar`.**

## Não faz

- Não amplia o escopo nem pede verificação fora do que a OS cobre.
- Não vira exigência: sem a OS citar e sem você achar útil, não se aplica.
- Não manda baixar nem instalar nada para verificar.
