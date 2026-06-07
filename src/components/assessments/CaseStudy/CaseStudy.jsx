import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import { evaluateCriteria, wordCount } from '../shared/promptHeuristics.js'
import styles from './CaseStudy.module.css'

/**
 * CaseStudy
 * ---------
 * Shows a weak "before" prompt and asks the user to rewrite it. The rewrite is
 * scored with simple JS heuristics (keyword / structure criteria) — improving
 * the prompt means satisfying more criteria.
 *
 * data: {
 *   scenario?: string,            // optional framing text
 *   badPrompt: string,            // the prompt to improve
 *   instruction?: string,         // what to do (used as the question)
 *   criteria: [                   // each met criterion = 1 point
 *     { id, label, keywords?: [], test?: (text)=>bool },
 *   ],
 *   passMark?: number,            // criteria needed to count as "correct" (default: all)
 *   minWords?: number,            // guard against trivially short answers (default 8)
 *   feedback?: { correct?, incorrect? },
 * }
 */
function CaseStudy({ data, mode = 'inline', onAnswer, feedback }) {
  const [text, setText] = useState('')
  const [committed, setCommitted] = useState(false)

  const minWords = data.minWords ?? 8
  const passMark = data.passMark ?? data.criteria.length

  const evalResult = evaluateCriteria(text, data.criteria)
  const enoughWords = wordCount(text) >= minWords

  function evaluate() {
    if (committed) return
    const { score, maxScore } = evalResult
    const passed = score >= passMark
    setCommitted(true)
    onAnswer?.({
      correct: passed,
      score,
      maxScore,
      text,
    })
  }

  const { score, maxScore, results } = evalResult
  const passed = committed && score >= passMark
  const isPartial = committed && !passed && score > 0
  const status = !committed
    ? null
    : passed
      ? 'correct'
      : isPartial
        ? 'partial'
        : 'incorrect'

  const resolvedFeedback =
    feedback ??
    (committed
      ? passed
        ? data.feedback?.correct
        : data.feedback?.incorrect
      : null)

  return (
    <AssessmentShell
      mode={mode}
      question={data.instruction ?? 'Rewrite this prompt to make it better.'}
      status={status}
      feedback={resolvedFeedback}
      footer={
        !committed ? (
          <button
            type="button"
            className={styles.checkBtn}
            onClick={evaluate}
            disabled={!enoughWords}
          >
            Evaluate rewrite
          </button>
        ) : (
          <span className={styles.resultTag}>
            {passed ? 'Strong rewrite' : `${score}/${maxScore} improvements`}
          </span>
        )
      }
    >
      {data.scenario && <p className={styles.scenario}>{data.scenario}</p>}

      <div className={styles.badPrompt}>
        <span className={styles.badLabel}>Original prompt</span>
        <p className={styles.badText}>{data.badPrompt}</p>
      </div>

      <textarea
        className={styles.editor}
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={committed}
        rows={5}
        placeholder="Write an improved version here…"
        spellCheck="true"
      />
      {!committed && !enoughWords && (
        <p className={styles.minHint}>
          Write at least {minWords} words to evaluate.
        </p>
      )}

      {committed && (
        <ul className={styles.checklist}>
          {results.map((r) => (
            <li
              key={r.id}
              className={r.met ? styles.met : styles.unmet}
            >
              <span className={styles.mark} aria-hidden="true">
                {r.met ? '✓' : '○'}
              </span>
              {r.label}
            </li>
          ))}
        </ul>
      )}
    </AssessmentShell>
  )
}

export default CaseStudy
