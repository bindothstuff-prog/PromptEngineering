import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './OrderSteps.module.css'

/**
 * OrderSteps
 * ----------
 * Reorder a list into the correct sequence using up/down controls
 * (no drag-and-drop dependency).
 *
 * data: {
 *   question: string,
 *   items: [{ id, label }],       // presented in this (shuffled) order
 *   solution: [id, id, ...],      // correct order of ids
 *   feedback?: { correct?, incorrect? },
 * }
 *
 * Partial scoring: score = # items whose position matches the solution.
 */
function OrderSteps({ data, mode = 'inline', onAnswer, feedback }) {
  const [order, setOrder] = useState(() => data.items.map((i) => i.id))
  const [committed, setCommitted] = useState(false)

  const byId = Object.fromEntries(data.items.map((i) => [i.id, i]))

  function move(index, dir) {
    if (committed) return
    const target = index + dir
    if (target < 0 || target >= order.length) return
    setOrder((prev) => {
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  function scoreOf(currentOrder) {
    return currentOrder.reduce(
      (n, id, i) => n + (data.solution[i] === id ? 1 : 0),
      0,
    )
  }

  function evaluate() {
    if (committed) return
    const score = scoreOf(order)
    const maxScore = data.solution.length
    setCommitted(true)
    onAnswer?.({
      correct: score === maxScore,
      score,
      maxScore,
      order: [...order],
    })
  }

  const score = scoreOf(order)
  const maxScore = data.solution.length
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

  function itemStateClass(id, i) {
    if (!committed) return ''
    return data.solution[i] === id ? styles.itemRight : styles.itemWrong
  }

  return (
    <AssessmentShell
      mode={mode}
      question={data.question}
      status={status}
      feedback={resolvedFeedback}
      footer={
        !committed ? (
          <button type="button" className={styles.checkBtn} onClick={evaluate}>
            Check order
          </button>
        ) : (
          <span className={styles.resultTag}>
            {allCorrect
              ? 'Perfect sequence'
              : `${score}/${maxScore} in place`}
          </span>
        )
      }
    >
      <ol className={styles.list}>
        {order.map((id, i) => (
          <li
            key={id}
            className={`${styles.item} ${itemStateClass(id, i)}`}
          >
            <span className={styles.position}>{i + 1}</span>
            <span className={styles.label}>{byId[id].label}</span>
            {!committed && (
              <span className={styles.controls}>
                <button
                  type="button"
                  className={styles.moveBtn}
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={styles.moveBtn}
                  onClick={() => move(i, 1)}
                  disabled={i === order.length - 1}
                  aria-label="Move down"
                >
                  ↓
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
    </AssessmentShell>
  )
}

export default OrderSteps
