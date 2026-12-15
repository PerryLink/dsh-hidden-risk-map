import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import { buildView } from '../src/view.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'hidden-risk-map.yaml')

function options(onlyRules: string[] = []) {
  return {
    plugin: 'dsh-hidden-risk-map',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules,
  }
}

async function run(material: unknown, onlyRules: string[] = []) {
  const pack = await loadRuleset(await readFile(rulesPath, 'utf8'))
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, options(onlyRules))
}

describe('round 2: warnings, guard and HR-002 skip consistency', () => {
  it('includes parser warnings in the report and view', async () => {
    const report = await run({ entries: [{ 隐患描述: '铁水' }, { 其他: 'x' }] })
    expect(report.warnings.length).toBeGreaterThan(0)
    const view = buildView(report)
    expect(view.warnings).toEqual(report.warnings)
    expect(view.markdown).toContain('材料解析提示')
  })

  it('guards generated labels but not material text', async () => {
    const report = await run({ entries: [{ 隐患描述: '铁水' }] })
    const view = buildView({ ...report, target: '不合规材料', warnings: ['材料含违规字样'] })
    expect(view.markdown).toContain('不合规材料')
    expect(view.warnings).toEqual(['材料含违规字样'])
    const materialProbe = {
      id: 'material-probe',
      ruleId: 'PROBE-002',
      severity: 'warn' as const,
      locator: {},
      found: '材料原文含违规字样',
      expected: '字段应填写',
      basis: '依据说明',
    }
    const materialView = buildView({ ...report, issues: [...report.issues, materialProbe] })
    expect(materialView.markdown).toContain('材料原文含违规字样')
    const authorProbe = {
      id: 'author-probe',
      ruleId: 'PROBE-001',
      severity: 'warn' as const,
      locator: {},
      found: '材料原文',
      expected: '该材料构成违规',
      basis: '探针',
    }
    expect(() => buildView({ ...report, issues: [...report.issues, authorProbe] })).toThrow(/forbidden/)
    expect(() => buildView({ ...report, plugin: '违规插件' })).toThrow(/forbidden/)
  })

  it('does not report HR-002 as both an issue and skipped', async () => {
    const report = await run(
      { entries: [{ 隐患描述: '铁水吊运涉及消防', 所属行业: '' }] },
      ['HR-002'],
    )
    expect(report.issues.filter((issue) => issue.ruleId === 'HR-002')).toHaveLength(1)
    expect(report.skipped.some((entry) => entry.rule === 'HR-002')).toBe(false)
  })
})
