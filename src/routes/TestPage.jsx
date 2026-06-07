import { useEffect, useRef, createElement } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getLesson } from '../content/registry.js'
import { getWidget } from '../components/assessments/registry.js'
import { useTestState } from '../hooks/useTestState.js'
import { useProgress } from '../hooks/useProgress.js'
import styles from './TestPage.module.css'

/**
 * Resolves a question's `type` to its widget and renders it. Defined at module
 * scope (not during TestPage's render) so the dynamic component is stable.
 */
function QuestionWidget({ question, index, onAnswer }) {
  const Widget = getWidget(question.type)
  if (!Widget) {
    return (
      <p>
        Unknown question type: <code>{question.type}</code>
      </p>
    )
  }
  return createElement(Widget, {
    key: question.id,
    data: question.data,
    mode: 'test',
    onAnswer: (result) => onAnswer(index, result),
  })
}

function TestPage() {
  const { lessonId } = useParams()
  const lesson = getLesson(lessonId)

  const {
    status,
    currentIndex,
    currentQuestion,
    total,
    progressPercent,
    isFirst,
    isLast,
    isCurrentAnswered,
    earnedScore,
    maxScore,
    percentScore,
    correctCount,
    startTest,
    recordAnswer,
    next,
    prev,
    reset,
  } = useTestState()

  const { saveResult } = useProgress()

  // Boot the test once we have the lesson's question set.
  useEffect(() => {
    if (lesson?.testQuestions?.length) {
      startTest(lesson.testQuestions)
    }
  }, [lesson, startTest])

  // Persist the attempt exactly once per finished run. The guard clears
  // whenever the run leaves the finished state (e.g. a retake), so a fresh
  // completion saves again. Also survives StrictMode's double effect call.
  const savedRef = useRef(false)
  useEffect(() => {
    if (status !== 'finished') {
      savedRef.current = false
      return
    }
    if (savedRef.current || !lesson) return
    savedRef.current = true
    saveResult({
      lessonId,
      lessonTitle: lesson.title,
      earnedScore,
      maxScore,
      percentScore,
      correctCount,
      total,
    })
  }, [
    status,
    lesson,
    lessonId,
    earnedScore,
    maxScore,
    percentScore,
    correctCount,
    total,
    saveResult,
  ])

  if (!lesson) {
    return (
      <div>
        <h1>Test not found</h1>
        <p>
          No lesson called <code>{lessonId}</code>.
        </p>
        <p>
          <Link to="/">← Back to all lessons</Link>
        </p>
      </div>
    )
  }

  // ---- Results screen ----------------------------------------------------
  if (status === 'finished') {
    return (
      <div>
        <h1>Results</h1>
        <div className={styles.scoreCard}>
          <div className={styles.bigScore}>{percentScore}%</div>
          <p className={styles.scoreLine}>
            You scored <strong>{earnedScore}</strong> of{' '}
            <strong>{maxScore}</strong> points
            {' · '}
            {correctCount} of {total} questions fully correct.
          </p>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => {
              reset()
              startTest(lesson.testQuestions)
            }}
          >
            Retake test
          </button>
          <Link to={`/lesson/${lessonId}`} className={styles.secondaryBtn}>
            Back to article
          </Link>
          <Link to="/history" className={styles.secondaryBtn}>
            View history
          </Link>
        </div>
      </div>
    )
  }

  // ---- Loading guard (first render before startTest effect runs) ---------
  if (status === 'idle' || !currentQuestion) {
    return (
      <div>
        <p>
          <Link to={`/lesson/${lessonId}`}>← Back to article</Link>
        </p>
        <p>Loading test…</p>
      </div>
    )
  }

  // ---- Active question ---------------------------------------------------
  return (
    <div>
      <p>
        <Link to={`/lesson/${lessonId}`}>← Back to article</Link>
      </p>

      <div className={styles.progressHeader}>
        <span className={styles.stepLabel}>
          Question {currentIndex + 1} of {total}
        </span>
        <span className={styles.stepLabel}>{progressPercent}%</span>
      </div>
      <div className={styles.progressTrack}>
        <div
          className={styles.progressFill}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className={styles.questionArea}>
        <QuestionWidget
          question={currentQuestion}
          index={currentIndex}
          onAnswer={recordAnswer}
        />
      </div>

      <div className={styles.nav}>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={prev}
          disabled={isFirst}
        >
          Previous
        </button>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={next}
          disabled={!isCurrentAnswered}
        >
          {isLast ? 'Finish' : 'Next'}
        </button>
      </div>
      {!isCurrentAnswered && (
        <p className={styles.navHint}>
          Answer the question to continue.
        </p>
      )}
    </div>
  )
}

export default TestPage
