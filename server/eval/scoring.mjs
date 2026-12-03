// Pure scoring helpers for the prompt-evaluation harness.
// Kept separate from run-eval.js so they can be unit-tested without API calls.

export function sumCalories(items) {
  return items.reduce((total, item) => total + (Number(item.calories) || 0), 0)
}

export function midpoint([min, max]) {
  return (min + max) / 2
}

/** Scores one model result against a test case. */
export function scoreCase(testCase, items) {
  const { input, expected_calories_range, expected_item_count } = testCase
  const actualCalories = sumCalories(items)
  const [min, max] = expected_calories_range
  const mid = midpoint(expected_calories_range)
  const percentError = (Math.abs(actualCalories - mid) / mid) * 100
  return {
    input,
    expected_calories_range,
    actual_calories: Math.round(actualCalories),
    item_count: items.length,
    expected_item_count,
    pass: actualCalories >= min && actualCalories <= max,
    percent_error: Math.round(percentError * 10) / 10,
  }
}

/** Pass rate counts errored rows as failures; mean error uses scored rows only. */
export function summarise(label, rows) {
  const scored = rows.filter(r => !r.error)
  const passRate = rows.length ? (scored.filter(r => r.pass).length / rows.length) * 100 : 0
  const meanError = scored.reduce((sum, r) => sum + r.percent_error, 0) / (scored.length || 1)
  return { label, passRate, meanError }
}

/** Throws if a test case is malformed, so a bad fixture fails CI rather than skewing results. */
export function validateTestCase(tc, index) {
  const where = `test case ${index}`
  if (typeof tc.input !== 'string' || !tc.input.trim()) throw new Error(`${where}: input must be a non-empty string`)
  const r = tc.expected_calories_range
  if (!Array.isArray(r) || r.length !== 2 || !r.every(Number.isFinite) || r[0] <= 0 || r[0] >= r[1]) {
    throw new Error(`${where}: expected_calories_range must be [min, max] with 0 < min < max`)
  }
  if (!Number.isInteger(tc.expected_item_count) || tc.expected_item_count < 1) {
    throw new Error(`${where}: expected_item_count must be a positive integer`)
  }
}
