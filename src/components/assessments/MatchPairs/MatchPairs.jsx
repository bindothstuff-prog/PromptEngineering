import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './MatchPairs.module.css'

/**
 * MatchPairs
 * ----------
 * Connect terms (left) to definitions (right) using click-to-select logic
 * (no drag-and-drop dependency). Click a term, then click its definition to
 * link them. Click a linked item again to unlink.
 *
 * data: {
 *   question: string,
 *   terms:       [{ id, label }],
 *   definitions: [{ id, label }],
 *   solution:    { [termId]: definitionId },   // correct pairing
 *   feedback?:   { correct?, incorrect? },
 * }
 *
 * Reports partial scoring: score = # correctly matched terms, maxScore = #terms.
 */
function MatchPairs({ data, mode = 'inline', onAnswer, feedback }) {
  const [pairs, setPairs] = useState({}) // termId -> definitionId
  const [activeTerm, setActiveTerm] = useState(null)
  const [committed, setCommitted] = useState(false)

  const usedDefs = new Set(Object.values(pairs))

  function clickTerm(termId) {
    if (committed) return
    // Toggle the term's existing link off, or select it as active.
    if (pairs[termId]) {
      setPairs((prev) => {
        const next = { ...prev }
        delete next[termId]
        return next
      })
      setActiveTerm(null)
      return
    }
    setActiveTerm((prev) => (prev === termId ? null : termId))
  }

  function clickDefinition(defId) {
    if (committed) return
    if (!activeTerm) return
    // If this def is already linked to another term, release it first.
    setPairs((prev) => {
      const next = { ...prev }
      for (const [t, d] of Object.entries(next)) {
        if (d === defId) delete next[t]
      }
      next[activeTerm] = defId
      return next
    })
    setActiveTerm(null)
  }

  function evaluate() {
    if (committed) return
    const maxScore = data.terms.length
    let score = 0
    for (const term of data.terms) {
      if (pairs[term.id] && pairs[term.id] === data.solution[term.id]) {
        score += 1
      }
    }
    const allCorrect = score === maxScore
    setCommitted(true)
    onAnswer?.({
      correct: allCorrect,
      score,
      maxScore,
      pairs: { ...pairs },
    })
  }

  // Number badge so linked term/definition share a visible connection.
  const orderedTermIds = data.terms.map((t) => t.id)
  function pairNumber(termId) {
    const idx = orderedTermIds.indexOf(termId)
    return pairs[termId] ? idx + 1 : null
  }
  function defPairNumber(defId) {
    const termId = Object.keys(pairs).find((t) => pairs[t] === defId)
    return termId ? orderedTermIds.indexOf(termId) + 1 : null
  }

  function termStatus(termId) {
    if (!committed) {
      if (activeTerm === termId) return 'active'
      return pairs[termId] ? 'linked' : 'idle'
    }
    if (!pairs[termId]) return 'idle'
    return pairs[termId] === data.solution[termId] ? 'right' : 'wrong'
  }

  const score = data.terms.reduce(
    (n, t) => n + (pairs[t.id] === data.solution[t.id] ? 1 : 0),
    0,
  )
  const maxScore = data.terms.length
  const allCorrect = committed && score === maxScore
  const isPartial = committed && score > 0 && score < maxScore
  const status = !committed
    ? null
    : allCorrect
      ? 'correct'
      : isPartial
        ? 'partial'
        : 'incorrect'

  const resolvedFeedback =
    feedback ??
    (committed
      ? allCorrect
        ? data.feedback?.correct
        : data.feedback?.incorrect
      : null)

  const allLinked = Object.keys(pairs).length === data.terms.length

  return (
    <AssessmentShell
      mode={mode}
      question={data.question}
      status={status}
      feedback={resolvedFeedback}
      footer={
        !committed ? (
          <button
            type="button"
            className={styles.checkBtn}
            onClick={evaluate}
            disabled={!allLinked}
          >
            Check answer
          </button>
        ) : (
          <span className={styles.resultTag}>
            {allCorrect
              ? 'All matched'
              : `${score}/${maxScore} correct`}
          </span>
        )
      }
    >
      {!committed && (
        <p className={styles.hint}>
          {activeTerm
            ? 'Now click the matching definition.'
            : 'Click a term, then click its definition.'}
        </p>
      )}

      <div className={styles.grid}>
        <ul className={styles.column}>
          {data.terms.map((term) => {
            const st = termStatus(term.id)
            const num = pairNumber(term.id)
            return (
              <li key={term.id}>
                <button
                  type="button"
                  className={`${styles.item} ${styles[`item_${st}`]}`}
                  onClick={() => clickTerm(term.id)}
                  disabled={committed}
                >
                  {num != null && (
                    <span className={styles.badge}>{num}</span>
                  )}
                  <span>{term.label}</span>
                </button>
              </li>
            )
          })}
        </ul>

        <ul className={styles.column}>
          {data.definitions.map((def) => {
            const num = defPairNumber(def.id)
            const isUsed = usedDefs.has(def.id)
            return (
              <li key={def.id}>
                <button
                  type="button"
                  className={`${styles.item} ${
                    isUsed ? styles.item_linked : styles.item_idle
                  } ${
                    activeTerm && !committed ? styles.itemTargetable : ''
                  }`}
                  onClick={() => clickDefinition(def.id)}
                  disabled={committed || !activeTerm}
                >
                  {num != null && (
                    <span className={styles.badge}>{num}</span>
                  )}
                  <span>{def.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </AssessmentShell>
  )
}

export default MatchPairs
