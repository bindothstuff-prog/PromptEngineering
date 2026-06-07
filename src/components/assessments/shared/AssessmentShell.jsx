import styles from './assessment.module.css'

/**
 * AssessmentShell
 * ---------------
 * The common frame every assessment widget renders inside. It standardizes:
 *   - the prompt/question heading
 *   - mode-aware styling (inline card vs. test-step layout)
 *   - the feedback slot (shown after an answer is committed)
 *   - the "result" accent (correct / incorrect / partial)
 *
 * Widgets own their interactive body; the shell owns the chrome. This keeps
 * all eight widget types visually consistent for free.
 *
 * Props:
 *   mode      "inline" | "test"
 *   question  string — the prompt
 *   status    null | "correct" | "incorrect" | "partial"
 *   feedback  node — explanation shown once answered (optional)
 *   footer    node — action row (e.g. a Check button) (optional)
 *   children  the interactive body
 */
function AssessmentShell({
  mode = 'inline',
  question,
  status = null,
  feedback = null,
  footer = null,
  children,
}) {
  const modeClass = mode === 'test' ? styles.test : styles.inline
  const statusClass = status ? styles[`status_${status}`] : ''

  return (
    <section className={`${styles.shell} ${modeClass} ${statusClass}`}>
      {mode === 'inline' && <span className={styles.badge}>Try it</span>}

      {question && <p className={styles.question}>{question}</p>}

      <div className={styles.body}>{children}</div>

      {feedback && (
        <div
          className={`${styles.feedback} ${
            status ? styles[`feedback_${status}`] : ''
          }`}
          role="status"
          aria-live="polite"
        >
          {feedback}
        </div>
      )}

      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  )
}

export default AssessmentShell
