# dsh-hidden-risk-map

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

> **Aviso regulatório P0 (2026-05-01)**: Referências cruzadas a determinações de perigos maiores com produtos químicos perigosos devem estar alinhadas à *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial n.º 64), em vigor desde 2026-05-01.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,319** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hidden-risk-map); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-hidden-risk-map` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a gestores de EHS e revisores de inspeção de riscos. Ele lê um registro de perigos de segurança em JSON ou YAML (uma linha por perigo registrado) e mapeia cada linha via palavras-chave literais em `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) para cláusulas candidatas dos *Critérios para Determinação de Perigos de Acidentes Maiores em Empresas Industriais e Comerciais* (Ordem MEM n.º 10), listando explicitamente linhas não mapeadas, itens de outro regime, campos de ação corretiva ausentes e cláusulas com alta incidência.

![dsh-hidden-risk-map tool card screenshot](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. Ative-o no patch do seu perfil (funciona imediatamente com `rules/hidden-risk-map.yaml`):

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
```

3. Verifique o registro e execute o exemplo incluído (execute `pnpm run build` primeiro para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hidden-risk-map'
node samples/quickstart/run.mjs --json
```

Resumo de saída esperado: `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}` (conforme `samples/quickstart/expected/result.json`). Desinstale com `dsh plugin --profile <name> remove dsh-hidden-risk-map`.

## Principais recursos

- **Relatório explícito de linhas não mapeadas**: `HR-001` exibe cada linha do registro sem correspondência de palavra-chave em vez de descartá-la silenciosamente, evitando que "0 cláusulas correspondentes" seja lido como "0 perigos".
- **Limites da Ordem MEM n.º 10 e Artigo 2**: Cita apenas a Ordem MEM n.º 10 vigente (nunca a edição revogada de 2017), enquanto `HR-002` sinaliza itens de produtos químicos perigosos, incêndio, gás e equipamentos especiais como regidos por outras normas.
- **Verificações configuráveis de fechamento e agrupamento**: Ative `HR-003` (`requiredFields`) para verificar colunas de fechamento de ações corretivas e `HR-004` (`maxHitsPerClause`) para sinalizar cláusulas atingidas por muitas linhas.
- **Detecção estrita de colunas e segurança somente leitura**: Rejeita registros sem colunas reconhecidas de descrição de perigo em vez de adivinhar o campo mais longo; roda estritamente em memória sem rede ou gravação de arquivos.

## Como funciona

O plugin lê o texto de perigo de `entries[]`, compara palavras-chave literais com o Artigo 3 geral e os Artigos setoriais 4–14, e direciona achados por `HR-001`–`HR-004` para `issues[]`, `skipped[]` e `warnings` não fatais de análise.

![dsh-hidden-risk-map mapping matrix and flow](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## Comandos, ferramentas e UI

- **Ferramenta**: `hidden_risk_map` (aceita caminhos JSON/YAML ou material inline; lista completa de parâmetros, tabela de regras e precedência de colunas em [docs/configuration.md](docs/configuration.md)).
- **UI**: Renderiza diretamente pelo cartão de ferramenta do host DSH sem registrar slots de cliente ou comandos slash extras.

## Configuração

As chaves de plugin incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; as opções de regra permitem estender `keywords` de `HR-001` e configurar `industry` de `HR-002`, `requiredFields` de `HR-003` e `maxHitsPerClause` de `HR-004`. Consulte [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
      config:
        disabledRules: [HR-004]
        timeoutMs: 180000
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM puramente local e somente leitura (`network: false`, `writes: []`), sem requisições de rede, chamadas a modelos ou alterações em arquivos.
- **Busca por palavras-chave, não determinação legal**: A lista de palavras-chave é um auxílio de busca curado por humanos, não texto legal, e não faz inferência semântica difusa. Os resultados são apenas pistas de revisão, nunca determinações legais de perigo grave.
- **Exclusão entre regimes**: Sob o Artigo 2 da Ordem MEM n.º 10, produtos químicos perigosos, incêndio, gás combustível e equipamentos especiais são sinalizados para consulta às respectivas normas.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` e `pnpm@11.7.0`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Vocabulários empresariais e filtros setoriais**: Copie `rules/hidden-risk-map.yaml` para adicionar terminologia do local em `clauses[].keywords` de `HR-001`, definir `industry` de `HR-002` e configurar `requiredFields` de `HR-003`, e aponte `rulesFile` para seu YAML personalizado.
- **Fluxos de segurança combinados**: Combine com `dsh-emergency-plan` e `dsh-hazchem-check` para cobrir completude do plano de emergência e consistência de inventário químico junto ao mapeamento de riscos.

## Perguntas frequentes

**Se zero cláusulas corresponderem ao meu registro, isso significa que não há perigos de acidente maior?**
Não. `HR-001` lista explicitamente cada linha sem correspondência como não mapeada para que revisores verifiquem se pertence a outro setor, outro regime ou usa redação diferente.

**O que acontece se minha tabela exportada não tiver a coluna `隐患描述`?**
O leitor rejeita a entrada e lista as colunas realmente encontradas em vez de adivinhar o campo de texto mais longo, evitando que IDs ou datas sejam tratados silenciosamente como descrições.

**Por que itens de incêndio ou equipamentos especiais não são mapeados para cláusulas industriais e comerciais?**
O Artigo 2 da Ordem MEM n.º 10 delega produtos químicos perigosos, incêndio, gás e equipamentos especiais a outras normas, então `HR-002` direciona os revisores explicitamente a esses regimes.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness de [PerryLink](https://github.com/PerryLink), complementando `dsh-hazchem-check`, `dsh-hazplan-check` e `dsh-emergency-plan`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guardas de citação (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
