import LessonOne from './lessons/LessonOne.jsx'
import { lessonOneTest } from './lessons/lessonOne.test.js'
import LessonTwo from './lessons/LessonTwo.jsx'
import { lessonTwoTest } from './lessons/lessonTwo.test.js'

/**
 * Content registry
 * ----------------
 * Single source of truth tying a lessonId to:
 *   - component:    the article (React component, renders inline widgets)
 *   - title:        display name
 *   - testQuestions: ordered question set consumed by the TestPage runner
 *
 * Each test question entry:
 *   { id, type, data, feedback? }
 * where `type` maps to a widget in the assessment library (see TestPage).
 */
export const lessons = {
  'lesson-one': {
    title: 'Anatomy of a Good Prompt',
    component: LessonOne,
    testQuestions: lessonOneTest,
  },
  'lesson-two': {
    title: "The Prompt Engineer's Toolkit",
    component: LessonTwo,
    testQuestions: lessonTwoTest,
  },
}

export function getLesson(lessonId) {
  return lessons[lessonId] ?? null
}

export function listLessons() {
  return Object.entries(lessons).map(([id, lesson]) => ({
    id,
    title: lesson.title,
  }))
}
