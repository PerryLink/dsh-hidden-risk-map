# dsh-hidden-risk-map

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

> **P0 法规时效预警（2026-05-01）**：涉危化品重大隐患判定交叉引用须对齐 2026-05-01 施行的《中华人民共和国危险化学品安全法》（主席令第 64 号）。

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,319**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hidden-risk-map)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-hidden-risk-map` 是一款面向安全管理员与隐患排查岗的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的安全隐患台账（每条已登记隐患一行），依据随包规则库 `rules/hidden-risk-map.yaml`（`HR-001`–`HR-004`）通过字面关键词将每行映射到《工贸企业重大事故隐患判定标准》（应急管理部令第 10 号）候选条款，并明确列明未映射行、移交其他规定管辖的行、缺失整改闭环字段的行及高频命中条款，为人工复核提供精确线索。

![dsh-hidden-risk-map 工具卡片截图](docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png)

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-hidden-risk-map
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/HR-001-unsafe.json`，零准备直接可测)*


2. 在 profile patch 中启用插件（默认即可运行，自动使用随包 `rules/hidden-risk-map.yaml`）：

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
```

3. 验证插件已加载，并用仓库自带样例运行一次（需先执行 `pnpm run build` 生成 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-hidden-risk-map'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-hidden-risk-map'
node samples/quickstart/run.mjs --json
```

期望输出摘要：`{"tool":"hidden_risk_map","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":3}`（对应 `samples/quickstart/expected/result.json`）。卸载请执行 `dsh plugin --profile <name> remove dsh-hidden-risk-map`。

**首跑对话示例**：*「用 `hidden_risk_map` 核验我的隐患排查治理台账，列出责任人、整改期限或闭环状态缺失的条目。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **未映射行显式暴露**：`HR-001` 将未匹配到任何条款关键词的台账行逐条列出并标明可能原因，避免关键词检索静默漏报而被误读为「零隐患」。
- **严格遵循第 10 号令与第二条边界**：仅引用现行应急管理部令第 10 号（已废止 2017 版），`HR-002` 将危化品、消防（火灾）、燃气与特种设备等由其他规定管辖的隐患明确报为「改查相应规定」。
- **可配整改闭环与高频聚集提示**：配置 `requiredFields` 后由 `HR-003` 核对整改措施/责任人/完成时间等闭环字段；配置 `maxHitsPerClause` 后由 `HR-004` 提示单一条款被过多行命中的复核线索。
- **拒绝猜测列名与只读保障**：缺失 `隐患描述` 等标准文本列时读取器直接拒绝材料并列出实际列名，绝不猜测；纯内存运行，不联网、不改原件。

## 工作原理

插件读取台账 `entries[]` 中的隐患描述文本，按规则包内置关键词表逐行映射到第三条通用条款或第四至十四条行业条款，并经由 `HR-001`–`HR-004` 分流产出 `issues[]`、`skipped[]` 与非致命解析提示 `warnings`。

![dsh-hidden-risk-map 映射矩阵与流程](docs/assets/dsh-hidden-risk-map-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`hidden_risk_map`（支持 JSON/YAML 文件路径或内联内容；完整参数、规则清单与列识别顺序见 [配置与规则参考](docs/configuration.md)）。
- **界面**：不注册额外客户端 slot 或命令，映射报告直接通过 DSH 宿主工具卡片展示。

## 配置

插件级配置支持 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 与 `timeoutMs`；规则级支持扩充 `HR-001` `keywords`、设置 `HR-002` `industry`、`HR-003` `requiredFields` 与 `HR-004` `maxHitsPerClause`。详见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-hidden-risk-map
      name: dsh-hidden-risk-map
      config:
        disabledRules: [HR-004]
        timeoutMs: 180000
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地只读 ESM 插件，`network: false`、`writes: []`，不联网、不调用外部模型、不修改用户原件。
- **关键词检索而非定性裁决**：关键词表为人工归纳的检索词，不做模糊语义推断；插件仅产出供人工复核的候选条款线索，不判定某事项是否构成重大事故隐患，也不判断整改是否合格或销号。
- **移交其他规定边界**：依据判定标准第二条，危险化学品、消防（火灾）、燃气与特种设备事项不在此标准下映射，而直接提示改查相应规定。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.7.0`。
- **变更记录**：版本演进与历史调整见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **补充企业习惯用词与行业口径**：复制 `rules/hidden-risk-map.yaml`，在 `HR-001` 的 `clauses[].keywords` 中追加本企业常用表述，并在 `HR-002` 设置 `industry`、在 `HR-003` 设置 `requiredFields`，通过 `rulesFile` 加载即可生效。
- **与应急预案及危化品核查联动**：排查台账后，可结合 `dsh-emergency-plan` 与 `dsh-hazchem-check` 分别核对预案完备性与危化品台账自洽性。

## FAQ

**台账跑完一条条款都没命中，是否说明没有重大事故隐患？**
不是。`HR-001` 会把所有未匹配到关键词的行明确列为「未映射」，它们可能属于其他行业、另有规定或用词不同，绝不能读成「零隐患」。

**导出台账里没有 `隐患描述` 列，插件会自动挑最长的列吗？**
不会。读取器按预设候选列名列表（`隐患描述`、`隐患内容`、`问题描述`、`检查内容`、`描述`、`text`、`description`、`content`、`hazard`）查找；全部缺失时会拒绝材料并列出实际列名，避免误把编号当成隐患文本。

**涉及消防或特种设备的行，为什么没有映射到工贸条款？**
判定标准第二条明确将危化品、消防、燃气与特种设备交由其他规定管辖，`HR-002` 据此将其报为「改查相应规定」而非强行映射。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，可与 `dsh-hazchem-check`、`dsh-hazplan-check`、`dsh-emergency-plan` 等安全合规核查插件协同使用。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行类型检查、单元测试、引文守卫（`check:citations`）、README 同步校验、自包含校验与锁文件检查。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
