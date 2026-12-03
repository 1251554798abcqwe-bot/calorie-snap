import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
// @ts-expect-error -- plain ESM module without type declarations
import { scoreCase, summarise, validateTestCase } from '../server/eval/scoring.mjs'
// @ts-expect-error -- plain ESM module without type declarations
import { extractJson } from '../server/mealParser.mjs'

const testCase = { input: 'two eggs and toast', expected_calories_range: [180, 280], expected_item_count: 2 }

describe('eval scoring', () => {
  it('passes a total inside the range and reports error from the midpoint', () => {
    const row = scoreCase(testCase, [{ calories: 140 }, { calories: 90 }])
    expect(row).toMatchObject({ pass: true, actual_calories: 230, item_count: 2, percent_error: 0 })
  })

  it('fails a total outside the range and ignores non-numeric calories', () => {
    const row = scoreCase(testCase, [{ calories: 400 }, { calories: 'n/a' }])
    expect(row.pass).toBe(false)
    expect(row.percent_error).toBe(73.9)
  })

  it('counts errored rows as failures in the pass rate', () => {
    const s = summarise('v', [{ pass: true, percent_error: 4 }, { error: 'x', pass: false }])
    expect(s).toEqual({ label: 'v', passRate: 50, meanError: 4 })
  })
})

describe('eval fixtures', () => {
  const cases = JSON.parse(fs.readFileSync('server/eval/test-cases.json', 'utf-8'))

  it('has eight well-formed test cases', () => {
    expect(cases).toHaveLength(8)
    cases.forEach((tc: unknown, i: number) => expect(() => validateTestCase(tc, i)).not.toThrow())
  })

  it('rejects malformed cases', () => {
    expect(() => validateTestCase({ ...testCase, expected_calories_range: [300, 100] }, 0)).toThrow()
    expect(() => validateTestCase({ ...testCase, input: '' }, 0)).toThrow()
  })
})

describe('extractJson', () => {
  it('parses plain and fenced JSON', () => {
    expect(extractJson('{"items":[]}')).toEqual({ items: [] })
    expect(extractJson('```json\n{"items":[1]}\n```')).toEqual({ items: [1] })
  })

  it('salvages JSON after narration and throws on garbage', () => {
    expect(extractJson('Here you go: {"items":[]} hope that helps')).toEqual({ items: [] })
    expect(() => extractJson('no json here')).toThrow(/valid JSON/)
  })
})
