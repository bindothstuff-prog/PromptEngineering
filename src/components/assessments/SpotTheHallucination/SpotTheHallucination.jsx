import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './SpotTheHallucination.module.css'

/**
 * SpotTheHallucination
 * --------------------
 * A block of "AI-generated" text broken into segments. Some segments are
 * hallucinations. The user clicks segments to flag them, then submits.
 *
 * data: {
 *   question?: string,
 *   intro?: string,               // framing line
 *   segments: [                   // rendered inline in order
 *     { id, text, hallucination?: boolean },
 *   ],
 *   feedback?: { correct?, incorrect? },
 * }
 *
 * Scoring (balanced precision/recall):
 *   score = correctlyFlagged - incorrectlyFlagged  (floored at 0)
 *   maxScore = total hallucinations
 */
function SpotTheHallucination({ data, mode = 'inline', onAnswer, feedback }) {
  const [flagged, setFlagged] = useState(() => new Set())
  const [committed, setCommitted] = useState(false)

  const hallucinationIds = new Set(
    data.segments.filter((s) => s.hallucination).map((s) => s.id),
  )

  function toggle(id) {
    if (committed) return
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function evaluate() {
    if (committed) return
    let hits = 0
    let falsePos = 0
    for (const id of flagged) {
      if (hallucinationIds.has(id)) hits += 1
      else falsePos += 1
    }
    const maxScore = hallucinationIds.size
    const score = Math.max(0, hits - falsePos)
    const allFound = hits === hallucinationIds.size && falsePos === 0
    setCommitted(true)
    onAnswer?.({
      correct: allFound,
      score,
      maxScore,
      flagged: [...flagged],
    })
  }

  let hits = 0
  let falsePos = 0
  for (const id of flagged) {
    if (hallucinationIds.has(id)) hits += 1
    else falsePos += 1
  }
  const maxScore = hallucinationIds.size
  const allFound = committed && hits === maxScore && falsePos === 0
  const isPartial = committed && !allFound && hits > 0
  const status = !committed
    ? null
    : allFound
      ? 'correct'
      : isPartial
        ? 'partial'
        : 'incorrect'

  const resolvedFeedback =
    feedback ??
    (committed
      ? allFound
        ? data.feedback?.correct
        : data.feedback?.incorrect
      : null)

  // Post-commit visual class for a clickable segment.
  function segClass(seg) {
    const isFlagged = flagged.has(seg.id)
    if (!committed) {
      return isFlagged ? `${styles.token} ${styles.flagged}` : styles.token
    }
    const isHallucination = hallucinationIds.has(seg.id)
    if (isHallucination && isFlagged)
      return `${styles.token} ${styles.truePos}` // correctly caught
    if (isHallucination && !isFlagged)
      return `${styles.token} ${styles.missed}` // missed one
    if (!isHallucination && isFlagged)
      return `${styles.token} ${styles.falsePos}` // wrongly flagged
    return styles.token
  }

  return (
    <AssessmentShell
      mode={mode}
      question={data.question ?? 'Click the statements that are hallucinations.'}
      status={status}
      feedback={resolvedFeedback}
      footer={
        !committed ? (
          <button
            type="button"
            className={styles.checkBtn}
            onClick={evaluate}
            disabled={flagged.size === 0}
          >
            Submit
          </button>
        ) : (
          <span className={styles.resultTag}>
            {allFound
              ? 'All hallucinations found'
              : `Caught ${hits}/${maxScore}${
                  falsePos ? ` · ${falsePos} false flag${falsePos > 1 ? 's' : ''}` : ''
                }`}
          </span>
        )
      }
    >
      {data.intro && <p className={styles.intro}>{data.intro}</p>}

      <p className={styles.passage}>
        {data.segments.map((seg, i) => {
          // Plain connective text is authored as a segment with no id.
          if (seg.id == null) {
            return <span key={`plain-${i}`}>{seg.text}</span>
          }
          return (
            <button
              key={seg.id}
              type="button"
              className={segClass(seg)}
              onClick={() => toggle(seg.id)}
              disabled={committed}
            >
              {seg.text}
            </button>
          )
        })}
      </p>

      {!committed && (
        <p className={styles.hint}>
          {flagged.size} flagged. Click any statement to toggle it.
        </p>
      )}
    </AssessmentShell>
  )
}

export default SpotTheHallucination
