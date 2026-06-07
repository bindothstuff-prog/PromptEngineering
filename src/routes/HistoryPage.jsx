import { Link } from 'react-router-dom'
import { useProgress } from '../hooks/useProgress.js'
import { listLessons } from '../content/registry.js'
import styles from './HistoryPage.module.css'

function formatDate(ts) {
  const d = new Date(ts)
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function scoreClass(percent) {
  if (percent >= 80) return styles.good
  if (percent >= 50) return styles.ok
  return styles.low
}

function HistoryPage() {
  const { recentAttempts, bestFor, attemptCountFor, hasHistory, clearHistory } =
    useProgress()
  const lessons = listLessons()

  return (
    <div>
      <h1>Your progress</h1>

      {!hasHistory && (
        <p className={styles.empty}>
          You haven't completed any tests yet. Take a test and your scores will
          show up here. <Link to="/">Browse lessons →</Link>
        </p>
      )}

      {hasHistory && (
        <>
          {/* Per-lesson best scores */}
          <h2>Best scores</h2>
          <div className={styles.bestGrid}>
            {lessons.map((lesson) => {
              const best = bestFor(lesson.id)
              const count = attemptCountFor(lesson.id)
              return (
                <div key={lesson.id} className={styles.bestCard}>
                  <div className={styles.bestHeader}>
                    <Link
                      to={`/lesson/${lesson.id}`}
                      className={styles.bestTitle}
                    >
                      {lesson.title}
                    </Link>
                    <Link
                      to={`/lesson/${lesson.id}/test`}
                      className={styles.retake}
                    >
                      {best ? 'Retake' : 'Start'}
                    </Link>
                  </div>
                  {best ? (
                    <div className={styles.bestBody}>
                      <span
                        className={`${styles.bestScore} ${scoreClass(
                          best.percentScore,
                        )}`}
                      >
                        {best.percentScore}%
                      </span>
                      <span className={styles.bestMeta}>
                        best of {count} attempt{count > 1 ? 's' : ''}
                      </span>
                    </div>
                  ) : (
                    <div className={styles.bestBody}>
                      <span className={styles.notTaken}>Not attempted</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Full attempt log */}
          <div className={styles.logHeader}>
            <h2>Attempt history</h2>
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                if (
                  window.confirm(
                    'Clear all saved progress? This cannot be undone.',
                  )
                ) {
                  clearHistory()
                }
              }}
            >
              Clear history
            </button>
          </div>

          <ul className={styles.log}>
            {recentAttempts.map((a) => (
              <li key={a.id} className={styles.logItem}>
                <span
                  className={`${styles.logScore} ${scoreClass(
                    a.percentScore,
                  )}`}
                >
                  {a.percentScore}%
                </span>
                <span className={styles.logMain}>
                  <Link
                    to={`/lesson/${a.lessonId}/test`}
                    className={styles.logTitle}
                  >
                    {a.lessonTitle}
                  </Link>
                  <span className={styles.logDetail}>
                    {a.earnedScore}/{a.maxScore} points · {a.correctCount}/
                    {a.total} fully correct
                  </span>
                </span>
                <span className={styles.logDate}>{formatDate(a.timestamp)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export default HistoryPage
