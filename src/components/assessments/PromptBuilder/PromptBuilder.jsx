import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import styles from './PromptBuilder.module.css'

/**
 * PromptBuilder
 * -------------
 * A workspace where the user assembles a prompt by clicking labelled blocks
 * (Role, Context, Task, Format). Each click appends that block's text to the
 * composed prompt. The result is scored on category coverage.
 *
 * data: {
 *   question?: string,
 *   categories: [                 // e.g. Role / Context / Task / Format
 *     {
 *       key: 'role',
 *       label: 'Role',
 *       required?: boolean,       // counts toward the score (default true)
 *       blocks: [{ id, text }],   // selectable snippets
 *     },
 *   ],
 *   feedback?: { correct?, incorrect? },
 * }
 *
 * Scoring: score = # required categories that have at least one block added,
 * maxScore = # required categories.
 */
function PromptBuilder({ data, mode = 'inline', onAnswer, feedback }) {
  // Composed list of { catKey, label, text, uid }
  const [parts, setParts] = useState([])
  const [committed, setCommitted] = useState(false)
  const [uidSeq, setUidSeq] = useState(0)

  function addBlock(cat, block) {
    if (committed) return
    setParts((prev) => [
      ...prev,
      {
        uid: `p${uidSeq}`,
        catKey: cat.key,
        catLabel: cat.label,
        text: block.text,
      },
    ])
    setUidSeq((n) => n + 1)
  }

  function removePart(uid) {
    if (committed) return
    setParts((prev) => prev.filter((p) => p.uid !== uid))
  }

  const requiredCats = data.categories.filter((c) => c.required !== false)
  const coveredKeys = new Set(parts.map((p) => p.catKey))

  function evaluate() {
    if (committed) return
    const covered = requiredCats.filter((c) => coveredKeys.has(c.key)).length
    const maxScore = requiredCats.length
    setCommitted(true)
    onAnswer?.({
      correct: covered === maxScore,
      score: covered,
      maxScore,
      prompt: composedText,
    })
  }

  const composedText = parts.map((p) => p.text).join('\n')
  const coveredCount = requiredCats.filter((c) =>
    coveredKeys.has(c.key),
  ).length
  const maxScore = requiredCats.length
  const allCovered = committed && coveredCount === maxScore
  const isPartial = committed && coveredCount > 0 && coveredCount < maxScore
  const status = !committed
    ? null
    : allCovered
      ? 'correct'
      : isPartial
        ? 'partial'
        : 'incorrect'

  const resolvedFeedback =
    feedback ??
    (committed
      ? allCovered
        ? data.feedback?.correct
        : data.feedback?.incorrect
      : null)

  return (
    <AssessmentShell
      mode={mode}
      question={data.question ?? 'Build a complete prompt from the blocks below.'}
      status={status}
      feedback={resolvedFeedback}
      footer={
        !committed ? (
          <button
            type="button"
            className={styles.checkBtn}
            onClick={evaluate}
            disabled={parts.length === 0}
          >
            Check prompt
          </button>
        ) : (
          <span className={styles.resultTag}>
            {allCovered
              ? 'Complete prompt'
              : `${coveredCount}/${maxScore} parts included`}
          </span>
        )
      }
    >
      {/* Palette of selectable blocks, grouped by category */}
      {!committed && (
        <div className={styles.palette}>
          {data.categories.map((cat) => (
            <div key={cat.key} className={styles.category}>
              <span
                className={`${styles.catLabel} ${
                  coveredKeys.has(cat.key) ? styles.catCovered : ''
                }`}
              >
                {cat.label}
                {cat.required === false && (
                  <span className={styles.optional}> (optional)</span>
                )}
              </span>
              <div className={styles.blocks}>
                {cat.blocks.map((block) => (
                  <button
                    key={block.id}
                    type="button"
                    className={styles.block}
                    onClick={() => addBlock(cat, block)}
                  >
                    + {block.text}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Composed prompt workspace */}
      <div className={styles.workspace}>
        <span className={styles.workspaceLabel}>Your prompt</span>
        {parts.length === 0 ? (
          <p className={styles.placeholder}>
            Click blocks above to build your prompt.
          </p>
        ) : (
          <ul className={styles.partList}>
            {parts.map((p) => (
              <li key={p.uid} className={styles.part}>
                <span className={styles.partTag}>{p.catLabel}</span>
                <span className={styles.partText}>{p.text}</span>
                {!committed && (
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removePart(p.uid)}
                    aria-label="Remove block"
                  >
                    ×
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </AssessmentShell>
  )
}

export default PromptBuilder
