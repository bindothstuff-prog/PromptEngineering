import { useState } from 'react'
import AssessmentShell from '../shared/AssessmentShell.jsx'
import { hasAnyKeyword } from '../shared/promptHeuristics.js'
import styles from './PromptSimulator.module.css'

/**
 * PromptSimulator
 * ---------------
 * A chat-like sandbox. The user types a prompt; the component replies with a
 * pre-authored response chosen by keyword matching against a hardcoded
 * dictionary. No real AI — purely deterministic, for teaching cause/effect.
 *
 * data: {
 *   intro?: string,               // assistant's opening line
 *   rules: [                      // checked top-to-bottom; first match wins
 *     { keywords: [], response: string },
 *   ],
 *   fallback: string,             // response when nothing matches
 *   goalKeywords?: string[],      // if provided, a prompt containing all/any
 *   goalMode?: 'all' | 'any',     //   of these counts as task "correct"
 *   feedback?: { correct?, incorrect? },
 * }
 *
 * Scoring: optional. If goalKeywords given, the FIRST prompt that hits the goal
 * reports correct:true (score 1/1). Otherwise the widget is exploratory and
 * reports a neutral completion the first time the user sends anything.
 */
function PromptSimulator({ data, mode = 'inline', onAnswer, feedback }) {
  const [history, setHistory] = useState(() =>
    data.intro
      ? [{ role: 'assistant', text: data.intro }]
      : [],
  )
  const [input, setInput] = useState('')
  const [reported, setReported] = useState(false)
  const [reachedGoal, setReachedGoal] = useState(false)

  function pickResponse(promptText) {
    for (const rule of data.rules ?? []) {
      if (hasAnyKeyword(promptText, rule.keywords)) {
        return rule.response
      }
    }
    return data.fallback
  }

  function meetsGoal(promptText) {
    if (!data.goalKeywords?.length) return false
    const t = promptText.toLowerCase()
    const mode = data.goalMode ?? 'all'
    return mode === 'all'
      ? data.goalKeywords.every((k) => t.includes(k.toLowerCase()))
      : data.goalKeywords.some((k) => t.includes(k.toLowerCase()))
  }

  function send() {
    const prompt = input.trim()
    if (prompt === '') return

    const response = pickResponse(prompt)
    const goalHit = meetsGoal(prompt)

    setHistory((prev) => [
      ...prev,
      { role: 'user', text: prompt },
      { role: 'assistant', text: response },
    ])
    setInput('')

    if (goalHit && !reachedGoal) {
      setReachedGoal(true)
    }

    // Report once (first send). If a goal exists, report its outcome; the
    // goal can also flip a previously-incorrect report to correct on later sends.
    if (data.goalKeywords?.length) {
      if (goalHit && !reachedGoal) {
        onAnswer?.({ correct: true, score: 1, maxScore: 1, prompt })
        setReported(true)
      } else if (!reported) {
        onAnswer?.({ correct: false, score: 0, maxScore: 1, prompt })
        setReported(true)
      }
    } else if (!reported) {
      // Exploratory mode — completion only, full marks for engaging.
      onAnswer?.({ correct: true, score: 1, maxScore: 1, prompt })
      setReported(true)
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const hasGoal = !!data.goalKeywords?.length
  const status = !hasGoal ? null : reachedGoal ? 'correct' : null

  const resolvedFeedback =
    feedback ??
    (reachedGoal ? data.feedback?.correct : null)

  return (
    <AssessmentShell
      mode={mode}
      question={data.question}
      status={status}
      feedback={resolvedFeedback}
    >
      {hasGoal && !reachedGoal && data.goalHint && (
        <p className={styles.goalHint}>🎯 {data.goalHint}</p>
      )}

      <div className={styles.chat}>
        {history.length === 0 && (
          <p className={styles.empty}>Send a prompt to begin.</p>
        )}
        {history.map((msg, i) => (
          <div
            key={i}
            className={`${styles.msg} ${
              msg.role === 'user' ? styles.user : styles.assistant
            }`}
          >
            <span className={styles.bubble}>{msg.text}</span>
          </div>
        ))}
      </div>

      <div className={styles.composer}>
        <textarea
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          rows={2}
          placeholder="Type your prompt and press Enter…"
        />
        <button
          type="button"
          className={styles.sendBtn}
          onClick={send}
          disabled={input.trim() === ''}
        >
          Send
        </button>
      </div>
    </AssessmentShell>
  )
}

export default PromptSimulator
