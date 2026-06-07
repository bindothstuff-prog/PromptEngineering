import { useParams, Link } from 'react-router-dom'
import { getLesson } from '../content/registry.js'

function ArticlePage() {
  const { lessonId } = useParams()
  const lesson = getLesson(lessonId)

  if (!lesson) {
    return (
      <div>
        <h1>Lesson not found</h1>
        <p>
          We couldn't find a lesson called <code>{lessonId}</code>.
        </p>
        <p>
          <Link to="/">← Back to all lessons</Link>
        </p>
      </div>
    )
  }

  const Article = lesson.component

  return (
    <div>
      <p>
        <Link to="/">← All lessons</Link>
      </p>

      <Article />

      <p style={{ marginTop: '2rem' }}>
        <Link to={`/lesson/${lessonId}/test`}>Take the test →</Link>
      </p>
    </div>
  )
}

export default ArticlePage
