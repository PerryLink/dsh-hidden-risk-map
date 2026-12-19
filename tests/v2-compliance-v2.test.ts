import { describe, it, expect } from 'vitest';
import { runHiddenRiskMapCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-hidden-risk-map v2 compliance', () => {
  it('blocks red-tier hazard missing rectification deadline', () => {
    const res = runHiddenRiskMapCheckV2(
      { docId: 'HR-1', text: 'Gas valve leak', fields: { riskTier: 'red', hasRectificationDeadline: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('RISK-MAJOR-CLOSE-01');
  });
});
