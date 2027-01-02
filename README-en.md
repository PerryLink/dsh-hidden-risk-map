# dsh-hidden-risk-map

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

> **P0 Regulatory Freshness Notice (2026-05-01)**: Cross-references to major hazardous-chemical hazard determinations must align with the *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64), effective 2026-05-01.

<!-- automd:npm-downloads -->
> npm total downloads: **5,319** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hidden-risk-map); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-hidden-risk-map` is an offline, read-only DeepSeek Harness (DSH) plugin for EHS managers and hazard-inspection reviewers. It reads a JSON or YAML safety hazard register (one row per recorded hazard) and maps each row via literal keywords in `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) to candidate clauses of the *Criteria for Determining Major Accident Hazards in Industrial and Trade Enterprises* (MEM Order No. 10), explicitly listing unmapped rows, cross-regime items, missing corrective-action fields, and high-hit clauses.

![dsh-hidden-risk-map tool card screenshot](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/HR-001-unsafe.json`)*


2. Enable it in your profile patch (works out of the box with `rules/hidden-risk-map.yaml`):

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
```

3. Verify registration and run the bundled sample (run `pnpm run build` first to emit `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hidden-risk-map'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hidden-risk-map'
node samples/quickstart/run.mjs --json
```

Expected output summary: `{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}` (matching `samples/quickstart/expected/result.json`). Uninstall via `dsh plugin --profile <name> remove dsh-hidden-risk-map`.

**First-run chat prompt:** *"Check my hidden-hazard register with `hidden_risk_map` and list entries missing owners, due dates, or closure status."*

## Core Capabilities

- **Explicit unmapped-row reporting**: `HR-001` surfaces every register row that matches no keyword rather than dropping it silently, preventing "0 matched clauses" from being misread as "0 hazards."
- **MEM Order No. 10 & Article 2 boundaries**: Cites only the active MEM Order No. 10 (never the repealed 2017 edition), while `HR-002` flags hazardous-chemical, fire, gas, and special-equipment entries as governed by other regulations.
- **Configurable closure and clustering checks**: Enable `HR-003` (`requiredFields`) to verify corrective-action closure columns and `HR-004` (`maxHitsPerClause`) to flag clauses hit by unusually many rows.
- **Strict column detection & read-only safety**: Rejects registers lacking recognized hazard-description columns instead of guessing the longest field; runs strictly in memory with zero network or file writes.

## How It Works

The plugin reads hazard text from `entries[]`, matches literal keywords against general Article 3 and sector Articles 4–14, and routes findings through `HR-001`–`HR-004` into `issues[]`, `skipped[]`, and non-fatal parse `warnings`.

![dsh-hidden-risk-map mapping matrix and flow](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## Commands, Tools & UI

- **Tool**: `hidden_risk_map` (accepts JSON/YAML file paths or inline material; full parameter list, rule table, and column precedence in [docs/configuration.md](docs/configuration.md)).
- **UI**: Renders directly via the DSH host tool card without registering extra client slots or slash commands.

## Configuration

Plugin-level keys include `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs`; rule-level options support extending `HR-001` `keywords` and configuring `HR-002` `industry`, `HR-003` `requiredFields`, and `HR-004` `maxHitsPerClause`. See [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
      config:
        disabledRules: [HR-004]
        timeoutMs: 180000
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local, read-only ESM plugin (`network: false`, `writes: []`) with zero outbound network requests, model calls, or file mutations.
- **Keyword Retrieval, Not Legal Determination**: The keyword list is a human-curated retrieval aid rather than statutory text and performs no fuzzy semantic inference. Outputs are review leads only—never determinations of major accident hazards or corrective-action sign-offs.
- **Cross-Regime Exclusion**: Under Article 2 of MEM Order No. 10, hazardous chemicals, fire safety, fuel gas, and special equipment are flagged to consult their respective regulations rather than mapped here.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`, and `pnpm@11.7.0`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Enterprise Vocabularies & Sector Filters**: Copy `rules/hidden-risk-map.yaml` to append site-specific terminology to `HR-001` `clauses[].keywords`, set `HR-002` `industry`, and configure `HR-003` `requiredFields`, then point `rulesFile` to the custom YAML.
- **Combined Safety Workflows**: Pair with `dsh-emergency-plan` and `dsh-hazchem-check` to cover emergency-plan completeness and hazardous-chemical inventory consistency alongside hazard mapping.

## FAQ

**If zero clauses match my register, does that mean there are no major accident hazards?**
No. `HR-001` explicitly lists every unmatched row as unmapped so reviewers can check whether it belongs to another sector, another regulatory regime, or uses different phrasing.

**What happens if my exported table lacks a `隐患描述` column?**
The reader rejects the input and lists the columns it actually found rather than guessing the longest text field, preventing IDs or dates from being silently treated as hazard descriptions.

**Why aren't fire-safety or special-equipment items mapped to industrial-trade clauses?**
Article 2 of MEM Order No. 10 delegates hazardous chemicals, fire, gas, and special equipment to other regulations, so `HR-002` explicitly directs reviewers to consult those regimes.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family, complementing `dsh-hazchem-check`, `dsh-hazplan-check`, and `dsh-emergency-plan`. See all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs type-checking, Vitest tests, citation guards (`check:citations`), README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
