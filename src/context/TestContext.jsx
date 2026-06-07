import { useReducer, useCallback } from 'react'
import { TestContext, reducer, initialState } from './testStore.js'

/**
 * TestProvider
 * ------------
 * Drives "test mode": a sequential quiz with aggregated scoring, progress
 * tracking, and navigation.
 *
 * Decoupled from the assessment widgets by design. Widgets never import this
 * context — they call their own `onAnswer` prop, and the TestPage forwards
 * that result into `recordAnswer`. So every widget stays reusable in plain
 * "inline" mode with zero knowledge of the test runner.
 */
export function TestProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Stable action creators.
  const startTest = useCallback((questions) => {
    dispatch({ type: 'START', questions })
  }, [])

  const recordAnswer = useCallback((index, result) => {
    dispatch({ type: 'RECORD_ANSWER', index, result })
  }, [])

  const goTo = useCallback((index) => dispatch({ type: 'GO_TO', index }), [])
  const next = useCallback(() => dispatch({ type: 'NEXT' }), [])
  const prev = useCallback(() => dispatch({ type: 'PREV' }), [])
  const finish = useCallback(() => dispatch({ type: 'FINISH' }), [])
  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])

  const value = {
    ...state,
    startTest,
    recordAnswer,
    goTo,
    next,
    prev,
    finish,
    reset,
  }

  return <TestContext.Provider value={value}>{children}</TestContext.Provider>
}
