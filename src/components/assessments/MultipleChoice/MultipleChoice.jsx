import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './MultipleChoice.module.css'

/**
 * MultipleChoice
 * --------------
 * Single- or multiple-correct-answer question.
 *
 * Standard assessment prop contract:
 *   data: {
 *     question: string,
 *     options:  [{ id: string, label: string }],
 *     correct:  string | string[],   // one id, or many ids
 *     multiple?: boolean,            // force checkbox UI; inferred if omitted
 *     feedback?: {                   // optional per-result explanations
 *       correct?: string,
 *       incorrect?: string,
 *     },
 *   }
 *   mode:     "inline" | "test"
 *   onAnswer: (result) => void
 *             result = { correct: boolean, score: number, maxScore: number,
 *                        selected: string[] }
 *   feedback: optional override node (takes precedence over data.feedback)
 */
function MultipleChoice({ data, mode = 'inline', onAnswer, feedback }) {
  const correctIds = Array.isArray(data.correct)
    ? data.correct
    : [data.correct]
  const isMultiple =
    data.multiple != null ? data.multiple : correctIds.length > 1

  const [selected, setSelected] = useState([])
  const [committed, setCommitted] = useState(false)

  function toggle(id) {
    if (committed) return
    setSelected((prev) => {
      if (isMultiple) {
        return prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [...prev, id]
      }
      return [id]
    })
  }

  function evaluate() {
    if (committed || selected.length === 0) return

    // Exact-set match = fully correct. Score 1 per correctly chosen option,
    // minus wrong picks, floored at 0 — supports partial credit on multi.
    const correctSet = new Set(correctIds)
    const hits = selected.filter((id) => correctSet.has(id)).length
    const wrong = selected.filter((id) => !correctSet.has(id)).length
    const maxScore = correctIds.length
    const score = Math.max(0, hits - wrong)
    const isAllCorrect =
      hits === correctIds.length && wrong === 0 && selected.length > 0

    setCommitted(true)
    onAnswer?.({
      correct: isAllCorrect,
      score,
      maxScore,
      selected: [...selected],
    })
  }

  // Derive per-option visual state once committed.
  function optionState(id) {
    if (!committed) return selected.includes(id) ? 'selected' : 'idle'
    const isCorrect = correctIds.includes(id)
    const wasPicked = selected.includes(id)
    if (isCorrect) return 'right'
    if (wasPicked && !isCorrect) return 'wrong'
    return 'idle'
  }

  const correctSet = new Set(correctIds)
  const hits = selected.filter((id) => correctSet.has(id)).length
  const wrong = selected.filter((id) => !correctSet.has(id)).length
  const isAllCorrect =
    committed && hits === correctIds.length && wrong === 0
  const isPartial = committed && !isAllCorrect && hits > 0

  const status = !committed
    ? null
    : isAllCorrect
      ? 'correct'
      : isPartial
        ? 'partial'
        : 'incorrect'

  // Feedback precedence: explicit prop > data.feedback by result.
  const resolvedFeedback =
    feedback ??
    (committed
      ? isAllCorrect
        ? data.feedback?.correct
        : data.feedback?.incorrect
      : null)

  const InputTag = isMultiple ? 'checkbox' : 'radio'
  const name = `mc-${data.id ?? 'q'}`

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
            disabled={selected.length === 0}
          >
            Check answer
          </button>
        ) : (
          <span className={styles.resultTag}>
            {isAllCorrect
              ? 'Correct'
              : isPartial
                ? `Partial — ${hits}/${correctIds.length}`
                : 'Not quite'}
          </span>
        )
      }
    >
      {isMultiple && !committed && (
        <p className={styles.hint}>Select all that apply.</p>
      )}

      <ul className={styles.options} role="group">
        {data.options.map((opt) => {
          const state = optionState(opt.id)
          return (
            <li key={opt.id}>
              <label
                className={`${styles.option} ${styles[`opt_${state}`]} ${
                  committed ? styles.locked : ''
                }`}
              >
                <input
                  type={InputTag}
                  name={name}
                  value={opt.id}
                  checked={selected.includes(opt.id)}
                  onChange={() => toggle(opt.id)}
                  disabled={committed}
                  className={styles.input}
                />
                <span className={styles.label}>{opt.label}</span>
                {state === 'right' && (
                  <span className={styles.mark} aria-hidden="true">
                    ✓
                  </span>
                )}
                {state === 'wrong' && (
                  <span className={styles.mark} aria-hidden="true">
                    ✕
                  </span>
                )}
              </label>
            </li>
          )
        })}
      </ul>
    </AssessmentShell>
  )
}

export default MultipleChoice
