# dsh-hidden-risk-map 配置与规则参考

> **P0 法规时效预警（2026-05-01）**：涉危化品重大隐患判定交叉引用须对齐 2026-05-01 施行的《中华人民共和国危险化学品安全法》（主席令第 64 号）。

本文档列出 `dsh-hidden-risk-map` 的全部插件配置键、规则表（`HR-001`–`HR-004`）、规则级参数、材料格式与依据标准。

## 插件配置键

全部可调参数定义在 `src/config.ts` 的 Schemastery `Config` 中，可在 `cordis.yml` / profile patch 中覆盖。按 `id` 覆盖会替换整行，请重述所有需要的键。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/hidden-risk-map.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用条目会逐条记录在 `skipped` 中 |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则清单（`rules/hidden-risk-map.yaml`）

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `HR-001` | 台账每一行均定位至候选条款，或明确列为未映射（绝不静默丢弃） | `warn` | `derived-from-principle` |
| `HR-002` | 命中条款属于本部署行业，或将危化品/消防/燃气/特种设备报为「改查其他规定」 | `warn` | `direct` |
| `HR-003` | 命中行带齐本机构配置的整改闭环字段（出厂留空，默认进 `skipped`） | `warn` | `derived-from-principle` |
| `HR-004` | 单一条款被超过阈值条数的台账命中时提请复核（出厂 `0`，默认进 `skipped`） | `info` | `derived-from-principle` |

## 规则级参数

| 规则与键 | 默认值 | 说明 |
|---|---|---|
| `HR-001` `clauses` | 规则包内置条款表 | 包含 `article`、`industry`、`excerpt` 与人工归纳的 `keywords`（可补充本企业习惯用词） |
| `HR-002` `industry` / `industryField` / `otherRegimes` | `""` / `所属行业` / 规则包内置 | 本企业所属行业与第二条移交其他规定的四类隐患清单 |
| `HR-003` `requiredFields` | `[]` | 整改闭环必填列，如 `[整改措施, 整改责任人, 整改完成时间]` |
| `HR-004` `maxHitsPerClause` | `0` | 单一条款命中条数复核阈值；`0` 表示关闭 |

## 材料格式与依据标准

- **工具名**：`hidden_risk_map`；支持 JSON 与 YAML（`entries[]`）。
- **隐患文本列识别**：按顺序读取 `隐患描述`、`隐患内容`、`问题描述`、`检查内容`、`描述`、`text`、`description`、`content`、`hazard` 中首个存在的列；全部缺失时读取器直接拒绝材料并列出实际列名，不猜测。
- **依据标准**：《工贸企业重大事故隐患判定标准》（应急管理部令第 10 号，2023-05-15 施行；第十五条明确废止 2017 版安监总管四〔2017〕129 号）。覆盖第三条通用条款与第四至十四条行业条款。
