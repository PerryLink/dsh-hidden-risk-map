# Major Hazard Clause Mapping (dsh-hidden-risk-map)

> **P0 Regulatory Freshness Notice (2026-05-01)**: Cross-references to major hazardous-chemical hazard determinations must align with the *Hazardous Chemicals Safety Law of the PRC* (Presidential Order No. 64), effective 2026-05-01.

An offline, read-only DeepSeek Harness (DSH) plugin for EHS managers and hazard-inspection reviewers. It reads JSON/YAML safety hazard registers and maps each row via literal keywords in `rules/hidden-risk-map.yaml` (`HR-001`–`HR-004`) to candidate clauses of the *Criteria for Determining Major Accident Hazards in Industrial and Trade Enterprises* (MEM Order No. 10), explicitly surfacing unmapped rows, cross-regime entries, missing corrective-action fields, and high-hit clauses.

## When to Use

- Organizing industrial-and-trade safety hazard registers against active MEM Order No. 10 (general Article 3 and sector Articles 4–14).
- Preventing silent false negatives: `HR-001` lists every unmatched row, while `HR-002` flags hazardous chemicals, fire, fuel gas, and special equipment to consult their governing regulations under Article 2.
- Enabling configurable closure checks (`HR-003` `requiredFields`) and clause-clustering alerts (`HR-004` `maxHitsPerClause`).

## Try This First After Install

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Evaluates `samples/quickstart/input/HR-001-unsafe.json` (or run `node samples/quickstart/run.mjs --json`) with expected summary `issueCount: 1` (`warn: 1`, `skippedCount: 3`).

## Core Capabilities

- **Explicit Unmapped Rows (`HR-001`)**: Ensures "0 matched clauses" is never misread as "0 hazards".
- **MEM Order No. 10 & Article 2 Guardrails (`HR-002`)**: Cites only the active edition and redirects out-of-scope regimes.
- **Configurable Closure & Clustering (`HR-003`/`HR-004`)**: Extend enterprise keywords and required closure fields via `rulesFile`.
- **Strict Column Detection & Read-Only Safety**: Rejects tables lacking recognized hazard-description columns rather than guessing; registers `R0` tool `hidden_risk_map`.

## Scope & Boundaries

- Keyword matching provides review leads only, with no fuzzy semantic inference; it never determines whether an issue constitutes a statutory major accident hazard or certifies corrective closure.
