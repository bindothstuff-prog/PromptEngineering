import { Link } from 'react-router-dom'
import { listLessons } from '../content/registry.js'
import { useProgress } from '../hooks/useProgress.js'
import styles from './HomePage.module.css'

function HomePage() {
  const lessons = listLessons()
  const { bestFor, hasHistory } = useProgress()

  return (
    <div>
      <h1>Learn Prompt Engineering</h1>
      <p>
        Interactive lessons that teach you to write better prompts and think
        critically about AI. Read an article, try the embedded exercises, then
        test yourself.
      </p>

      <div className={styles.headingRow}>
        <h2>Lessons</h2>
        {hasHistory && (
          <Link to="/history" className={styles.progressLink}>
            View your progress →
          </Link>
        )}
      </div>

      <ul className={styles.list}>
        {lessons.map((lesson) => {
          const best = bestFor(lesson.id)
          return (
            <li key={lesson.id} className={styles.card}>
              <div className={styles.cardMain}>
                <Link to={`/lesson/${lesson.id}`} className={styles.title}>
                  {lesson.title}
                </Link>
                <div className={styles.links}>
                  <Link to={`/lesson/${lesson.id}`}>Read article</Link>
                  <span className={styles.dot}>·</span>
                  <Link to={`/lesson/${lesson.id}/test`}>Take the test</Link>
                </div>
              </div>
              {best && (
                <span className={styles.badge} title="Your best score">
                  Best {best.percentScore}%
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default HomePage
