import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import type { Ruleset } from '../src/shared/rules.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'hidden-risk-map.yaml')

async function loadPack(): Promise<Ruleset> {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: { disabledRules?: string[]; onlyRules?: string[] } = {}) {
  return {
    plugin: 'dsh-hidden-risk-map',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: overrides.disabledRules ?? [],
    onlyRules: overrides.onlyRules ?? [],
  }
}

async function run(material: unknown, overrides: Parameters<typeof runOptions>[0] = {}) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), await loadPack(), runOptions(overrides))
}

describe('regression: industry field and rule selection', () => {
  it('reads the industry from industryField', async () => {
    const material = { entries: [{ 隐患描述: '铁水吊运', 所属行业: '机械' }] }
    const report = await run(material, { onlyRules: ['HR-002'] })
    const issues = report.issues.filter((issue) => issue.ruleId === 'HR-002')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('机械')
    expect(report.skipped.some((entry) => entry.rule === 'HR-002')).toBe(false)
  })

  it('does not execute a disabled rule', async () => {
    const material = { entries: [{ 隐患描述: '普通条目' }] }
    const report = await run(material, { disabledRules: ['HR-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'HR-001')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'HR-001')).toBe(true)
  })

  it('runs only the selected rule', async () => {
    const material = { entries: [{ 隐患描述: '普通条目' }] }
    const report = await run(material, { onlyRules: ['HR-002'] })
    expect(report.issues.every((issue) => issue.ruleId === 'HR-002')).toBe(true)
  })
})
