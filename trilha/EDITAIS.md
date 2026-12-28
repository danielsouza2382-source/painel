# Como manter os editais da trilha atualizados

A aba Currículo estima quantos pontos o currículo faz em cada seleção de residência médica (acesso direto).

## Onde mexer

- `trilha/index.html`, entre `/*EDITAIS-INICIO` e `/*EDITAIS-FIM*/`: missões (`W`) e pontos (`score`). É o código que vale; não há etapa de build.
- `trilha/editais.json`: o radar. `checado` é a data da última verificação, `novidades` (a mais nova primeiro) são as mudanças e `bancas` é a situação de cada seleção (`c`: conta currículo ou não).
- `tools/trilha-teste.mjs`: valores esperados. Rode `node tools/trilha-teste.mjs` na raiz.

## Bancas no cálculo

`U` USP-SP, `N` Unicamp, `E` ENARE (barema 2024/25, só referência), `M` PSU-MG, `H` HCPA, `I` Rede D'Or (IDOR), `R` RESIMED (sem o item de internato de 2 anos, que o app não registra). Cada item de `BC` é `[nome, total, mínimo para não ser eliminado]`.

Nas missões, cada linha é `[id, texto, quantas vezes ainda rende, tipo, leitura da versão antiga]`. **Nunca renomeie nem apague um id de missão ou de linha**: as marcações do usuário estão salvas com eles, no repositório privado. Para critério novo, crie um id novo.

## Regras

1. Pontos só mudam com documento oficial da banca (edital, anexo ou retificação). Guia de cursinho serve para achar o documento. O HCPA ainda está com guias: trocar pelo barema oficial quando der.
2. Critério igual entre bancas fica numa missão só.
3. Se a regra de repetição for ambígua, use a leitura que dá menos pontos e explique no radar.
4. Edital mais novo substitui o do ciclo anterior. O ENARE só volta a ser "vigente" se um edital novo trouxer análise curricular.
5. Este repositório é público: nada de notas, nomes ou dados do usuário aqui.
