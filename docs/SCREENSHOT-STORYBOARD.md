# dsh-hidden-risk-map 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场详情页与多语言 README 展示图的统一取景与脱敏口径（1440x900，浅色主题，全部使用自带合成样例）。

## 镜头 1：工具卡片与规则概览
- **现有素材**：`docs/assets/dsh-hidden-risk-map-tool-card-2026-12-13.png`
- **展示重点**：`hidden_risk_map` 工具卡片、R0 只读权限标识、应急管理部令第 10 号条款映射 4 条规则概览（`HR-001`–`HR-004`）。

## 镜头 2：自带样例首句试跑结果
- **现有素材**：`docs/assets/quickstart.png`
- **输入样例**：`samples/quickstart/input/HR-001-unsafe.json`
- **提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **展示重点**：清晰呈现 `issueCount: 1`（`error: 0, warn: 1, info: 0`、`skippedCount: 3`）、未映射行显式提示与免责声明。

## 镜头 3：条款映射矩阵与流程图
- **现有素材**：`docs/assets/dsh-hidden-risk-map-flow-v5-light.svg`
- **展示重点**：隐患台账 `entries[]` 读取 → 第三条通用条款与第四至十四条行业条款关键词映射 → `HR-001`–`HR-004` 分流输出 `issues[]` / `skipped[]` / `warnings`。
