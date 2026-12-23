---
name: depurar
description: 'Técnica opcional de executor para achar a causa de um defeito (teste que falha, erro inesperado, comportamento diferente do pedido) antes de mexer no código. Só se aciona quando a OS a cita ou quando o executor julga que ajuda; o texto só é lido quando a skill é acionada, nada é injetado na sessão por hook e não muda o que a OS exige.'
---

# Depurar

Técnica opcional de executor. Vale quando a OS a cita ou quando você, executor, acha que ajuda. Sem isso, siga a OS e a skill
`executor`. Ela não muda critério de pronto, escopo nem recurso.

Adaptado do Superpowers (`obra/superpowers`, 7.1.0, commit `522986d`, MIT, © 2025 Jesse Vincent); texto reescrito para a sede InToca.
O aviso completo está em `THIRD-PARTY-NOTICES.md`.

## Quando usar

- Teste que falha, erro que não era o esperado, resultado diferente do pedido, falha que só aparece às vezes.
- Uma correção que não resolveu: pare de corrigir e comece pela causa.

## Regra de ouro

Ache a causa antes de mudar o código. Correção no sintoma esconde o defeito e abre outro em outro lugar.

## As quatro fases

1. **Causa.** Leia a mensagem de erro inteira (arquivo, linha, código). Reproduza do mesmo jeito mais de uma vez; sem
   reprodução, junte dados em vez de chutar. Veja o que mudou (`git diff`, `git log`, dependência, configuração, máquina).
   Em cadeia de peças (hook, script, arquivo), confira o que entra e o que sai de cada uma antes de dizer onde quebra.
2. **Padrão.** Ache um caso parecido que funciona no mesmo pacote e liste toda diferença com o que quebra, mesmo a que
   parece não importar.
3. **Hipótese.** Escreva uma frase: "acho que X é a causa, porque Y". Teste com a menor mudança possível, uma variável de
   cada vez. Não deu certo: nova hipótese, não mais uma correção por cima. Se não entendeu, diga que não entendeu.
4. **Correção.** Quando for mudança de código, um teste que reproduz o defeito primeiro (veja `/intoca:teste-primeiro`); para
   texto, documentação ou configuração, veja a seção "Quando não pede" de `/intoca:teste-primeiro`. Uma correção só, sem aproveitar
   para arrumar outras coisas. Rode o teste e o resto do que você tocou. Antes de dizer que resolveu, `/intoca:verificar`.

## Rastrear de trás para frente

O defeito aparece fundo, mas a origem fica longe. Parta do ponto onde o erro aparece, pergunte quem chamou e com qual valor, e suba
até achar quem entregou o valor errado. Conserte nesse ponto, não onde o erro apareceu.
Exemplo nosso: um hook grava um arquivo na pasta errada. O `writeFileSync` é só o efeito. Quem passou o caminho? De qual
`cwd` (a pasta em que o programa estava rodando) ele veio? Quem chamou o hook com aquele `cwd`? Se não basta, registre a
pilha de chamadas e o `cwd` um instante antes da operação (`new Error().stack`), rode, leia, e tire o registro ao terminar.

## Defesa em camadas

Achada e corrigida a causa na origem, vale conferir os pontos por onde o dado passa (entrada, regra, guarda do ambiente,
registro de diagnóstico), para o defeito não voltar por outro caminho. Só o que cabe na OS e no recurso: o resto vira
sugestão no relatório, sem execução.

## Esperar a condição, não o tempo

Pausa fixa em teste (`setTimeout`, `sleep`) é palpite: passa na máquina livre e falha na carregada. Espere o fato que
importa (o arquivo apareceu, a porta responde, o processo saiu), com limite de tempo e mensagem que diz o que faltou. Pausa
fixa só quando o tempo é o que se testa, e com um comentário que diz por quê.
Exemplo nosso: o teste sobe um processo `node` e lê o arquivo que ele grava. Espere o arquivo existir, com limite, em vez
de dormir dois segundos.

## Quando as correções não funcionam

Valem as duas tentativas da skill `executor`: duas tentativas que falharam vão ao relatório, com o que foi tentado e o pedido de
nível acima. A ideia desta técnica é parar e questionar o desenho (cada correção abre problema novo, ou pede reforma grande),
não insistir em mais uma. Questionar o desenho é dúvida que muda o rumo: veja "Dúvida não vira conversa" abaixo.


## O que muda ao usar aqui

- **Descartar é só o que é seu.** Desfaça ou jogue fora apenas o que você escreveu nesta OS. Nunca reverta nem limpe
  alteração que não é sua (regra 9); se ela atrapalha, conte no relatório.
- **Dúvida não vira conversa.** Dúvida que muda o rumo (regra 11): só quando o regimento da sede dispensa a parada e a escolha tem volta, decide, grava a decisão com o motivo em `ops/decisoes/` e cita o arquivo no relatório. Quando não tem volta (produção, exclusão irreversível, envio a terceiros, gasto), registra como pendência e para; regimento que não dispensa ou não diz, também. Na dúvida se tem volta, para.
- **Registro de diagnóstico não leva segredo.** Mostre se uma variável existe, nunca o valor (regra 6). Tire o registro
  temporário antes do commit.
- **Se uma regra desta skill disputar com outra fonte, vale o regimento da sede, a carta do projeto se for mais estrita, e as skills `triagem`, `executor` e `encerrar`.**

## Não faz

- Não amplia o escopo: defeito fora do recurso vai para o relatório.
- Não impõe passo: sem a OS citar e sem você achar útil, não se aplica.
- Não manda baixar, instalar nem rodar nada que não seja o teste ou o comando do próprio recurso.
