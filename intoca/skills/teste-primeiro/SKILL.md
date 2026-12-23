---
name: teste-primeiro
description: 'Técnica opcional de executor para mudar código com teste: escrever o teste, ver falhar, fazer passar e só então refatorar. Só se aciona quando a OS a cita ou quando o executor julga que ajuda; o texto só é lido quando a skill é acionada, nada é injetado na sessão por hook, não vale para texto, documentação nem configuração e não muda o que a OS exige.'
---

# Teste primeiro

Técnica opcional de executor. Vale quando a OS a cita ou quando você, executor, acha que ajuda numa mudança de código. Sem
isso, siga a OS e a skill `executor`. Ela não muda critério de pronto, escopo nem recurso.

Adaptado do Superpowers (`obra/superpowers`, 7.1.0, commit `522986d`, MIT, © 2025 Jesse Vincent); texto reescrito para a sede InToca.
O aviso completo está em `THIRD-PARTY-NOTICES.md`.

## Quando usar

- Função nova, correção de defeito, mudança de comportamento no código do pacote ou do projeto.
- Defeito achado: o teste que o reproduz vem primeiro (a causa se acha com `/intoca:depurar`).

## Quando não pede

Texto, documentação, configuração e protótipo descartável (jogado fora ao fim) não pedem teste primeiro. Código gerado
também não, salvo o que você mexer à mão. Se a OS ou a carta do projeto exige teste, a exigência vale.

## Regra de ouro

Teste que você não viu falhar pode estar testando a coisa errada. Escreva o teste, veja-o falhar pelo motivo certo, só
então escreva o código.

## Vermelho, verde, refatorar

Vermelho é o teste falhando; verde, o teste passando; refatorar é arrumar o código sem mudar o que ele faz.

1. **Vermelho.** Um teste, um comportamento, com nome que diz o que deve acontecer. Use o código real; dublê (peça de faz de
   conta no lugar da real) só quando o real é lento ou externo.
2. **Ver falhar.** Rode e confirme que falha (não que dá erro de digitação ou de importação) e que a mensagem é a esperada,
   porque falta o comportamento. Passou de primeira? Ele testa o que já existe: corrija o teste.
3. **Verde.** O código mais simples que passa. Nada de enfeite nem de recurso que o teste não pede.
4. **Ver passar.** O teste passa, o resto da suíte do que você tocou continua passando e a saída está limpa. Falha que
   apareceu, mesmo de teste que não é seu, entra no relatório pelo nome.
5. **Refatorar.** Só no verde: tirar repetição, melhorar nomes. Sem comportamento novo.

Exemplo nosso: no teste do pacote (Node), um caso novo checa que a skill existe e tem o crédito. Escreva o caso antes da
skill, rode `node plugin/intoca/tests/hooks.test.mjs --grupo=pacote`, veja o caso reprovar por falta da skill, crie a
skill, rode de novo.

## Um teste bom nomeia o defeito que pegaria

Antes de escrever o corpo, diga qual mudança no código faria o teste falhar e se essa mudança seria um defeito ou uma
decisão. Sem resposta, o teste não vale: refaça em torno de um comportamento que dá para observar. Teste que só falha quando
alguém decide mudar uma constante ou o texto exato de uma mensagem dorme diante do defeito de verdade.

## Esperado calculado à mão

O resultado que o teste espera é um valor escrito por você, conferido à mão, nunca do próprio código testado nem de um auxiliar dele. Se o mesmo
código monta os dois lados da comparação, o teste passa de qualquer jeito.

## Nada de testar o dublê

Afirmação sobre o dublê passa quando o dublê está lá e não diz nada do componente. Afirme o comportamento do componente real.
Se precisar de dublê, troque só o que é lento ou externo, mantenha real o que o teste usa, dê ao dublê a estrutura completa
dos dados reais e uma amostra própria para cada ramo (sucesso, erro, dado malformado). Método que só o teste chama fica no
auxiliar de teste, não no código de produção.

## Teste de comportamento, não de texto solto

Para script, rode com entradas controladas e confira saída, efeito e código de saída. Para skill, doc ou configuração,
confira só o que o regimento ou a licença exigem (o campo, o crédito, a contagem), não frase enfeitada. Texto escrito para
gente não ganha teste.

## Estragar o código de propósito (verificação por mutação)

Antes de dar por pronto, estrague o código de propósito, ao menos de cabeça, e confira que algum teste reclama: constante
errada, ramo trocado, efeito que falta, retorno vazio, validação ausente. Mutação que nenhum teste pega mostra
comportamento sem proteção ou teste sem valor. Nossa suíte do pacote já faz isso nos casos "com mutação". Se estragar de
verdade, estrague só o que você escreveu nesta OS, desfaça por edição e confira no `git diff` que voltou ao que era.

## O que muda ao usar aqui

- **Código escrito antes do teste.** Ponha de lado ou descarte o que você mesmo escreveu nesta OS e refaça a partir do teste.
  Nunca apague nem reverta o que não é seu (regra 9), e não use `git checkout` nem `git stash` num arquivo com alteração
  de outro.
- **Dúvida não vira conversa.** Dúvida que muda o rumo (regra 11): só quando o regimento da sede dispensa a parada e a escolha tem volta, decide, grava a decisão com o motivo em `ops/decisoes/` e cita o arquivo no relatório. Quando não tem volta (produção, exclusão irreversível, envio a terceiros, gasto), registra como pendência e para; regimento que não dispensa ou não diz, também. Na dúvida se tem volta, para. Exemplo: a OS não diz se a mudança pede teste.
- **Regra com exceção.** As exceções de "Quando não pede" são estas; não precisa pedir outra.
- **Se uma regra desta skill disputar com outra fonte, vale o regimento da sede, a carta do projeto se for mais estrita, e as skills `triagem`, `executor` e `encerrar`.**

## Não faz

- Não amplia o escopo: teste de código fora do recurso vai para o relatório.
- Não vira exigência: sem a OS citar e sem você achar útil, não se aplica.
- Não declara pronto: o pronto passa por `/intoca:verificar` e pela skill `encerrar`.
