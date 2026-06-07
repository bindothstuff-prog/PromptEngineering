import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './TrueFalse.module.css'

/**
 * TrueFalse
 * ---------
 * Binary choice. Selecting an answer commits immediately and reveals a
 * follow-up explanation block.
 *
 * data: {
 *   statement: string,            // the claim to judge (used as the question)
 *   answer: boolean,              // the correct value
 *   trueLabel?: string,           // default "True"
 *   falseLabel?: string,          // default "False"
 *   explanation?: string,         // shown after answering (always)
 *   feedback?: { correct?, incorrect? },
 * }
 */
function TrueFalse({ data, mode = 'inline', onAnswer, feedback }) {
  const [choice, setChoice] = useState(null)
  const committed = choice !== null

  function pick(value) {
    if (committed) return
    setChoice(value)
    onAnswer?.({
      correct: value === data.answer,
      score: value === data.answer ? 1 : 0,
      maxScore: 1,
      selected: value,
    })
  }

  const isCorrect = committed && choice === data.answer
  const status = !committed ? null : isCorrect ? 'correct' : 'incorrect'

  // Compose feedback: result line (+ optional always-on explanation).
  const resultText =
    feedback ??
    (committed
      ? isCorrect
        ? data.feedback?.correct
        : data.feedback?.incorrect
      : null)

  const resolvedFeedback = committed ? (
    <>
      {resultText && <div>{resultText}</div>}
      {data.explanation && (
        <div className={styles.explanation}>{data.explanation}</div>
      )}
    </>
  ) : null

  function btnClass(value) {
    if (!committed) return styles.choice
    if (value === data.answer) return `${styles.choice} ${styles.choiceRight}`
    if (value === choice) return `${styles.choice} ${styles.choiceWrong}`
    return `${styles.choice} ${styles.choiceMuted}`
  }

  return (
    <AssessmentShell
      mode={mode}
      question={data.statement}
      status={status}
      feedback={resolvedFeedback}
    >
      <div className={styles.row}>
        <button
          type="button"
          className={btnClass(true)}
          onClick={() => pick(true)}
          disabled={committed}
        >
          {data.trueLabel ?? 'True'}
        </button>
        <button
          type="button"
          className={btnClass(false)}
          onClick={() => pick(false)}
          disabled={committed}
        >
          {data.falseLabel ?? 'False'}
        </button>
      </div>
    </AssessmentShell>
  )
}

export default TrueFalse
