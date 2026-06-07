import { createContext, useContext } from 'react'

/**
 * TestContext core (non-component module)
 * ---------------------------------------
 * Holds the context object, the reducer, and the `useTestState` hook.
 * Keeping these out of the provider's .jsx file keeps React Fast Refresh
 * happy (component files should export only components).
 *
 * See TestProvider.jsx for the provider component and the data-flow notes.
 *
 * A single answer result has the shape:
 *   { correct: boolean, score: number, maxScore: number }
 */

export const TestContext = createContext(null)

export const initialState = {
  status: 'idle', // 'idle' | 'active' | 'finished'
  questions: [], // array of question data objects (from the registry)
  currentIndex: 0,
  // answers keyed by question index → { correct, score, maxScore }
  answers: {},
}

export function reducer(state, action) {
  switch (action.type) {
    case 'START': {
      return {
        ...initialState,
        status: 'active',
        questions: action.questions,
        currentIndex: 0,
        answers: {},
      }
    }

    case 'RECORD_ANSWER': {
      const { index, result } = action
      return {
        ...state,
        answers: {
          ...state.answers,
          [index]: {
            correct: !!result.correct,
            score: Number(result.score) || 0,
            maxScore: result.maxScore != null ? Number(result.maxScore) : 1,
          },
        },
      }
    }

    case 'GO_TO': {
      const clamped = Math.max(
        0,
        Math.min(action.index, state.questions.length - 1),
      )
      return { ...state, currentIndex: clamped }
    }

    case 'NEXT': {
      const last = state.questions.length - 1
      if (state.currentIndex >= last) {
        return { ...state, status: 'finished' }
      }
      return { ...state, currentIndex: state.currentIndex + 1 }
    }

    case 'PREV': {
      return { ...state, currentIndex: Math.max(0, state.currentIndex - 1) }
    }

    case 'FINISH': {
      return { ...state, status: 'finished' }
    }

    case 'RESET': {
      return initialState
    }

    default:
      return state
  }
}

/**
 * useTestState — the primary hook consumers use.
 * Adds derived selectors (progress, aggregate score, navigation flags) on top
 * of the raw context state so pages don't recompute that math themselves.
 */
export function useTestState() {
  const ctx = useContext(TestContext)
  if (!ctx) {
    throw new Error('useTestState must be used within a <TestProvider>')
  }

  const { questions, currentIndex, answers } = ctx

  const total = questions.length
  const answeredCount = Object.keys(answers).length

  // Aggregate score across recorded answers (supports partial scoring).
  const earnedScore = Object.values(answers).reduce(
    (sum, a) => sum + (a.score || 0),
    0,
  )
  const maxScore = Object.values(answers).reduce(
    (sum, a) => sum + (a.maxScore || 0),
    0,
  )

  const progress = total > 0 ? (currentIndex + 1) / total : 0
  const progressPercent = Math.round(progress * 100)

  const currentQuestion = questions[currentIndex] ?? null
  const isFirst = currentIndex === 0
  const isLast = total > 0 && currentIndex === total - 1
  const isCurrentAnswered = answers[currentIndex] != null

  const correctCount = Object.values(answers).filter((a) => a.correct).length
  const percentScore =
    maxScore > 0 ? Math.round((earnedScore / maxScore) * 100) : 0

  return {
    ...ctx,
    total,
    answeredCount,
    earnedScore,
    maxScore,
    percentScore,
    correctCount,
    progress,
    progressPercent,
    currentQuestion,
    isFirst,
    isLast,
    isCurrentAnswered,
  }
}
