/**
 * Prompt heuristics
 * -----------------
 * Lightweight, dependency-free checks used by CaseStudy and PromptBuilder to
 * estimate how "well-engineered" a free-text prompt is. These are intentionally
 * simple keyword/structure signals — not a real model evaluation.
 */

/** Does the text contain any of the given keywords (case-insensitive, word-ish)? */
export function hasAnyKeyword(text, keywords) {
  const t = String(text).toLowerCase()
  return keywords.some((k) => t.includes(String(k).toLowerCase()))
}

/** Word count of a string. */
export function wordCount(text) {
  const trimmed = String(text).trim()
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length
}

/**
 * Evaluate a prompt against a list of criteria.
 * Each criterion: { id, label, keywords?: string[], test?: (text) => boolean }
 * Returns { score, maxScore, results: [{ id, label, met }] }.
 */
export function evaluateCriteria(text, criteria) {
  const results = criteria.map((c) => {
    let met = false
    if (typeof c.test === 'function') {
      met = !!c.test(text)
    } else if (Array.isArray(c.keywords)) {
      met = hasAnyKeyword(text, c.keywords)
    }
    return { id: c.id, label: c.label, met }
  })
  const score = results.filter((r) => r.met).length
  return { score, maxScore: criteria.length, results }
}
