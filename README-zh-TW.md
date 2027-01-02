# dsh-hidden-risk-map

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **P0 法規時效預警（2026-05-01）**：涉危化品重大隱患判定交叉引用須對齊 2026-05-01 施行的《中華人民共和國危險化學品安全法》（主席令第 64 號）。

## 簡介

`dsh-hidden-risk-map` 是一款面向安全管理員與隱患排查崗的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的安全隱患台帳（每條已登記隱患一行），依據隨包規則庫 `rules/hidden-risk-map.yaml`（`HR-001`–`HR-004`）透過字面關鍵字將每行映射到《工貿企業重大事故隱患判定標準》（應急管理部令第 10 號）候選條款，並明確列明未映射行、移交其他規定管轄的行、缺失整改閉環欄位的行及高頻命中條款，為人工複核提供精確線索。

![dsh-hidden-risk-map 工具卡片截圖](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

2. 在對話中試跑自帶範例（`samples/quickstart/input/HR-001-unsafe.json`）：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. 或建置後執行離線驗證腳本：

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

期望輸出摘要：`{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`。

## 核心能力

- **未映射行顯式暴露**：`HR-001` 將未匹配到任何條款關鍵字的台帳行逐條列出並標明可能原因，避免被誤讀為「零隱患」。
- **嚴格遵循第 10 號令與第二條邊界**：僅引用現行應急管理部令第 10 號（已廢止 2017 版），`HR-002` 將危化品、消防（火災）、燃氣與特種設備等由其他規定管轄的隱患明確報為「改查相應規定」。
- **可配整改閉環與高頻聚集提示**：配置 `requiredFields` 後由 `HR-003` 核對整改閉環欄位；配置 `maxHitsPerClause` 後由 `HR-004` 提示單一條款高頻命中。
- **拒絕猜測欄名與唯讀保障**：缺失 `隐患描述` 等標準文字欄時直接拒絕材料並列明實際欄名；純記憶體執行，不連網、不改原件。

## 工作原理

外掛讀取台帳 `entries[]` 中的隱患描述文字，按規則包內建關鍵字表逐行映射到第三條通用條款或第四至十四條行業條款，經由 `HR-001`–`HR-004` 分流產出 `issues[]`、`skipped[]` 與非致命解析提示 `warnings`。

![dsh-hidden-risk-map 映射矩陣與流程](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## 命令、工具與介面

- **工具**：`hidden_risk_map`（支援 JSON/YAML 檔案路徑或內聯內容；完整參數與規則詳見 [docs/configuration.md](docs/configuration.md)）。
- **介面**：不註冊額外用戶端 slot 或命令，映射報告直接透過 DSH 宿主工具卡片展示。

## 配置

外掛級配置支援 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`；規則級支援擴充 `HR-001` `keywords`、設定 `HR-002` `industry`、`HR-003` `requiredFields` 與 `HR-004` `maxHitsPerClause`。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **執行權限**：純本地唯讀 ESM 外掛，`network: false`、`writes: []`，不連網、不呼叫外部模型、不修改使用者原件。
- **關鍵字檢索而非定性裁決**：關鍵字表為人工歸納的檢索詞，不做模糊語義推斷；僅產出候選條款線索，不判定是否構成重大事故隱患，也不判斷整改銷號。
- **移交其他規定邊界**：依據判定標準第二條，危險化學品、消防、燃氣與特種設備不在此標準下映射，直接提示改查相應規定。

## 相容性

- **宿主與執行環境**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`。
- **變更記錄**：見 [CHANGELOG.md](CHANGELOG.md)。

## 擴展與進階

- **補充企業習慣用詞與行業口徑**：複製 `rules/hidden-risk-map.yaml`，在 `HR-001` 的 `clauses[].keywords` 中追加慣用表述並配置 `HR-002`/`HR-003`，透過 `rulesFile` 載入。
- **與應急預案及危化品核查聯動**：可結合 `dsh-emergency-plan` 與 `dsh-hazchem-check` 協同核查。

## FAQ

**台帳跑完一條條款都沒命中，是否說明沒有重大事故隱患？**
不是。`HR-001` 會把所有未匹配到關鍵字的行明確列為「未映射」，絕不能讀成「零隱患」。

**匯出台帳裡沒有 `隐患描述` 欄，外掛會自動挑最長的欄嗎？**
不會。讀取器按預設候選欄名清單查找，全部缺失時拒絕材料並列出實際欄名。

**涉及消防或特種設備的行，為什麼沒有映射到工貿條款？**
判定標準第二條明確將危化品、消防、燃氣與特種設備交由其他規定管轄，`HR-002` 據此提示改查相應規定。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-hazchem-check`、`dsh-hazplan-check`、`dsh-emergency-plan` 等安全合規外掛協同使用。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行類型檢查、單元測試、`check:citations`、README 同步校驗、自包含校驗與鎖檔案檢查。本專案採用 [Apache-2.0](LICENSE) 授權條款。
