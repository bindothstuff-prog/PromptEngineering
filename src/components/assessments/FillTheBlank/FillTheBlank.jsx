import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './FillTheBlank.module.css'

/**
 * FillTheBlank
 * ------------
 * A sentence with inline text inputs. The sentence is authored as an array of
 * segments; a blank is any object with an `id` and `answers` array.
 *
 * data: {
 *   question?: string,            // optional prompt above the sentence
 *   segments: [
 *     "Text before ",
 *     { id: 'b1', answers: ['role', 'persona'], width?: 8 },
 *     " text after.",
 *   ],
 *   caseSensitive?: boolean,      // default false
 *   feedback?: { correct?, incorrect? },
 * }
 *
 * Partial scoring: score = # blanks filled correctly, maxScore = # blanks.
 */
function FillTheBlank({ data, mode = 'inline', onAnswer, feedback }) {
  const blanks = data.segments.filter((s) => typeof s === 'object')
  const [values, setValues] = useState(() =>
    Object.fromEntries(blanks.map((b) => [b.id, ''])),
  )
  const [committed, setCommitted] = useState(false)

  function normalize(s) {
    const t = String(s).trim()
    return data.caseSensitive ? t : t.toLowerCase()
  }

  function isBlankCorrect(blank) {
    const v = normalize(values[blank.id] ?? '')
    return blank.answers.some((a) => normalize(a) === v)
  }

  function update(id, val) {
    if (committed) return
    setValues((prev) => ({ ...prev, [id]: val }))
  }

  function evaluate() {
    if (committed) return
    const maxScore = blanks.length
    const score = blanks.reduce((n, b) => n + (isBlankCorrect(b) ? 1 : 0), 0)
    setCommitted(true)
    onAnswer?.({
      correct: score === maxScore,
      score,
      maxScore,
      values: { ...values },
    })
  }

  const score = blanks.reduce((n, b) => n + (isBlankCorrect(b) ? 1 : 0), 0)
  const maxScore = blanks.length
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

  const allFilled = blanks.every((b) => (values[b.id] ?? '').trim() !== '')

  // Precompute each blank's 1-based ordinal (for aria labels) without mutating
  // during render.
  const blankOrdinals = Object.fromEntries(blanks.map((b, i) => [b.id, i + 1]))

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
            disabled={!allFilled}
          >
            Check answer
          </button>
        ) : (
          <span className={styles.resultTag}>
            {allCorrect ? 'All correct' : `${score}/${maxScore} correct`}
          </span>
        )
      }
    >
      <p className={styles.sentence}>
        {data.segments.map((seg, i) => {
          if (typeof seg === 'string') {
            return <span key={`t-${i}`}>{seg}</span>
          }
          const correct = isBlankCorrect(seg)
          const stateClass = !committed
            ? styles.blankIdle
            : correct
              ? styles.blankRight
              : styles.blankWrong
          return (
            <span key={seg.id} className={styles.blankWrap}>
              <input
                type="text"
                className={`${styles.blank} ${stateClass}`}
                style={{ width: `${(seg.width ?? 8) + 2}ch` }}
                value={values[seg.id] ?? ''}
                onChange={(e) => update(seg.id, e.target.value)}
                disabled={committed}
                aria-label={`Blank ${blankOrdinals[seg.id]}`}
                autoComplete="off"
                spellCheck="false"
              />
              {committed && !correct && (
                <span className={styles.answerHint}>
                  {seg.answers[0]}
                </span>
              )}
            </span>
          )
        })}
      </p>
    </AssessmentShell>
  )
}

export default FillTheBlank
