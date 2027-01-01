import { describe, expect, it } from 'vitest'
import { EVAL_SET } from './evalset'
import { investigate } from './investigate'

const flagged = (v: string) => v === 'scam' || v === 'likely-scam'

describe('labelled eval set', () => {
  const results = EVAL_SET.map((c) => ({ ...c, verdict: investigate(c.file).verdict }))

  it.each(results.filter((r) => r.label === 'scam'))('catches scam $id', (r) => {
    expect(flagged(r.verdict)).toBe(true)
  })

  it.each(results.filter((r) => r.label === 'genuine'))('does not accuse genuine $id', (r) => {
    expect(flagged(r.verdict)).toBe(false)
  })

  it('reports precision and recall', () => {
    const tp = results.filter((r) => r.label === 'scam' && flagged(r.verdict)).length
    const fp = results.filter((r) => r.label === 'genuine' && flagged(r.verdict)).length
    const fn = results.filter((r) => r.label === 'scam' && !flagged(r.verdict)).length
    const looksReal = results.filter((r) => r.label === 'genuine' && r.verdict === 'looks-real').length
    const genuine = results.filter((r) => r.label === 'genuine').length
    console.log(
      `eval: ${results.length} cases · precision ${(tp / Math.max(1, tp + fp)).toFixed(2)} · recall ${(tp / Math.max(1, tp + fn)).toFixed(2)} · genuine marked "looks real" ${looksReal}/${genuine}`,
    )
    expect(tp + fp + fn).toBeGreaterThan(0)
  })
})
