import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './PromptDiff.module.css'

/**
 * PromptDiff
 * ----------
 * Shows a weak "before" prompt and an improved "after" prompt side by side,
 * then asks the user to identify WHICH concrete improvements were applied,
 * from a checklist that mixes real changes with plausible distractors.
 *
 * Teaches *why* an edit helps — not just that the second prompt is "better".
 *
 * data: {
 *   question?: string,
 *   beforeLabel?: string,         // default "Before"
 *   afterLabel?: string,          // default "After"
 *   before: string,               // the weak prompt
 *   after: string,                // the improved prompt
 *   improvements: [               // checklist; mix applied + distractors
 *     { id, label, applied: boolean, why?: string },
 *   ],
 *   feedback?: { correct?, incorrect? },
 * }
 *
 * Scoring (balanced precision/recall, mirrors SpotTheHallucination):
 *   score = correctlySelected - incorrectlySelected   (floored at 0)
 *   maxScore = number of applied improvements
 */
function PromptDiff({ data, mode = 'inline', onAnswer, feedback }) {
  const [selected, setSelected] = useState(() => new Set())
  const [committed, setCommitted] = useState(false)

  const appliedIds = new Set(
    data.improvements.filter((imp) => imp.applied).map((imp) => imp.id),
  )

  function toggle(id) {
    if (committed) return
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function tally() {
    let hits = 0
    let falsePos = 0
    for (const id of selected) {
      if (appliedIds.has(id)) hits += 1
      else falsePos += 1
    }
    return { hits, falsePos }
  }

  function evaluate() {
    if (committed) return
    const { hits, falsePos } = tally()
    const maxScore = appliedIds.size
    const score = Math.max(0, hits - falsePos)
    const allCorrect = hits === appliedIds.size && falsePos === 0
    setCommitted(true)
    onAnswer?.({
      correct: allCorrect,
      score,
      maxScore,
      selected: [...selected],
    })
  }

  const { hits, falsePos } = tally()
  const maxScore = appliedIds.size
  const allCorrect = committed && hits === maxScore && falsePos === 0
  const isPartial = committed && !allCorrect && hits > 0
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

  // Post-commit visual state for a checklist row.
  function rowState(imp) {
    const isSelected = selected.has(imp.id)
    if (!committed) return isSelected ? 'selected' : 'idle'
    if (imp.applied && isSelected) return 'right' // correctly identified
    if (imp.applied && !isSelected) return 'missed' // real change, missed
    if (!imp.applied && isSelected) return 'wrong' // distractor, wrongly picked
    return 'idle' // distractor correctly left alone
  }

  return (
    <AssessmentShell
      mode={mode}
      question={
        data.question ??
        'Which improvements were applied to turn the first prompt into the second?'
      }
      status={status}
      feedback={resolvedFeedback}
      footer={
        !committed ? (
          <button
            type="button"
            className={styles.checkBtn}
            onClick={evaluate}
            disabled={selected.size === 0}
          >
            Check answer
          </button>
        ) : (
          <span className={styles.resultTag}>
            {allCorrect
              ? 'All improvements identified'
              : `Found ${hits}/${maxScore}${
                  falsePos
                    ? ` · ${falsePos} wrong pick${falsePos > 1 ? 's' : ''}`
                    : ''
                }`}
          </span>
        )
      }
    >
      <div className={styles.diff}>
        <div className={`${styles.pane} ${styles.before}`}>
          <span className={styles.paneLabel}>
            {data.beforeLabel ?? 'Before'}
          </span>
          <p className={styles.promptText}>{data.before}</p>
        </div>
        <div className={styles.arrow} aria-hidden="true">
          →
        </div>
        <div className={`${styles.pane} ${styles.after}`}>
          <span className={styles.paneLabel}>
            {data.afterLabel ?? 'After'}
          </span>
          <p className={styles.promptText}>{data.after}</p>
        </div>
      </div>

      {!committed && (
        <p className={styles.hint}>Select every improvement that was applied.</p>
      )}

      <ul className={styles.checklist}>
        {data.improvements.map((imp) => {
          const st = rowState(imp)
          return (
            <li key={imp.id}>
              <label
                className={`${styles.row} ${styles[`row_${st}`]} ${
                  committed ? styles.locked : ''
                }`}
              >
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={selected.has(imp.id)}
                  onChange={() => toggle(imp.id)}
                  disabled={committed}
                />
                <span className={styles.rowLabel}>{imp.label}</span>
                {committed && (st === 'right' || st === 'wrong' || st === 'missed') && (
                  <span className={styles.mark} aria-hidden="true">
                    {st === 'right' ? '✓' : st === 'wrong' ? '✕' : '+'}
                  </span>
                )}
              </label>
              {committed && imp.why && (st === 'right' || st === 'missed') && (
                <p className={styles.why}>{imp.why}</p>
              )}
            </li>
          )
        })}
      </ul>
    </AssessmentShell>
  )
}

export default PromptDiff
