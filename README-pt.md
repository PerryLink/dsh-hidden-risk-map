# dsh-hidden-risk-map

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Aviso regulatório P0 (2026-05-01)**: Referências cruzadas sobre determinação de grandes perigos com produtos químicos perigosos devem alinhar-se à *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial n.º 64), vigente desde 2026-05-01.

## Visão geral

`dsh-hidden-risk-map` é um plugin offline e somente leitura do DeepSeek Harness (DSH) para gestores de EHS e revisores de inspeção de riscos. Lê registros JSON/YAML de riscos de segurança e mapeia cada linha por palavras-chave literais em `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) para cláusulas candidatas da Ordem MEM n.º 10, exibindo linhas não mapeadas, itens sob outros regimes, campos de encerramento ausentes e cláusulas de alta incidência.

![Cartão de ferramenta dsh-hidden-risk-map](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## Início rápido

1. Instalar o plugin:

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. Testar no chat com a amostra incluída (`samples/quickstart/input/HR-001-unsafe.json`):

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. Ou compilar e executar o script offline:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Resumo esperado: `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`.

## Principais recursos

- **Exposição explícita de linhas não mapeadas (`HR-001`)**: Lista toda linha sem correspondência para evitar interpretar «0 cláusulas» como «0 riscos».
- **Ordem MEM n.º 10 e limites do artigo 2 (`HR-002`)**: Cita apenas a edição vigente e direciona químicos perigosos, incêndio, gás e equipamentos especiais às normas próprias.
- **Verificações configuráveis de encerramento e agrupamento (`HR-003`/`HR-004`)**: Suporta `requiredFields` e `maxHitsPerClause`.
- **Detecção estrita de colunas e somente leitura**: Rejeita tabelas sem coluna de descrição reconhecida em vez de adivinhar; roda em memória sem rede ou gravação.

## Como funciona

Lê os textos de risco em `entries[]`, aplica correspondência literal frente ao artigo 3 geral e artigos setoriais 4–14, e produz `issues[]`, `skipped[]` e `warnings` via `HR-001`–`HR-004`.

![Fluxo de mapeamento de dsh-hidden-risk-map](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `hidden_risk_map` (caminhos JSON/YAML ou conteúdo inline; detalhes em [docs/configuration.md](docs/configuration.md)).
- **Interface**: Renderizada diretamente no cartão de ferramenta do host DSH.

## Configuração

As chaves de plugin incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`. Opções por regra (`keywords`, `industry`, `requiredFields`, `maxHitsPerClause`) estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: ESM local somente leitura (`network: false`, `writes: []`) sem rede, modelos externos ou gravação em disco.
- **Busca por palavras-chave, não decisão legal**: Sem inferência semântica difusa; fornece apenas pistas para revisão humana.
- **Exclusão entre regimes**: Segundo o artigo 2 da Ordem MEM n.º 10, químicos perigosos, incêndio, gás e equipamentos especiais são encaminhados às normas específicas.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Vocabulário corporativo e setor**: Copie `rules/hidden-risk-map.yaml` para ampliar `clauses[].keywords`, definir `industry` e `requiredFields`, e aponte `rulesFile`.
- **Fluxos integrados**: Combine com `dsh-emergency-plan` e `dsh-hazchem-check`.

## FAQ

**Se nenhuma cláusula corresponder, isso significa ausência de grandes riscos?**
Não. `HR-001` lista todas as linhas não mapeadas para conferência manual.

**E se a tabela não tiver a coluna `隐患描述`?**
O leitor rejeita o arquivo e informa as colunas encontradas sem adivinhar.

**Por que itens de incêndio ou equipamentos especiais não são mapeados para cláusulas industriais?**
O artigo 2 da Ordem MEM n.º 10 delega esses temas a outros regulamentos, sinalizados por `HR-002`.

## Ecossistema e interoperabilidade

Integra a família de plugins DSH da PerryLink junto com `dsh-hazchem-check`, `dsh-hazplan-check` e `dsh-emergency-plan`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes, `check:citations`, sincronia de README, verificação autocontida e lockfile. Licenciado sob [Apache-2.0](LICENSE).
