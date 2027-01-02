# dsh-hidden-risk-map

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 法令鮮度アラート（2026-05-01）**：危険化学品に関わる重大事故リスク判定の相互参照は 2026-05-01 施行の『中華人民共和国危険化学品安全法』（主席令第 64 号）に準拠する必要があります。

## 概要

`dsh-hidden-risk-map` は、EHS 管理者および安全リスク点検担当者向けの DeepSeek Harness（DSH）オフライン読み取り専用プラグインです。JSON/YAML の安全リスク台帳を読み込み、`rules/hidden-risk-map.yaml`（`HR-001`–`HR-004`）のリテラルキーワードで『工貿企業重大事故隠患判定基準』（応急管理部令第 10 号）の候補条項にマッピングし、未マップ行、他法令管轄行、是正クローズ項目欠落、高頻度ヒット条項を明示します。

![dsh-hidden-risk-map ツールカード](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## クイックスタート

1. プラグインをインストール：

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. チャットで同梱サンプル（`samples/quickstart/input/HR-001-unsafe.json`）を試す：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. またはビルド後にオフラインスクリプトを実行：

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

期待されるサマリー：`{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`。

## 主な機能

- **未マップ行の明示（`HR-001`）**：どのキーワードにも一致しない行をすべて明示し、「0 件一致＝リスクなし」と誤解されるのを防ぎます。
- **第 10 号令および第 2 条境界の厳守（`HR-002`）**：現行の第 10 号令のみを参照し、危険化学品・消防・ガス・特種設備は他規定参照として明示します。
- **是正クローズ・集中ヒット検知（`HR-003`/`HR-004`）**：`requiredFields` で是正完了項目を、`maxHitsPerClause` で単一条項への集中ヒットを確認できます。
- **厳格な列検出と読み取り専用**：既知のリスク説明列がない場合は推測せず拒否し、ローカルメモリ内で完全オフライン動作します。

## 仕組み

台帳の `entries[]` からリスク記述を読み取り、第 3 条共通条項および第 4–14 条業種条項へキーワード照合し、`HR-001`–`HR-004` により `issues[]`、`skipped[]`、`warnings` を出力します。

![dsh-hidden-risk-map マッピングフロー](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`hidden_risk_map`（JSON/YAML ファイルまたはインライン文字列に対応。詳細は [docs/configuration.md](docs/configuration.md)）。
- **UI**：DSH ホストのツールカード上に直接表示されます。

## 設定

プラグイン設定として `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs` をサポートします。ルール単位の `keywords`、`industry`、`requiredFields`、`maxHitsPerClause` は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **権限**：ローカル読み取り専用 ESM（`network: false`、`writes: []`）。
- **キーワード検索であり法的判定ではない**：曖昧推論を行わず候補条項のヒントのみを返し、重大事故リスク該当性や是正完了を裁定しません。
- **他規定への移管境界**：第 10 号令第 2 条に基づき危険化学品・消防・ガス・特種設備は該当規定の参照を促します。

## 互換性

- **ホスト・ランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）、Node.js `^24.22.3 || >=26.13.1`。
- **履歴**：[CHANGELOG.md](CHANGELOG.md) を参照してください。

## 拡張と応用

- **自社用語と業種設定**：`rules/hidden-risk-map.yaml` を複製して `clauses[].keywords`・`industry`・`requiredFields` を追加し、`rulesFile` で読み込みます。
- **安全点検連携**：`dsh-emergency-plan` および `dsh-hazchem-check` と併用できます。

## FAQ

**1 件も条項に一致しなかった場合、重大リスクがないと言えますか？**
いいえ。`HR-001` は不一致行をすべて「未マップ」として列挙するため、他業種や表現差異を必ず人が確認してください。

**`隐患描述` 列がない台帳では最長の列を自動選択しますか？**
いいえ。事前定義の候補列名が見つからない場合は推測せず入力を拒否し、実際の列名一覧を返します。

**消防や特種設備の行が工貿条項にマップされないのはなぜですか？**
第 10 号令第 2 条により他法令管轄とされるため、`HR-002` が該当規定の参照を明示します。

## エコシステムと相互運用性

PerryLink の DeepSeek Harness プラグイン群の一部であり、`dsh-hazchem-check`、`dsh-hazplan-check`、`dsh-emergency-plan` と併用できます。全一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は型検査、テスト、`check:citations`、README 同期、自己完結性、ロックファイル検査を実行します。ライセンスは [Apache-2.0](LICENSE) です。
